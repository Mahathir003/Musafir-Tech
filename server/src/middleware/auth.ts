import type { Request, Response, NextFunction } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { getBetterAuth, verifyJwt, type JwtPayload } from '../lib/auth.js';

export interface AuthedRequest extends Request {
  user?: JwtPayload;
}

/**
 * Authenticates via either:
 * 1) Signed JWT Bearer token (`Authorization: Bearer <token>`)
 * 2) Better Auth MongoDB session cookie
 */
export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const decoded = verifyJwt(token);
    if (decoded) {
      req.user = decoded;
      return next();
    }
  }

  // Fallback check: Better Auth session cookie
  const auth = getBetterAuth();
  if (auth) {
    try {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });
      if (session?.user) {
        req.user = {
          sub: session.user.id,
          email: session.user.email,
          name: session.user.name || 'User',
          role: ((session.user as any).role as JwtPayload['role']) || 'user',
        };
        return next();
      }
    } catch {
      // fall through to 401
    }
  }

  return res.status(401).json({ error: 'Authentication required.' });
}

/**
 * Role-Based Access Control (RBAC) guard.
 */
export function requireRole(...allowedRoles: Array<'admin' | 'editor' | 'user'>) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role permissions.' });
    }
    return next();
  };
}
