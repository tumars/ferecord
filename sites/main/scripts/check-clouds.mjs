// 先按主站 README 启动本地预览，使用本机 Playwright 验证实际打包产物。
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium, webkit } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = 'http://127.0.0.1:4173/';

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {});
  try {
    const page = await browser.newPage({ reducedMotion: 'no-preference', viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(10000);
    await page.goto(url);
    const sky = page.locator('.sky.rendered canvas');
    const mist = page.locator('.mist.rendered canvas');
    await sky.waitFor();
    await mist.waitFor();
    // 在绘图缓冲里取样。预乘透明度越界会在 WebKit 的云顶出现异常色斑。
    const sample = canvas => canvas.evaluate(el => {
      const gl = el.getContext('webgl2');
      const pixels = new Uint8Array(el.width * el.height * 4);
      gl.readPixels(0, 0, el.width, el.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let opacity = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (Math.max(pixels[i], pixels[i+1], pixels[i+2]) > pixels[i+3] + 1) throw Error('云层颜色越界');
        opacity += pixels[i+3];
      }
      return opacity;
    });
    const frame = () => Promise.all([sample(sky), sample(mist), page.locator('.page-tip').getAttribute('d')]);
    for (const [width, height] of [[1280, 800], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(600);
      const start = await frame();
      assert(start[0] > 0 && start[1] > 0 && start[2]);
      await page.waitForTimeout(520);
      const next = await frame();
      for (const [i, name] of ['云海', '前景云', '书页'].entries()) {
        assert.notEqual(next[i], start[i], name + '应随时间改变');
      }
      await page.locator('.motion-toggle').click();
      const paused = await frame();
      await page.waitForTimeout(400);
      assert.deepEqual(await frame(), paused, '暂停后画面应固定');
      await page.locator('.motion-toggle').click();
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.locator('.planet').hover();
    await page.locator('[data-scene-state="ready"] .scene-backdrop canvas').waitFor();
    await page.locator('.curiosity-star').press('Enter');
    await page.locator('.flight.flying').waitFor();
    await page.locator('.theme-toggle').click();
    await sky.waitFor({ state: 'hidden' });
    await mist.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('.breeze').isVisible(), false);
    await page.locator('.theme-toggle').click();
    await sky.waitFor();
    await mist.waitFor();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.waitForTimeout(500);
    assert.equal(await page.locator('canvas').count(), 0);
    assert.equal(await page.locator('.card-link').count(), 3);
    console.log(engine.name(), '远近云、书页、预乘透明度、浮雕、金星、暂停、切换主题及静态回退通过');
  } finally {
    await browser.close();
  }
}
