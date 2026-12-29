import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export interface NotificationResult {
  deliveryMode: 'smtp' | 'formsubmit' | 'in-app-log' | 'failed';
  status: 'sent' | 'logged' | 'failed';
}

export async function dispatchOrderEmail(params: {
  to: string;
  replyTo: string;
  subject: string;
  textBody: string;
  fields: Record<string, string>;
}): Promise<NotificationResult> {
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: env.SMTP_FROM,
        to: params.to,
        replyTo: params.replyTo,
        subject: params.subject,
        text: params.textBody,
      });
      return { deliveryMode: 'smtp', status: 'sent' };
    } catch (err: any) {
      console.error('SMTP email failed:', err?.message);
      return { deliveryMode: 'failed', status: 'failed' };
    }
  }

  if (env.ENABLE_FORMSUBMIT) {
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(params.to)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: env.CLIENT_URL,
          Referer: `${env.CLIENT_URL}/`,
        },
        body: JSON.stringify({
          _subject: params.subject,
          _replyto: params.replyTo,
          _template: 'table',
          ...params.fields,
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) return { deliveryMode: 'formsubmit', status: 'sent' };
    } catch (err: any) {
      console.warn('FormSubmit relay skipped:', err?.message);
    }
  }

  return { deliveryMode: 'in-app-log', status: 'logged' };
}
