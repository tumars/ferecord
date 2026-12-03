// 采集产品页截图：真实 Tibi 界面（产品仓库的 Vite 界面 + demo-core.mts 演示 Core），不读本机学习数据。
// 先按 1280×800、DPR 2 截原图到 TIBI_CAPTURE_RAW，再裁成发布图写入 ../public/img。运行方法见 ../design.md。
const { createRequire } = require('node:module');
const { existsSync, mkdirSync } = require('node:fs');
const path = require('node:path');
const loadMod = (dir, name) => {
  if (!dir) return require(name);
  const pkgPath = path.resolve(dir, 'package.json');
  if (existsSync(pkgPath) && require(pkgPath).name === name) return require(dir);
  const direct = path.resolve(dir, name);
  if (existsSync(path.resolve(direct, 'package.json'))) return require(direct);
  return createRequire(pkgPath)(name);
};
const { chromium } = loadMod(process.env.TIBI_CAPTURE_DEPS, 'playwright-core');
const sharp = loadMod(process.env.TIBI_SHARP_DEPS || process.env.TIBI_CAPTURE_DEPS, 'sharp');
const APP = process.env.TIBI_APP_URL || 'http://localhost:1430';
const CORE = 'ws://127.0.0.1:3466';
const raw = process.env.TIBI_CAPTURE_RAW || '/tmp/tibi-capture-raw';
const output = path.resolve(__dirname, '../public/img');
mkdirSync(raw, { recursive: true });
mkdirSync(path.join(output, 'screenshots'), { recursive: true });
mkdirSync(path.join(output, 'features'), { recursive: true });

async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const decodeAll = Promise.all([...document.images]
      .filter(img => img.complete || img.getBoundingClientRect().top < window.innerHeight + 200)
      .map(img => img.decode().catch(() => {})));
    await Promise.race([decodeAll, new Promise(r => setTimeout(r, 2500))]);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(350);
}
const shot = async (page, name) => { await ready(page); await page.screenshot({ path: path.join(raw, `${name}.png`), animations: 'disabled' }); console.log('截好', name); };
async function go(page, hash) { await page.goto(`${APP}/#${hash}`); await page.waitForTimeout(1600); }
async function docId(page, title) {
  return page.evaluate(async ([url, t]) => {
    const ws = new WebSocket(url);
    await new Promise(r => { ws.onopen = r; });
    const res = await new Promise(r => { ws.onmessage = e => r(JSON.parse(e.data)); ws.send(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'documents.list', params: { limit: 50, shelf: 'all' } })); });
    ws.close(); return res.result.items.find(d => d.title === t)?.id;
  }, [CORE, title]);
}

async function dismissWelcome(page) {
  if (page.url().includes('/welcome')) {
    const skip = page.getByRole('button', { name: /先不连|跳过/ }).first();
    if (await skip.count()) {
      await skip.click();
      await page.waitForTimeout(4500);
    }
  }
}

async function sendPrompt(page, text, waitMs = 3500) {
  const box = page.locator('textarea').last();
  await box.waitFor({ timeout: 8000 });
  await box.fill(text);
  await box.press('Enter');
  await page.waitForTimeout(waitMs);
}

async function ensureDemoChats(page) {
  await go(page, '/');
  await dismissWelcome(page);
  const sideText = await page.locator('aside').first().innerText().catch(() => '');
  if (!sideText.includes('推荐一篇')) {
    await sendPrompt(page, '推荐一篇 10 分钟左右的科技文章', 3200);
    await go(page, '/');
  }
  const sideText2 = await page.locator('aside').first().innerText().catch(() => '');
  if (!sideText2.includes('affect')) {
    await sendPrompt(page, 'affect 和 effect 怎么区分？', 4200);
    await sendPrompt(page, '好，出几道题练练', 4500);
    await go(page, '/');
  }
}

