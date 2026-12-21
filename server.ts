import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Simple in-memory rate limiting for unlock notifications
const ipHits = new Map<string, number[]>();
let globalHits: number[] = [];
const IP_WINDOW_MS = 10 * 60 * 1000;
const IP_MAX_HITS = 5;
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;
const GLOBAL_MAX_HITS = 30;

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  globalHits = globalHits.filter((t) => now - t < GLOBAL_WINDOW_MS);
  if (globalHits.length >= GLOBAL_MAX_HITS) {
    return true;
  }

  const recentIpHits = (ipHits.get(ip) ?? []).filter((t) => now - t < IP_WINDOW_MS);
  if (recentIpHits.length >= IP_MAX_HITS) {
    ipHits.set(ip, recentIpHits);
    return true;
  }

  recentIpHits.push(now);
  ipHits.set(ip, recentIpHits);
  globalHits.push(now);

  // Periodically prune stale IP entries to keep memory bounded
  if (ipHits.size > 500) {
    for (const [key, times] of ipHits.entries()) {
      const fresh = times.filter((t) => now - t < IP_WINDOW_MS);
      if (fresh.length === 0) ipHits.delete(key);
      else ipHits.set(key, fresh);
    }
  }

  return false;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t\0-\x1f\x7f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeComparePasskey(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function parseDeviceInfo(userAgent: string): { device: string; browser: string } {
  let device = 'Unknown Device';
  if (/iPhone/i.test(userAgent)) device = 'iPhone';
  else if (/iPad/i.test(userAgent)) device = 'iPad';
  else if (/Android/i.test(userAgent)) {
    device = /Mobile/i.test(userAgent) ? 'Android Phone' : 'Android Tablet';
  } else if (/Windows/i.test(userAgent)) device = 'Windows PC';
  else if (/Macintosh|Mac OS X/i.test(userAgent)) device = 'Mac';
  else if (/Linux/i.test(userAgent)) device = 'Linux Computer';

  let browser = 'Unknown Browser';
  if (/Edg\//i.test(userAgent)) browser = 'Microsoft Edge';
  else if (/SamsungBrowser/i.test(userAgent)) browser = 'Samsung Internet';
  else if (/OPR\/|Opera/i.test(userAgent)) browser = 'Opera';
  else if (/CriOS|Chrome\//i.test(userAgent)) browser = 'Chrome';
  else if (/FxiOS|Firefox\//i.test(userAgent)) browser = 'Firefox';
  else if (/Safari\//i.test(userAgent) && !/Chrome\//i.test(userAgent)) browser = 'Safari';

  return { device, browser };
}

function formatTimestamp(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'full',
      timeStyle: 'medium',
      timeZone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'full',
      timeStyle: 'medium',
      timeZone: 'Asia/Kolkata',
    }).format(date);
  }
}

function getHeaderString(req: Request, name: string): string {
  const val = req.headers[name];
  if (typeof val === 'string') return sanitizeText(val, 160);
  if (Array.isArray(val) && val.length > 0) return sanitizeText(val[0], 160);
  return '';
}

function getSafeAppUrl(req: Request): string {
  const configured = sanitizeText(process.env.APP_URL || '', 200);
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  const host = getHeaderString(req, 'x-forwarded-host') || getHeaderString(req, 'host');
  const proto = getHeaderString(req, 'x-forwarded-proto').split(',')[0].trim();
  const safeProto = proto === 'https' || proto === 'http' ? proto : 'https';
  if (host && /^[a-zA-Z0-9.:-]+$/.test(host)) {
    return `${safeProto}://${host}`;
  }
  return '';
}

interface UnlockEmailPayload {
  toEmail: string;
  visitorName: string;
  istTime: string;
  visitorTime: string;
  visitorTimezone: string;
  device: string;
  browser: string;
  screenSize: string;
  language: string;
  ipAddress: string;
  approxLocation: string;
  appUrl: string;
}

async function sendNotificationEmail(payload: UnlockEmailPayload): Promise<{
  sent: boolean;
  provider?: 'smtp' | 'resend';
  reason?: string;
}> {
  const displayName = payload.visitorName || 'Unknown Visitor';
  const subject = `🎂 ${displayName} unlocked Santhiya's Birthday Website`.slice(0, 120);
  const showSeparateLocalTime =
    Boolean(payload.visitorTimezone) &&
    payload.visitorTimezone !== 'Asia/Kolkata' &&
    payload.visitorTimezone !== 'Asia/Calcutta';
  const deviceSummary = `${payload.device} · ${payload.browser}`;
  const istDisplay = `${payload.istTime} IST`;

  const textBody = [
    "Santhiya's Birthday Website — Unlock Notification",
    '------------------------------------------------',
    `${displayName} just entered the passkey and opened the secret songs section.`,
    '',
    `Opened By: ${displayName}`,
    'Status: Passkey Verified (Unlocked)',
    `Unlocked At (IST): ${istDisplay}`,
    showSeparateLocalTime
      ? `Visitor Local Time (${payload.visitorTimezone}): ${payload.visitorTime}`
      : '',
    `Device & Browser: ${deviceSummary}`,
    payload.screenSize ? `Screen Size: ${payload.screenSize}` : '',
    payload.language ? `Language: ${payload.language}` : '',
    payload.approxLocation ? `Approx. Location: ${payload.approxLocation}` : '',
    payload.ipAddress ? `IP Address: ${payload.ipAddress}` : '',
    payload.appUrl ? `Website Link: ${payload.appUrl}` : '',
    '',
    "Sent automatically from Santhiya's Birthday Website.",
  ]
    .filter(Boolean)
    .join('\n');

  const safeRow = (label: string, value: string, isBold = false) =>
    `<tr>
      <td style="padding:10px 14px;border-bottom:1px solid #f0e6d2;color:#6b5b4b;font-weight:600;white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #f0e6d2;color:#1c1917;font-weight:${isBold ? '700' : '400'};">${escapeHtml(value)}</td>
    </tr>`;

  const safeLinkRow = (label: string, url: string) =>
    /^https?:\/\//i.test(url)
      ? `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid #f0e6d2;color:#6b5b4b;font-weight:600;white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #f0e6d2;">
            <a href="${escapeHtml(url)}" style="color:#9e2a3b;text-decoration:underline;word-break:break-all;">${escapeHtml(url)}</a>
          </td>
        </tr>`
      : '';

  const htmlBody = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#faf8f3;border:2px solid #e4c584;border-radius:18px;color:#1c1917;">
      <div style="text-align:center;padding-bottom:16px;border-bottom:1px solid #eadcb9;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#9e2a3b;font-weight:700;">
          Santhiya&apos;s Birthday Website
        </p>
        <h2 style="margin:0;color:#2a0810;font-size:24px;line-height:1.25;">
          🎂 Password Page Unlocked!
        </h2>
        <p style="margin:10px 0 0;color:#44403c;font-size:15px;">
          <strong>${escapeHtml(displayName)}</strong> just entered the passkey and opened the secret songs section.
        </p>
      </div>

      <table style="width:100%;margin-top:18px;border-collapse:collapse;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #ede2c8;font-size:14px;">
        ${safeRow('Opened By', displayName, true)}
        ${safeRow('Status', 'Passkey Verified (Unlocked)')}
        ${safeRow('Unlocked At (IST)', istDisplay)}
        ${showSeparateLocalTime ? safeRow(`Local Time (${payload.visitorTimezone})`, payload.visitorTime) : ''}
        ${safeRow('Device & Browser', deviceSummary)}
        ${payload.screenSize ? safeRow('Screen Size', payload.screenSize) : ''}
        ${payload.language ? safeRow('Language', payload.language) : ''}
        ${payload.approxLocation ? safeRow('Approx. Location', payload.approxLocation) : ''}
        ${payload.ipAddress ? safeRow('IP Address', payload.ipAddress) : ''}
        ${payload.appUrl ? safeLinkRow('Website Link', payload.appUrl) : ''}
      </table>

      <p style="margin:16px 0 0;text-align:center;color:#78716c;font-size:12px;">
        Sent automatically to ${escapeHtml(payload.toEmail)} from Santhiya&apos;s Birthday Website.
      </p>
    </div>
  `;

  // Option 1: SMTP via Nodemailer (works directly with Gmail + App Password)
  const smtpUser = process.env.SMTP_USER?.trim() || 'vavibish@gmail.com';
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim() || `Birthday Surprise <${smtpUser}>`,
      to: payload.toEmail,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true, provider: 'smtp' };
  }

  // Option 2: Resend HTTPS API
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const fromAddr = process.env.EMAIL_FROM?.trim() || 'Birthday Surprise <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [payload.toEmail],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!response.ok) {
      return { sent: false, provider: 'resend', reason: `provider_status_${response.status}` };
    }
    return { sent: true, provider: 'resend' };
  }

  return { sent: false, reason: 'email_not_configured' };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/unlock-notify', async (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const passkey = sanitizeText(body.passkey, 16);
    const envPasskey = process.env.UNLOCK_PASSCODE?.trim() || '';
    const isValidPasskey =
      Boolean(passkey) &&
      (safeComparePasskey(passkey, '2812') ||
        (envPasskey.length > 0 && safeComparePasskey(passkey, envPasskey)));

    if (!isValidPasskey) {
      res.status(401).json({ unlocked: false, error: 'Incorrect passkey' });
      return;
    }

    const visitorName = sanitizeText(body.visitorName, 60);
    const visitorTimezone = sanitizeText(body.timezone, 64);
    const screenSize = sanitizeText(body.screenSize, 32);
    const language = sanitizeText(body.language, 32);
    const userAgent = getHeaderString(req, 'user-agent');
    const { device, browser } = parseDeviceInfo(userAgent);

    const forwardedFor = getHeaderString(req, 'x-forwarded-for');
    const ipAddress = sanitizeText(forwardedFor.split(',')[0] || req.ip || '', 64);

    const city = getHeaderString(req, 'x-appengine-city');
    const region = getHeaderString(req, 'x-appengine-region');
    const country =
      getHeaderString(req, 'x-appengine-country') || getHeaderString(req, 'cf-ipcountry');
    const approxLocation = [city, region, country].filter(Boolean).join(', ');

    if (isRateLimited(ipAddress || 'unknown')) {
      res.status(200).json({ unlocked: true, emailSent: false, reason: 'rate_limited' });
      return;
    }

    const now = new Date();
    const toEmail = process.env.NOTIFY_EMAIL?.trim() || 'vavibish@gmail.com';
    const appUrl = getSafeAppUrl(req);

    try {
      const result = await sendNotificationEmail({
        toEmail,
        visitorName,
        istTime: formatTimestamp(now, 'Asia/Kolkata'),
        visitorTime: formatTimestamp(now, visitorTimezone || 'Asia/Kolkata'),
        visitorTimezone,
        device,
        browser,
        screenSize,
        language,
        ipAddress,
        approxLocation,
        appUrl,
      });

      res.status(200).json({
        unlocked: true,
        emailSent: result.sent,
      });
    } catch (err) {
      console.error(
        'Unlock notification email failed:',
        err instanceof Error ? err.message : 'Unknown error'
      );
      res.status(200).json({
        unlocked: true,
        emailSent: false,
      });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.resolve(distDir, 'index.html');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        res.sendFile(indexHtmlPath);
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
