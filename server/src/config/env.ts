import 'dotenv/config';
import crypto from 'crypto';

export const env = {
  PORT: Number(process.env.PORT || 5000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/musafir-tech',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || `http://localhost:${process.env.PORT || 5000}`,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || crypto.randomBytes(32).toString('hex'),
  JWT_SECRET: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || 'musaafir.tech@gmail.com').trim().toLowerCase(),
  // Salted scrypt hash fallback so plaintext password is never embedded in source
  DEFAULT_ADMIN_HASH:
    'e64327ae0c295e8961479882d9e42bab:fbbcc63afb45e8e5f349852f2091eafea7392e860e0819e4114304cbb7e596cb5e900030537bce4f36acc4650369166b3078138aacd97b26022b0f4249e4290c',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || process.env.SMTP_USER || 'musaafir.tech@gmail.com',
  ENABLE_FORMSUBMIT: process.env.ENABLE_FORMSUBMIT !== 'false',
  CLOUDINARY_CLOUD_NAME: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  CLOUDINARY_API_KEY: (process.env.CLOUDINARY_API_KEY || '').trim(),
  CLOUDINARY_API_SECRET: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  CLOUDINARY_FOLDER: (process.env.CLOUDINARY_FOLDER || 'musafir-tech').trim().replace(/^\/+|\/+$/g, ''),
};
