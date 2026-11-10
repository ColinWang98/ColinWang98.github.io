const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
    await page.clock.install({ time: new Date('2026-11-10T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-11-10T00:00:01Z'));
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto('http://127.0.0.1:4173/others/');
      const english = page.locator('[data-poem-language="en"]');
      const chinese = page.locator('[data-poem-language="zh"]');
      const stage = page.locator('#poem-container');
      const originals = ['空悬', '低语', '一场游戏'];
      const translations = ['Suspended', 'Whispers', 'A Game'];
      for (let i = 0; i < 3; i++) {
        assert.equal(await stage.getAttribute('data-poem-index'), String(i));
        assert.equal(await stage.locator('h3').textContent(), originals[i]);
        await english.click();
        assert.equal(await english.getAttribute('aria-pressed'), 'true');
        assert.equal(await stage.locator('article').getAttribute('lang'), 'en');
        assert.equal(await stage.locator('h3').textContent(), translations[i]);
        assert.equal(await stage.getAttribute('data-poem-index'), String(i));
        await page.clock.runFor(2000);
        await page.waitForFunction(() => document.querySelector('#poem-container').getAnimations({ subtree: true }).length === 0);
        assert.ok(await stage.evaluate(el => el.scrollWidth <= el.clientWidth), `no stage overflow: ${width}px poem ${i}`);
        assert.ok(await stage.locator('.poem-word').evaluateAll(els => els.every(el => el.getBoundingClientRect().width <= el.closest('.poem-card').getBoundingClientRect().width)), 'whole English words fit');
        await stage.screenshot({ path: `/tmp/poetry-en-${width}-${i}.png` });
        await chinese.click();
        assert.equal(await stage.locator('h3').textContent(), originals[i]);
        assert.equal(await stage.locator('article').getAttribute('lang'), 'zh-Hans');
        if (i < 2) {
          await page.clock.fastForward(10500);
          await page.clock.fastForward(1800);
        }
      }
      await page.clock.fastForward(10500);
      await english.click();
      await page.clock.fastForward(1800);
      assert.equal(await stage.getAttribute('data-poem-index'), '2', 'switch cancels pending poem advance');
      assert.equal(await stage.locator('h3').textContent(), 'A Game');
      console.log(`PASS bilingual poems, wrapping and transition interruption at ${width}px`);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.locator('[data-poem-language="en"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.poem-title').textContent(), 'Suspended');
    await page.clock.fastForward(30000);
    assert.equal(await page.locator('#poem-container').getAttribute('data-poem-index'), '0');
    assert.equal(await page.locator('.poem-char').first().evaluate(el => getComputedStyle(el).opacity), '1');
    assert.deepEqual(errors, []);
    console.log('PASS keyboard switching and reduced motion');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
