import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { jwt as betterAuthJwt } from 'better-auth/plugins';
import type { Db } from 'mongodb';
import { env } from '../config/env.js';

let authInstance: any = null;

/**
 * Initializes Better Auth using the native MongoDB Adapter + JWT plugin + RBAC role field.
 * Enabled strictly with Email + Password (no social / Google sign-in required).
 */
export function initBetterAuth(nativeDb: Db) {
  authInstance = betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/api/better-auth',
    trustedOrigins: [env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    database: mongodbAdapter(nativeDb),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'user',
          input: false, // prevents self-promotion to admin on public signup
        },
      },
    },
    plugins: [betterAuthJwt()],
  });
  return authInstance;
}

export function getBetterAuth() {
  return authInstance;
}

/* Salted scrypt password helpers (used by Mongoose RBAC mirror & offline preview fallback) */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyScryptHash(password: string, storedHash: string): boolean {
  if (!password || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, 'hex');
  return derived.length === stored.length && crypto.timingSafeEqual(derived, stored);
}

export function verifyEnvAdminPassword(password: string): boolean {
  if (!password) return false;
  if (env.ADMIN_PASSWORD) {
    const a = Buffer.from(password);
    const b = Buffer.from(env.ADMIN_PASSWORD);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  return verifyScryptHash(password, env.DEFAULT_ADMIN_HASH);
}

/* JWT token issuing & verification for RBAC-protected Express routes */
export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'user';
}

export function signJwt(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '24h' });
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}
