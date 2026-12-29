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

let scene;
let loading;
let manuallyPaused = false;
let theme = 'stars';
let focusedProject = null;

function syncMotionControl() {
  const paused = manuallyPaused || motionPreference.matches;
  motionToggle.hidden = motionPreference.matches || root.dataset.sceneState !== 'ready';
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.title = paused ? '继续动画' : '暂停动画';
  motionToggle.setAttribute('aria-label', motionToggle.title);
  starButton.hidden = paused || root.dataset.sceneState !== 'ready';
  document.body.classList.toggle('motion-paused', paused);
  scene?.setPaused(paused);
  if (!motionPreference.matches) loadScene();
}

async function loadScene() {
  if (scene || loading || motionPreference.matches) return;
  root.dataset.sceneState = 'loading';
  loading = import('./assets/universe-scene.js?v=relief2').then(({ createUniverse }) => {
    scene = createUniverse({
      root,
      paused: manuallyPaused,
      onReady() {
        motionToggle.hidden = motionPreference.matches;
        starButton.hidden = manuallyPaused || motionPreference.matches;
      },
      onError() { motionToggle.hidden = starButton.hidden = true; },
    });
    scene.setTheme(theme);
    scene.setFocus(focusedProject);
    scene.setPaused(manuallyPaused || motionPreference.matches);
  }).catch(() => {
    root.dataset.sceneState = 'fallback';
    starButton.hidden = true;
  });
}

motionToggle.addEventListener('click', () => {
  manuallyPaused = !manuallyPaused;
  syncMotionControl();
});

themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  theme = theme === 'stars' ? 'midnight' : 'stars';
  root.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(theme === 'midnight'));
  themeToggle.title = theme === 'midnight' ? '切换到星空' : '切换到深夜';
  themeToggle.setAttribute('aria-label', themeToggle.title);
  document.querySelector('meta[name="theme-color"]').content = theme === 'midnight' ? '#0a101b' : '#111e2c';
  scene?.setTheme(theme);
});

function focusProject(project) {
  focusedProject = project;
  scene?.setFocus(project);
}

document.querySelectorAll('.work-card').forEach(card => {
  const project = card.dataset.project;
  card.addEventListener('pointerenter', () => focusProject(project));
  card.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || manuallyPaused || motionPreference.matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--x', x * 100 + '%');
    card.style.setProperty('--rx', (0.5 - y) * 5 + 'deg');
    card.style.setProperty('--ry', (x - 0.5) * 7 + 'deg');
  });
  card.addEventListener('pointerleave', () => {
    for (const key of ['--x', '--rx', '--ry']) card.style.removeProperty(key);
    focusProject(document.querySelector('.card-link:focus-visible')?.closest('.work-card').dataset.project ?? null);
  });
  card.addEventListener('focusin', () => focusProject(project));
  card.addEventListener('focusout', () => focusProject(null));
});

// 点按天空放出星尘；整张作品卡始终一次点击直达官网。
root.querySelector('.vista').addEventListener('click', event => {
  if (!scene || manuallyPaused || motionPreference.matches) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  if (starButton.contains(event.target)) {
    const star = starButton.getBoundingClientRect();
    scene.spark(star.left + star.width / 2 - bounds.left, star.top + star.height / 2 - bounds.top);
    notice.textContent = '你点亮了一颗好奇星。';
  } else {
    scene.spark(event.clientX - bounds.left, event.clientY - bounds.top);
  }
});

motionPreference.addEventListener('change', syncMotionControl);
if (motionPreference.matches) document.body.classList.add('motion-paused');
if ('requestIdleCallback' in window) requestIdleCallback(loadScene, { timeout: 1400 });
else setTimeout(loadScene, 200);

window.addEventListener('pagehide', event => {
  if (!event.persisted) scene?.dispose();
});
