// Keep predefined source attribution across Artclue static pages and atlas links.
(() => {
  const ALLOWED_PREFIXES = ['/guides/', '/de/', '/ja/', '/zh/', '/periods/', '/readings/', '/museums/', '/artists/', '/works/', '/videos/'];
  const HOST_TO_UTM = new Map([
    ['chatgpt.com', 'chatgpt.com'],
    ['x', 'x'], ['x.com', 'x'], ['t.co', 'x'],
    ['youtube', 'youtube'], ['www.youtube.com', 'youtube'], ['youtube.com', 'youtube'], ['youtu.be', 'youtube'],
    ['chat.openai.com', 'chatgpt.com'],
    ['perplexity.ai', 'perplexity.ai'],
    ['www.perplexity.ai', 'perplexity.ai'],
    ['claude.ai', 'claude.ai'],
    ['gemini.google.com', 'gemini.google.com'],
    ['copilot.microsoft.com', 'copilot.microsoft.com'],
  ]);
  const param = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  let refHost = '';
  try { refHost = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch {}
  const utm = HOST_TO_UTM.get(param || '') || HOST_TO_UTM.get(refHost);
  if (!utm) return;
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    let url;
    try { url = new URL(link.href); } catch { continue; }
    if (url.origin !== location.origin) continue;
    if (url.pathname !== '/' && !ALLOWED_PREFIXES.some(p => url.pathname.startsWith(p))) continue;
    url.searchParams.set('utm_source', utm);
    link.href = url.href;
  }
})();
