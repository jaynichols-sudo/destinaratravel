/**
 * Backup intake for destinaratravel.com forms.
 *
 * The browser still posts each form to FormSubmit, which emails
 * info@destinaratravel.com. This function receives a copy at the same time.
 *
 * To keep that copy, set INQUIRY_WEBHOOK on the Cloudflare Pages project
 * (Settings, Environment variables) to a Zapier, Make, n8n, or Google Apps
 * Script URL that accepts JSON. No webhook means the copy is accepted and
 * then discarded; this file does not invent a store that needs credentials.
 */

const DROP_FIELDS = new Set(['_honey', '_captcha', '_template', '_next']);
const META_FIELDS = new Set(['_backup_page', '_backup_url', '_backup_time']);
const MAX_VALUE = 5000;
const MAX_KEY = 100;
const MAX_FIELDS = 100;
const MAX_BODY_BYTES = 256 * 1024;

/**
 * Status codes:
 *   200  accepted (stored: true only when a webhook is configured)
 *   204  spam trap (_honey) was filled; nothing is stored or forwarded
 *   400  empty, malformed, or unreadable body
 *   405  any method other than POST
 *   413  body larger than 256 KB
 *   415  content type is not JSON, multipart, or urlencoded
 *   502  the configured backup webhook failed or could not be reached
 *   500  only for a server misconfiguration (a webhook that is not https)
 * Bad input never reaches the catch-all, so it never produces a 500.
 */
export async function onRequestPost(context) {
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
