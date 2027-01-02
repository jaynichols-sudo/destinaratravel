/**
 * Inquiry intake for destinaratravel.com forms.
 *
 * Every inquiry form on the site (homepage inquiry, consultation, gift cards)
 * submits here. This function is the submission itself, not a copy: nothing
 * is posted to a third-party form service.
 *
 * Each entry is forwarded as JSON to INQUIRY_WEBHOOK, set on the Cloudflare
 * Pages project (Settings, Environment variables): a Zapier, Make, n8n, or
 * Google Apps Script URL. Where that webhook sends the entry (for example an
 * email to info@destinaratravel.com) is configured there, not in this file.
 *
 * On the production hosts a missing webhook is an error, so an entry is never
 * accepted and then lost. On preview hosts (*.pages.dev), which have no
 * webhook, the entry is accepted and discarded so the forms can be tested.
 *
 * assets/js/site-forms.js posts with fetch and reads the JSON reply. A browser
 * without JavaScript posts the form natively; it is sent to the thank-you page,
 * or shown a short page with the phone number and email if the entry failed.
 */

const DROP_FIELDS = new Set(['_honey', '_captcha', '_template', '_next']);
const META_FIELDS = new Set(['_backup_page', '_backup_url', '_backup_time', '_subject', '_submission_id']);
const PRODUCTION_HOSTS = new Set(['destinaratravel.com', 'www.destinaratravel.com']);
const THANK_YOU_PATH = '/thank-you';
const MAX_VALUE = 5000;
const MAX_KEY = 100;
const MAX_FIELDS = 100;
const MAX_BODY_BYTES = 256 * 1024;

/**
 * Status codes:
 *   200  accepted (stored: true when forwarded to the webhook; stored: false
 *        only on a preview host, which has no webhook)
 *   204  spam trap (_honey) was filled; nothing is stored or forwarded
 *   400  empty, malformed, or unreadable body
 *   405  any method other than POST
 *   413  body larger than 256 KB
 *   415  content type is not JSON, multipart, or urlencoded
 *   502  the configured backup webhook failed or could not be reached
 *   500  only for a server misconfiguration (a webhook that is not https)
 *   503  production host with no webhook configured: the entry was not kept
 * A native (non-JavaScript) form post gets a 303 to the thank-you page in
 * place of the 200 and 204, and a short HTML help page in place of an error.
 * Bad input never reaches the catch-all, so it never produces a 500.
 */
export async function onRequestPost(context) {
  const response = await handleInquiry(context);
  if (!wantsHtml(context.request)) return response;
  if (response.ok) {
    return new Response(null, { status: 303, headers: { Location: THANK_YOU_PATH } });
  }
  return new Response(FAILURE_PAGE, {
    status: response.status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function handleInquiry(context) {
  const { request, env } = context;

  try {
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > MAX_BODY_BYTES) {
      return json({ ok: false, error: 'body too large' }, 413);
    }

    const ctype = (request.headers.get('Content-Type') || '').toLowerCase();
    const isJson = ctype.includes('application/json');
    const isForm = ctype.includes('multipart/form-data') || ctype.includes('application/x-www-form-urlencoded');
    if (!isJson && !isForm) {
      return json({ ok: false, error: 'unsupported content type' }, 415);
    }

    let payload;
    try {
      payload = await parseBody(request, isJson);
    } catch (err) {
      // Empty body, bad JSON, bad multipart boundary: all client errors.
      return json({ ok: false, error: 'unreadable body' }, 400);
    }
    if (!payload) {
      return json({ ok: false, error: 'unsupported body' }, 400);
    }

    if (String(payload._honey == null ? '' : payload._honey).trim()) {
      return new Response(null, { status: 204 });
    }

    const record = { received_at: new Date().toISOString() };
    let kept = 0;
    let meaningful = 0;
    for (const [key, value] of Object.entries(payload)) {
      if (kept >= MAX_FIELDS) break;
      if (DROP_FIELDS.has(key) || key === '__proto__' || value == null) continue;
      if (typeof value === 'object') continue;
      const str = String(value).trim();
      if (!str) continue;
      record[key.slice(0, MAX_KEY)] = str.slice(0, MAX_VALUE);
      kept += 1;
      if (!META_FIELDS.has(key)) meaningful += 1;
    }
    if (!meaningful) {
      return json({ ok: false, error: 'empty submission' }, 400);
    }

    const webhook = env && typeof env.INQUIRY_WEBHOOK === 'string' ? env.INQUIRY_WEBHOOK.trim() : '';
    if (!webhook && isProductionHost(request)) {
      // The live site must never accept an entry it cannot keep.
      return json({ ok: false, error: 'inquiry webhook is not configured' }, 503);
    }
    if (webhook) {
      if (!isAllowedWebhook(webhook)) {
        return json({ ok: false, error: 'backup webhook is not a valid https URL' }, 500);
      }
      let res;
      try {
        res = await fetch(webhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(record),
        });
      } catch (err) {
        return json({ ok: false, error: 'backup webhook unreachable' }, 502);
      }
      if (!res.ok) {
        return json({ ok: false, error: 'backup webhook failed' }, 502);
      }
    }

    return json({ ok: true, stored: Boolean(webhook) });
  } catch (err) {
    return json({ ok: false, error: 'server error' }, 500);
  }
}

export async function onRequest(context) {
  if (context.request.method === 'POST') return onRequestPost(context);
  return new Response(JSON.stringify({ ok: false, error: 'method not allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json', 'Allow': 'POST' },
  });
}

async function parseBody(request, isJson) {
  if (isJson) {
    const data = await request.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    return data;
  }

  const form = await request.formData();
  const data = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === 'string') data[key] = value;
  }
  return data;
}

function isProductionHost(request) {
  try {
    return PRODUCTION_HOSTS.has(new URL(request.url).hostname.toLowerCase());
  } catch (err) {
    return false;
  }
}

// A native form post navigates, so the browser asks for HTML. The site's own
// script asks for JSON.
function wantsHtml(request) {
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  return accept.includes('text/html') && !accept.includes('application/json');
}

const FAILURE_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>We could not send your request | Destinara Travel</title>
<style>body{font-family:Georgia,serif;background:#faf8f5;color:#1a1a2e;margin:0;padding:48px 20px;text-align:center}main{max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:36px;box-shadow:0 10px 30px rgba(0,0,0,.08)}h1{color:#0D5C5C;font-size:1.6rem;margin:0 0 12px}p{font-family:Arial,Helvetica,sans-serif;line-height:1.6;margin:0 0 14px}a{color:#0D5C5C;font-weight:600}</style>
</head>
<body>
<main>
<h1>We could not send your request</h1>
<p>Sorry, something went wrong on our side and your request did not go through.</p>
<p>Please call <a href="tel:+19193486268">(919) 348-6268</a> or email <a href="mailto:info@destinaratravel.com">info@destinaratravel.com</a> and we will take care of you.</p>
<p><a href="javascript:history.back()">Go back and try again</a></p>
</main>
</body>
</html>`;

function isAllowedWebhook(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch (err) {
    return false;
  }
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
