/**
 * Host canonicalization: send the apex domain to www with a 301.
 * Only GET and HEAD are redirected so form POSTs (for example /api/inquiry)
 * keep working on either host. Preview (*.pages.dev) and www pass through.
 */
const APEX = 'destinaratravel.com';
const WWW = 'www.destinaratravel.com';

export function apexRedirect(request) {
  const url = new URL(request.url);
  if (url.hostname !== APEX) return null;
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  url.hostname = WWW;
  url.protocol = 'https:';
  url.port = '';
  return Response.redirect(url.toString(), 301);
}

export async function onRequest(context) {
  const redirect = apexRedirect(context.request);
  if (redirect) return redirect;
  return context.next();
}
