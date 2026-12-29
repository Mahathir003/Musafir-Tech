import crypto from 'crypto';
import { env } from '../config/env.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
]);

const ALLOWED_SUBFOLDERS = new Set(['portfolio', 'team', 'misc']);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

export interface UploadResult {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

export async function uploadImageToCloudinary(
  dataUrl: string,
  subfolder = 'misc'
): Promise<UploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured in server/.env.');
  }
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    throw new Error('Please provide a valid image file.');
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Invalid image encoding.');
  }

  const mime = match[1].toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mime)) {
    throw new Error(`Unsupported image type: ${mime}`);
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0) {
    throw new Error('Image file is empty.');
  }
  if (buffer.length > MAX_BYTES) {
    throw new Error('Image must be 10 MB or smaller.');
  }

  const safeSubfolder = ALLOWED_SUBFOLDERS.has(subfolder) ? subfolder : 'misc';
  const folder = env.CLOUDINARY_FOLDER
    ? `${env.CLOUDINARY_FOLDER}/${safeSubfolder}`
    : safeSubfolder;
  const timestamp = Math.floor(Date.now() / 1000).toString();

  // Cloudinary REST API signature: sorted params joined with '&' + API secret, SHA-1 hex
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash('sha1')
    .update(`${paramsToSign}${env.CLOUDINARY_API_SECRET}`)
    .digest('hex');

  const form = new FormData();
  const ext = mime.split('/')[1]?.replace('+xml', '') || 'png';
  form.append('file', new Blob([buffer], { type: mime }), `upload.${ext}`);
  form.append('api_key', env.CLOUDINARY_API_KEY);
  form.append('timestamp', timestamp);
  form.append('folder', folder);
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    env.CLOUDINARY_CLOUD_NAME
  )}/image/upload`;
  const res = await fetch(endpoint, { method: 'POST', body: form });
  const json: any = await res.json().catch(() => ({}));

  if (!res.ok || !json?.secure_url) {
    throw new Error(json?.error?.message || `Cloudinary upload failed (${res.status}).`);
  }

  return {
    url: json.secure_url,
    publicId: json.public_id,
    width: json.width,
    height: json.height,
  };
}
