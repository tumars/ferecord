const root = document.querySelector('.universe');
const motionToggle = document.querySelector('.motion-toggle');
const themeToggle = document.querySelector('.theme-toggle');
const starButton = document.querySelector('.curiosity-star');
const notice = document.querySelector('.scene-notice');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

const chatGptSource = 'chatgpt.com';
if (new URLSearchParams(location.search).get('utm_source') === chatGptSource) {
  const artclueLink = document.querySelector('.huahai-card .card-link');
  const destination = new URL(artclueLink.href);
  destination.searchParams.set('utm_source', chatGptSource);
  artclueLink.href = destination.href;
}

const page = document.documentElement;
const sceneModule = () => import('./assets/universe-scene.js?v=reading1');
let manuallyPaused = false;
let clouds;
function syncClouds() {
  const enabled = page.dataset.theme !== 'night' && !motionPreference.matches && !manuallyPaused;
  if (enabled && !clouds) {
    clouds = sceneModule().then(({ createClouds }) => createClouds(root.querySelector('.sky'), root.querySelector('.mist')))
      .catch(() => null);
  }
  clouds?.then(layer => layer?.setEnabled(enabled));
}
function syncTheme() {
  const night = page.dataset.theme === 'night';
  themeToggle.setAttribute('aria-pressed', String(night));
  themeToggle.title = night ? '切换到云端' : '切换到星空';
  themeToggle.setAttribute('aria-label', themeToggle.title);
  document.querySelector('meta[name="theme-color"]').content = night ? '#101e32' : '#a5d6fa';
}
themeToggle.hidden = false;
syncTheme();
themeToggle.addEventListener('click', () => {
  page.dataset.theme = page.dataset.theme === 'night' ? 'day' : 'night';
  try { localStorage.setItem('ferecord-theme', page.dataset.theme); } catch {}
  syncTheme();
  scene?.refresh();
  syncClouds();
});

const planet = root.querySelector('.planet');
const flight = root.querySelector('.flight');
const pathMotion = flight.querySelector('animateMotion');
let scene;

function finishFlight() {
  flight.classList.remove('flying');
  starButton.classList.remove('lit');
}
pathMotion.addEventListener('endEvent', finishFlight);
flight.addEventListener('click', () => starButton.click());
starButton.addEventListener('click', () => {
  if (starButton.hidden || flight.classList.contains('flying')) return;
  flight.classList.add('flying');
  starButton.classList.add('lit');
  pathMotion.beginElement();
  notice.textContent = '你点亮了一颗好奇星，纸飞机出发了。';
});

function syncMotion() {
  syncClouds();
  const paused = motionPreference.matches || manuallyPaused;
  document.body.classList.toggle('motion-paused', paused);
  motionToggle.hidden = motionPreference.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.title = paused ? '开启动效' : '关闭动效';
  motionToggle.setAttribute('aria-label', motionToggle.title);
  starButton.hidden = paused;
  if (paused) {
    if (flight.classList.contains('flying')) pathMotion.endElement();
    finishFlight();
    scene?.reset();
  }
}
motionToggle.addEventListener('click', () => {
  manuallyPaused = !manuallyPaused;
  syncMotion();
});
motionPreference.addEventListener('change', syncMotion);
syncMotion();

// 星球浮雕独立于云层，仅在鼠标进入插画时创建。
let pointer;
planet.addEventListener('pointermove', async event => {
  if (event.pointerType !== 'mouse' || motionPreference.matches || manuallyPaused) return;
  pointer = event;
  if (root.dataset.sceneState === 'poster') {
    root.dataset.sceneState = 'loading';
    try {
      const { createUniverse } = await sceneModule();
      await planet.querySelector('img').decode();
      scene = createUniverse(root);
    } catch {
      root.dataset.sceneState = 'fallback';
    }
  }
  if (pointer && !motionPreference.matches && !manuallyPaused) scene?.move(pointer);
});
planet.addEventListener('pointerleave', () => {
  pointer = null;
  scene?.move(null);
});
window.addEventListener('pagehide', () => scene?.reset());
