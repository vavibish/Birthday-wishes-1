import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

interface NetlifyEvent {
  httpMethod?: string;
  headers?: Record<string, string | undefined>;
  body?: string | null;
  isBase64Encoded?: boolean;
}

interface NetlifyResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
}

const ipHits = new Map<string, number[]>();
let globalHits: number[] = [];
const IP_WINDOW_MS = 10 * 60 * 1000;
const IP_MAX_HITS = 5;
const GLOBAL_WINDOW_MS = 60 * 60 * 1000;
const GLOBAL_MAX_HITS = 30;

function jsonResponse(statusCode: number, data: Record<string, unknown>): NetlifyResponse {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(data),
  };
}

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

function getHeader(headers: Record<string, string | undefined>, name: string): string {
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === lower && typeof value === 'string') {
      return sanitizeText(value, 512);
    }
  }
  return '';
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

function parseNetlifyGeo(geoHeader: string): string {
  if (!geoHeader) return '';
  try {
    const decoded = Buffer.from(geoHeader, 'base64').toString('utf8');
    const parsed = JSON.parse(decoded) as {
      city?: string;
      subdivision?: { name?: string; code?: string };
      country?: { name?: string; code?: string };
    };
    const parts = [
      sanitizeText(parsed.city, 60),
      sanitizeText(parsed.subdivision?.name || parsed.subdivision?.code, 60),
      sanitizeText(parsed.country?.name || parsed.country?.code, 60),
    ].filter(Boolean);
    return parts.join(', ');
  } catch {
    return '';
  }
}

function getSafeAppUrl(headers: Record<string, string | undefined>): string {
  const configured = sanitizeText(process.env.APP_URL || process.env.URL || '', 200);
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  const host = getHeader(headers, 'x-forwarded-host') || getHeader(headers, 'host');
  const proto = getHeader(headers, 'x-forwarded-proto').split(',')[0].trim();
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

  // Option 1: SMTP via Nodemailer (works with Gmail + App Password)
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

export async function handler(event: NetlifyEvent): Promise<NetlifyResponse> {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { unlocked: false, error: 'Method not allowed' });
  }

  let rawBody = event.body || '';
  if (event.isBase64Encoded && rawBody) {
    rawBody = Buffer.from(rawBody, 'base64').toString('utf8');
  }
  if (rawBody.length > 16 * 1024) {
    return jsonResponse(413, { unlocked: false, error: 'Payload too large' });
  }

  let body: Record<string, unknown> = {};
  if (rawBody) {
    try {
      const parsed = JSON.parse(rawBody) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        body = parsed as Record<string, unknown>;
      }
    } catch {
      return jsonResponse(400, { unlocked: false, error: 'Invalid JSON body' });
    }
  }

  const passkey = sanitizeText(body.passkey, 16);
  const envPasskey = process.env.UNLOCK_PASSCODE?.trim() || '';
  const isValidPasskey =
    Boolean(passkey) &&
    (safeComparePasskey(passkey, '2812') ||
      (envPasskey.length > 0 && safeComparePasskey(passkey, envPasskey)));

  if (!isValidPasskey) {
    return jsonResponse(401, { unlocked: false, error: 'Incorrect passkey' });
  }

  const headers = event.headers ?? {};
  const visitorName = sanitizeText(body.visitorName, 60);
  const visitorTimezone = sanitizeText(body.timezone, 64);
  const screenSize = sanitizeText(body.screenSize, 32);
  const language = sanitizeText(body.language, 32);
  const userAgent = getHeader(headers, 'user-agent');
  const { device, browser } = parseDeviceInfo(userAgent);

  const clientIpHeader = getHeader(headers, 'x-nf-client-connection-ip');
  const forwardedFor = getHeader(headers, 'x-forwarded-for');
  const ipAddress = sanitizeText(clientIpHeader || forwardedFor.split(',')[0] || '', 64);

  const netlifyGeo = parseNetlifyGeo(getHeader(headers, 'x-nf-geo'));
  const fallbackLocation = [
    getHeader(headers, 'x-appengine-city'),
    getHeader(headers, 'x-appengine-region'),
    getHeader(headers, 'x-appengine-country') || getHeader(headers, 'cf-ipcountry'),
  ]
    .filter(Boolean)
    .join(', ');
  const approxLocation = netlifyGeo || fallbackLocation;

  if (isRateLimited(ipAddress || 'unknown')) {
    return jsonResponse(200, { unlocked: true, emailSent: false, reason: 'rate_limited' });
  }

  const now = new Date();
  const toEmail = process.env.NOTIFY_EMAIL?.trim() || 'vavibish@gmail.com';
  const appUrl = getSafeAppUrl(headers);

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

    return jsonResponse(200, {
      unlocked: true,
      emailSent: result.sent,
    });
  } catch (err) {
    console.error(
      'Unlock notification email failed:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return jsonResponse(200, {
      unlocked: true,
      emailSent: false,
    });
  }
}
