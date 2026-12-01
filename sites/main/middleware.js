const legacyPrefix = '/art-history-atlas';

export const config = {
  matcher: ['/art-history-atlas', '/art-history-atlas/:path*'],
};

export function middleware({ request, next }) {
  const incoming = new URL(request.url);
  if (incoming.pathname !== legacyPrefix && !incoming.pathname.startsWith(legacyPrefix + '/')) {
    return next();
  }

  const destination = new URL('https://artclue.ferecord.com/');
  destination.pathname = incoming.pathname.slice(legacyPrefix.length) || '/';
  destination.search = incoming.search;
  return new Response(null, {
    status: 301,
    headers: { Location: destination.href, 'Cache-Control': 'no-store' },
  });
}
