const locales = new Map([
  ['/posts/artclue-fr', 'fr'],
  ['/posts/artclue-ja', 'ja'],
]);

export const config = {
  matcher: ['/posts/artclue-fr', '/posts/artclue-fr/', '/posts/artclue-ja', '/posts/artclue-ja/'],
};

export function middleware({ request, next }) {
  const incoming = new URL(request.url);
  const locale = locales.get(incoming.pathname.replace(/\/$/, ''));
  if (!locale) return next();

  const destination = new URL('https://artclue.ferecord.com/');
  destination.search = incoming.search;
  destination.searchParams.set('lang', locale);
  return new Response(null, {
    status: 302,
    headers: { Location: destination.href, 'Cache-Control': 'no-store' },
  });
}
