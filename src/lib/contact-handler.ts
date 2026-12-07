import { parseAndValidateAttachments } from './contact-attachments';
import { isLocale, type Locale } from './i18n';

export interface ContactEnv {
  CONTACT_FROM_EMAIL?: string;
  CONTACT_TO_EMAIL?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const defaultRecipient = 'info@teddschreiner.de';
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipBuckets = new Map<string, number[]>();

function getContactCopy(locale: Locale) {
  return locale === 'de'
    ? {
        successMessage: 'Danke, die Anfrage wurde gesendet. Ich melde mich zeitnah zurück.',
        genericErrorMessage: 'Die Anfrage konnte gerade nicht gesendet werden. Bitte nutzen Sie alternativ die direkte E-Mail.',
        required: 'Bitte füllen Sie alle Pflichtfelder aus.',
        invalidEmail: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
        privacy: 'Bitte bestätigen Sie die Datenschutzhinweise.',
        forbiddenOrigin: 'Anfragen von dieser Herkunft sind nicht erlaubt.',
        rateLimited: 'Zu viele Anfragen in kurzer Zeit. Bitte warten Sie einige Minuten oder schreiben Sie direkt per E-Mail.',
        turnstileFailed: 'Die Sicherheitsprüfung ist fehlgeschlagen. Bitte versuchen Sie es erneut.',
        method: 'Method not allowed.',
        subjectPrefix: 'Kontaktformular',
        attachmentLabel: 'Anhänge',
        title: 'Neue Kontaktanfrage',
        name: 'Name',
        email: 'E-Mail',
        organization: 'Organisation',
        subject: 'Betreff',
      }
    : {
        successMessage: 'Thanks, your inquiry was sent. I will get back to you shortly.',
        genericErrorMessage: 'Your inquiry could not be sent right now. Please use direct email as an alternative.',
        required: 'Please fill out all required fields.',
        invalidEmail: 'Please enter a valid email address.',
        privacy: 'Please confirm the privacy notice.',
        forbiddenOrigin: 'Requests from this origin are not allowed.',
        rateLimited: 'Too many requests in a short period. Please wait a few minutes or write directly by email.',
        turnstileFailed: 'Security verification failed. Please try again.',
        method: 'Method not allowed.',
        subjectPrefix: 'Contact form',
        attachmentLabel: 'Attachments',
        title: 'New contact inquiry',
        name: 'Name',
        email: 'Email',
        organization: 'Organization',
        subject: 'Subject',
      };
}

function isAllowedOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const parsedOrigin = new URL(origin);
    const requestUrl = new URL(request.url);
    if (parsedOrigin.origin === requestUrl.origin) return true;
    const host = parsedOrigin.hostname.toLowerCase();
    if (
      host === 'teddschreiner.de' ||
      host === 'www.teddschreiner.de' ||
      host.endsWith('.pages.dev') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function isRateLimited(request: Request) {
  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '';
  if (!ip) return false;
  const now = Date.now();
  const recent = (ipBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  if (ipBuckets.size > 500) {
    for (const [key, timestamps] of ipBuckets.entries()) {
      if (timestamps.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        ipBuckets.delete(key);
      }
    }
  }
  return false;
}

async function verifyTurnstile(secretKey: string, token: string, request: Request) {
  if (!token) return false;
  const body = new URLSearchParams({ secret: secretKey, response: token });
  const ip = request.headers.get('cf-connecting-ip');
  if (ip) body.set('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  if (!res.ok) return false;
  const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
  return Boolean(data?.success);
}

function jsonResponse(body: Record<string, unknown>, status = 200, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

function wantsJson(request: Request) {
  return request.headers.get('accept')?.includes('application/json') ?? false;
}

function getRequestLocale(request: Request): Locale {
  const referer = request.headers.get('referer');

  if (referer) {
    try {
      return isLocale(new URL(referer).pathname.split('/')[1] || '') ? 'en' : 'de';
    } catch {
      // ignore invalid referer
    }
  }

  return 'de';
}

function redirectToContact(request: Request, state: 'sent' | 'error', locale?: Locale) {
  const resolvedLocale = locale ?? getRequestLocale(request);
  const targetPath =
    resolvedLocale === 'en'
      ? state === 'sent'
        ? '/en/contact/sent/'
        : '/en/contact/error/'
      : state === 'sent'
        ? '/kontakt/gesendet/'
        : '/kontakt/fehler/';
  const url = new URL(targetPath, request.url);
  return Response.redirect(url, 303);
}

function respond(
  request: Request,
  body: Record<string, unknown>,
  status = 200,
  locale?: Locale,
  extraHeaders?: Record<string, string>,
) {
  if (wantsJson(request)) {
    return jsonResponse(body, status, extraHeaders);
  }

  return redirectToContact(request, status < 400 ? 'sent' : 'error', locale);
}

function normalize(value: FormDataEntryValue | null, maxLength: number) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function normalizeMessage(value: FormDataEntryValue | null) {
  return String(value ?? '').trim().slice(0, 4000);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function handleContactPost(request: Request, env: ContactEnv) {
  let locale: Locale = getRequestLocale(request);
  try {
    if (!isAllowedOrigin(request)) {
      const copy = getContactCopy(locale);
      return respond(request, { ok: false, message: copy.forbiddenOrigin }, 403, locale);
    }

    if (isRateLimited(request)) {
      const copy = getContactCopy(locale);
      return respond(request, { ok: false, message: copy.rateLimited }, 429, locale, { 'retry-after': '600' });
    }

    const formData = await request.formData();
    const localeValue = normalize(formData.get('locale'), 8);
    locale = isLocale(localeValue) ? localeValue : locale;
    const copy = getContactCopy(locale);

    if (normalize(formData.get('website'), 120)) {
      return respond(request, { ok: true, message: copy.successMessage }, 200, locale);
    }

    if (env.TURNSTILE_SECRET_KEY) {
      const token = normalize(formData.get('cf-turnstile-response'), 2048);
      const ok = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, request);
      if (!ok) {
        return respond(request, { ok: false, message: copy.turnstileFailed }, 400, locale);
      }
    }

    const name = normalize(formData.get('name'), 120);
    const email = normalize(formData.get('email'), 180);
    const organization = normalize(formData.get('organization'), 160);
    const subject = normalize(formData.get('subject'), 180);
    const message = normalizeMessage(formData.get('message'));
    const privacy = normalize(formData.get('privacy'), 40);

    if (!name || !email || !subject || !message) {
      return respond(request, { ok: false, message: copy.required }, 400, locale);
    }

    if (!isValidEmail(email)) {
      return respond(request, { ok: false, message: copy.invalidEmail }, 400, locale);
    }

    if (privacy !== 'accepted') {
      return respond(request, { ok: false, message: copy.privacy }, 400, locale);
    }

    const { attachments, error: attachmentError } = await parseAndValidateAttachments(formData, locale);

    if (attachmentError) {
      return respond(request, { ok: false, message: attachmentError }, 400, locale);
    }

    const apiKey = env.RESEND_API_KEY;
    const from = env.CONTACT_FROM_EMAIL;
    const to = env.CONTACT_TO_EMAIL || defaultRecipient;

    if (!apiKey || !from) {
      console.warn('Contact form environment is incomplete', {
        hasContactFromEmail: Boolean(from),
        hasContactToEmail: Boolean(env.CONTACT_TO_EMAIL),
        hasResendApiKey: Boolean(apiKey),
      });
      return respond(request, { ok: false, message: copy.genericErrorMessage }, 503, locale);
    }

    const emailSubject = `${copy.subjectPrefix}: ${subject}`.replace(/[\r\n]+/g, ' ');
    const attachmentNames = attachments.map((attachment) => attachment.filename);
    const attachmentLine = attachmentNames.length ? `${copy.attachmentLabel}: ${attachmentNames.join(', ')}` : null;
    const text = [
      `${copy.name}: ${name}`,
      `${copy.email}: ${email}`,
      organization ? `${copy.organization}: ${organization}` : null,
      attachmentLine,
      '',
      message,
    ]
      .filter((line) => line !== null)
      .join('\n');
    const html = `
      <h1>${copy.title}</h1>
      <p><strong>${copy.name}:</strong> ${escapeHtml(name)}</p>
      <p><strong>${copy.email}:</strong> ${escapeHtml(email)}</p>
      ${organization ? `<p><strong>${copy.organization}:</strong> ${escapeHtml(organization)}</p>` : ''}
      <p><strong>${copy.subject}:</strong> ${escapeHtml(subject)}</p>
      ${attachmentLine ? `<p><strong>${copy.attachmentLabel}:</strong> ${escapeHtml(attachmentNames.join(', '))}</p>` : ''}
      <hr />
      <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
    `;

    const resendPayload: Record<string, unknown> = {
      from,
      to,
      reply_to: email,
      subject: emailSubject,
      text,
      html,
    };

    if (attachments.length > 0) {
      resendPayload.attachments = attachments;
    }

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(resendPayload),
    });

    if (!resendResponse.ok) {
      const detail = await resendResponse.text();
      console.error('Resend contact email failed', resendResponse.status, detail);
      return respond(request, { ok: false, message: copy.genericErrorMessage }, 502, locale);
    }

    return respond(request, { ok: true, message: copy.successMessage }, 200, locale);
  } catch (error) {
    console.error('Contact form failed', error);
    return respond(request, { ok: false, message: getContactCopy(locale).genericErrorMessage }, 500, locale);
  }
}

export function handleContactGet() {
  return jsonResponse({ ok: false, message: getContactCopy('en').method }, 405);
}
