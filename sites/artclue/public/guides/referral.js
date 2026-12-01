// Keep ChatGPT attribution across guide and atlas links on this site.
const source = new URLSearchParams(location.search).get('utm_source');
const referrer = document.referrer && new URL(document.referrer);
if (source === 'chatgpt.com' || referrer?.hostname === 'chatgpt.com') {
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    const url = new URL(link.href);
    if (url.origin !== location.origin || (url.pathname !== '/' && !url.pathname.startsWith('/guides/'))) continue;
    url.searchParams.set('utm_source', 'chatgpt.com');
    link.href = url.href;
  }
}