const SHOTS = {
  async setup(page) {
    await ensureDemoChats(page);
  },
  async home(page) {
    await go(page, '/');
    await dismissWelcome(page);
    await shot(page, 'home');
  },
  async reader(page) {
    await go(page, `/read/${await docId(page, 'How a Compiler Sees Your Code')}`);
    const panel = page.locator('.rpanel');
    const setPanel = async want => {
      const open = await panel.count()
        ? ((await panel.innerText()).includes('Tibi · 讲解') ? 'Tibi' : (await panel.innerText()).includes('生词') && !(await panel.innerText()).includes('大意') ? '生词' : '总结')
        : null;
      if (open === want) return;
      if (open) await page.getByRole('button', { name: open, exact: true }).first().click();
      await page.waitForTimeout(300);
      if (want) { await page.getByRole('button', { name: want, exact: true }).first().click(); await page.waitForTimeout(800); }
    };
    const widen = async (dx = 120) => {
      const h = await page.locator('.rpanel-resize').boundingBox(); if (!h) return;
      await page.mouse.move(h.x + 3, h.y + 300); await page.mouse.down();
      await page.mouse.move(h.x - dx, h.y + 300, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(300);
    };
    await setPanel(null);
    await page.locator('.rdwrap .scroll').first().evaluate(el => { el.scrollTop = 0; });
    await setPanel('总结'); await widen(110);
    await shot(page, 'reader-summary');
    await setPanel(null);
    // 滚到 Lexing 一节，点一个标过的生词
    const word = page.locator('.w').filter({ hasText: /^ambiguity$/ }).first();
    await word.evaluate(el => { const sc = el.closest('.scroll'); sc.scrollTop += el.getBoundingClientRect().top - 330; });
    await word.click();
    await page.locator('.wc').waitFor(); await page.waitForTimeout(1000);
    await shot(page, 'reader-card');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // 轮播用：总结面板和词卡同时开着，一张图看到阅读器的主要功能
    await setPanel('总结');
    await word.evaluate(el => { const sc = el.closest('.scroll'); sc.scrollTop += el.getBoundingClientRect().top - 380; });
    await word.click();
    await page.locator('.wc').waitFor(); await page.waitForTimeout(1000);
    await shot(page, 'reader-full');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await setPanel(null);
    await page.locator('.rdwrap .scroll').first().evaluate(el => { el.scrollTop = 0; });
    await setPanel('Tibi'); await widen(110);
    const panelTxt = await panel.innerText().catch(() => '');
    if (!panelTxt.includes('词法分析器')) {
      await sendPrompt(page, 'lexer 和 parser 有什么区别？', 4200);
    }
    await shot(page, 'reader-ask');
    await setPanel(null);
  },
  async radio(page) {
    // 发现电台广场：等精选卡片与封面加载完
    await go(page, '/radio?view=discover');
    await page.locator('.rdisc-card').first().waitFor({ timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1800);
    await shot(page, 'radio-discover');
    // 电台单集听读页（多说话人逐字稿 + 导听面板 + 底部播控条）
    const epId = await docId(page, 'Why Small Language Models Are Catching Up');
    if (epId) {
      await go(page, `/read/${epId}`);
      await page.waitForTimeout(1400);
      const panel = page.locator('.rpanel');
      if (!(await panel.count())) {
        await page.getByRole('button', { name: '导听', exact: true }).first().click();
        await page.waitForTimeout(800);
      }
      // 双击拖拽条恢复默认宽度（避免沿用 reader 阶段拖宽的 470px 挤压听读正文与播控条）
      const h = await page.locator('.rpanel-resize').boundingBox();
      if (h) {
        await page.mouse.dblclick(h.x + 3, h.y + 200);
        await page.waitForTimeout(400);
      }
      // 稍微往下滚，展示双说话人对话（Maya / Liam）、生词标注与当前句高亮
      await page.evaluate(() => {
        const sc = document.querySelector('.rdwrap .scroll');
        if (sc) sc.scrollTop = 260;
        const sents = document.querySelectorAll('[data-sid]');
        if (sents[4]) sents[4].classList.add('speaking');
      });
      await page.waitForTimeout(400);
      await shot(page, 'radio-episode');
    }
    // 离开电台页后关掉底部迷你播放器，避免遮挡后续对话/复习/统计截图底部
    await go(page, '/');
    const closeMini = page.locator('.miniplayer button[title*="关闭"], .miniplayer .ibtn').last();
    if (await closeMini.count()) { await closeMini.click().catch(() => {}); await page.waitForTimeout(300); }
  },
  async chat(page) {
    await go(page, '/');
    await page.locator('aside a, nav a').filter({ hasText: 'affect' }).first().click(); await page.waitForTimeout(1500);
    await page.locator('.scroll').last().evaluate(el => { el.scrollTop = 0; });
    await shot(page, 'chat-compare');
    await page.locator('aside a, nav a').filter({ hasText: '推荐一篇' }).first().click(); await page.waitForTimeout(1500);
    await shot(page, 'chat-scout');
  },
  async feeds(page) {
    await go(page, '/feeds');
    const nil = page.getByText('News in Levels', { exact: true }).first();
    if (await nil.count()) { await nil.click(); await page.waitForTimeout(800); }
    await shot(page, 'feeds-levels');
  },
  async dict(page) {
    await go(page, '/dict');
    await page.locator('input').first().fill('affect'); await page.keyboard.press('Enter'); await page.waitForTimeout(1200);
    await shot(page, 'dict');
  },
  async review(page) {
    await go(page, '/review'); await shot(page, 'review-overview');
    await page.getByRole('button', { name: /接着复习|开始复习/ }).first().click(); await page.waitForTimeout(2500);
    // 矮一点的视口让选项贴近题干，裁出来更紧凑
    await page.setViewportSize({ width: 1280, height: 600 }); await page.waitForTimeout(500);
    await shot(page, 'review-card');
    await page.setViewportSize({ width: 1280, height: 800 });
  },
  async aloud(page) {
    await go(page, `/read/${await docId(page, 'Why Cities Are Getting Hotter')}`);
    if (await page.locator('.rpanel').count()) {
      const closeBtn = page.locator('.rpanel .rph .ibtn').first();
      if (await closeBtn.count()) { await closeBtn.click(); await page.waitForTimeout(400); }
    }
    await page.getByRole('button', { name: /朗读/ }).first().click(); await page.waitForTimeout(2000);
    await shot(page, 'aloud');
    await page.getByRole('button', { name: /关闭朗读|停止|暂停/ }).first().click().catch(() => {});
  },
  async stats(page) { await go(page, '/stats'); await page.waitForTimeout(1200); await shot(page, 'stats'); },
  async menubar(page) {
    await page.setViewportSize({ width: 392, height: 500 });
    await page.goto(`${APP}/tray.html`);
    await page.waitForTimeout(1400);
    const input = page.locator('input').first();
    await input.fill('ambiguity');
    await input.press('Enter');
    await page.waitForTimeout(1400);
    await shot(page, 'menubar-raw');
    await page.setViewportSize({ width: 1280, height: 800 });
  },
};

// 完整截图 1920×1200 JPEG（轮播 7 张）
const FULL = {
  home: 'home',
  reader: 'reader-full',
  'radio-episode': 'radio-episode',
  radio: 'radio-discover',
  chat: 'chat-compare',
  review: 'review-overview',
  stats: 'stats',
};

// 功能图 16:10 WebP：[原图, x, y, 宽]（CSS 像素，高 = 宽 × 10/16）；big 为重点大图 1600 / 800，其余 1200 / 600
const CROPS = {
  feeds: ['feeds-levels', 230, 8, 1000, true],
  'radio-episode': ['radio-episode', 248, 152, 1032, true],
  lookup: ['reader-card', 420, 190, 830, true],
  chat: ['chat-compare', 300, 60, 960, true],
  review: ['review-card', 374, 56, 768, true],
  summary: ['reader-summary', 512, 52, 768],
  ask: ['reader-ask', 496, 40, 768],
  aloud: ['aloud', 260, 148, 992],
  dict: ['dict', 280, 48, 960],
  stats: ['stats', 260, 56, 1000],
};

// 把 392×500 的 macOS 菜单栏查词面板合成为 1200×750（16:10）带菜单栏示意与柔和圆角阴影的展示图
async function publishMenubar() {
  const W = 1200, H = 750;
  const panelW = 540, panelH = 668;
  const panelX = Math.round((W - panelW) / 2);
  const panelY = 54;
  const radius = 22;

  const bgSvg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f3efe9"/>
        <stop offset="55%" stop-color="#ece9f6"/>
        <stop offset="100%" stop-color="#f7efe3"/>
      </linearGradient>
      <filter id="sh" x="-15%" y="-10%" width="130%" height="130%">
        <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#18181b" flood-opacity="0.16"/>
        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#18181b" flood-opacity="0.08"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="38" fill="rgba(255,255,255,0.82)"/>
    <line x1="0" y1="38.5" x2="${W}" y2="38.5" stroke="rgba(24,24,27,0.08)" stroke-width="1"/>
    <g fill="#55555c" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif" font-size="14" font-weight="500">
      <text x="26" y="24" font-weight="700" fill="#18181b">Safari</text>
      <text x="90" y="24" opacity="0.72">文件</text>
      <text x="138" y="24" opacity="0.72">编辑</text>
      <text x="186" y="24" opacity="0.72">显示</text>
    </g>
    <rect x="${Math.round(W / 2 - 22)}" y="5" width="44" height="28" rx="8" fill="rgba(61,82,224,0.14)"/>
    <circle cx="${Math.round(W / 2)}" cy="19" r="9" fill="#f5a043"/>
    <circle cx="${Math.round(W / 2 - 3)}" cy="19" r="1.5" fill="#18181b"/>
    <circle cx="${Math.round(W / 2 + 3)}" cy="19" r="1.5" fill="#18181b"/>
    <g fill="#55555c" font-family="-apple-system, BlinkMacSystemFont, SF Pro Text, sans-serif" font-size="13.5" font-weight="500" text-anchor="end">
      <text x="${W - 24}" y="24">⌥⇧D  ·  14:20</text>
    </g>
    <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="${radius}" fill="#ffffff" filter="url(#sh)"/>
  </svg>`);

  const maskSvg = Buffer.from(`<svg width="${panelW}" height="${panelH}" xmlns="http://www.w3.org/2000/svg"><rect width="${panelW}" height="${panelH}" rx="${radius}" fill="#fff"/></svg>`);
  const borderSvg = Buffer.from(`<svg width="${panelW}" height="${panelH}" xmlns="http://www.w3.org/2000/svg"><rect x="0.75" y="0.75" width="${panelW - 1.5}" height="${panelH - 1.5}" rx="${radius}" fill="none" stroke="rgba(24,24,27,0.12)" stroke-width="1.5"/></svg>`);

  const panelImg = await sharp(path.join(raw, 'menubar-raw.png'))
    .resize(panelW, panelH, { fit: 'cover', position: 'top' })
    .composite([{ input: maskSvg, blend: 'dest-in' }, { input: borderSvg, blend: 'over' }])
    .png()
    .toBuffer();

  const composed = await sharp(bgSvg)
    .composite([{ input: panelImg, left: panelX, top: panelY }])
    .png()
    .toBuffer();

  for (const width of [1200, 600]) {
    await sharp(composed)
      .resize(width, Math.round(width * 10 / 16))
      .webp({ quality: 90, effort: 6 })
      .toFile(path.join(output, 'features', `menubar${width <= 600 ? '.sm' : ''}.webp`));
  }
}

async function publish() {
  for (const [name, src] of Object.entries(FULL)) {
    await sharp(path.join(raw, `${src}.png`)).resize(1920, 1200).jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true })
      .toFile(path.join(output, 'screenshots', `${name}.jpg`));
  }
  for (const [name, [src, x, y, w, big]] of Object.entries(CROPS)) {
    const region = { left: x * 2, top: y * 2, width: w * 2, height: Math.round(w * 10 / 16) * 2 };
    for (const width of big ? [1600, 800] : [1200, 600]) {
      await sharp(path.join(raw, `${src}.png`)).extract(region).resize(width, width * 10 / 16).webp({ quality: 90, effort: 6 })
        .toFile(path.join(output, 'features', `${name}${width <= 800 ? '.sm' : ''}.webp`));
    }
  }
  await publishMenubar();
  console.log(`已生成 ${Object.keys(FULL).length} 张完整截图、${(Object.keys(CROPS).length + 1) * 2} 张功能 WebP`);
}

(async () => {
  const only = process.argv.slice(2);
  if (!only.includes('--publish-only')) {
    const browser = await chromium.launch({ headless: true,
      executablePath: process.env.TIBI_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
    try {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, colorScheme: 'light', reducedMotion: 'reduce', locale: 'zh-CN' });
      const page = await context.newPage();
      page.on('pageerror', e => console.error('页面错误', e.message));
      for (const [name, fn] of Object.entries(SHOTS)) {
        if (only.length && !only.includes(name)) continue;
        await fn(page);
      }
    } finally { await browser.close(); }
  }
  await publish();
})().catch(error => { console.error(error); process.exitCode = 1; });
