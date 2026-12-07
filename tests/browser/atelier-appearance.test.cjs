const test = require('node:test');
const assert = require('node:assert/strict');
const {startFixture} = require('./fixture.cjs');

test('appearance choice survives navigation and reload, including comparison URLs and mobile controls', async () => {
  const fixture = await startFixture();
  try {
    for (const width of [1440, 390, 320]) {
      const {page, context, errors} = await fixture.openPage('shop.html?theme=light', {width});
      try {
        const toggle = page.locator('[data-theme-toggle]');
        await toggle.waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');
        await toggle.focus(); await page.keyboard.press('Enter');
        assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
        await page.reload();
        assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
        await page.goto(new URL('contact.html', page.url()).href);
        assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
        await page.locator('[data-theme-toggle]').click();
        assert.equal(await page.evaluate(() => localStorage.getItem('alkebulan-theme')), 'light');
        const bounds = await page.locator('[data-theme-toggle]').boundingBox();
        assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.deepEqual(errors, []);
      } finally {await context.close();}
    }
  } finally {await fixture.close();}
});

test('backgrounds remain live, pause together, and respect reduced motion', async () => {
  const fixture = await startFixture();
  try {
    for (const route of ['index.html', 'shop.html']) {
      const {page, context, errors} = await fixture.openPage(route, {width:1200, reducedMotion:'no-preference'});
      try {
        await page.waitForFunction(() => (window.AlkebulanAtelier?.state || window.AlkebulanAmbient?.state)?.renderer === 'ready', null, {timeout:60000});
        const frames = () => page.evaluate(() => (window.AlkebulanAtelier?.state || window.AlkebulanAmbient?.state).frames);
        const before = await frames(); await page.waitForTimeout(400); assert.ok(await frames() > before);
        await page.evaluate(() => window.AlkebulanAppearance.setPaused(true));
        const stopped = await frames(); await page.waitForTimeout(300); assert.equal(await frames(), stopped);
        assert.equal(await page.locator('.atelier-symbol-field i').first().evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
        await page.locator('[data-theme-toggle]').click();
        assert.equal(await page.evaluate(() => window.AlkebulanAppearance.paused), true);
        await page.evaluate(() => window.AlkebulanAppearance.setPaused(false));
        const resumed = await frames(); await page.waitForTimeout(300); assert.ok(await frames() > resumed);
        await page.emulateMedia({reducedMotion:'reduce'}); await page.waitForTimeout(400);
        const reduced = await frames(); await page.waitForTimeout(300); assert.equal(await frames(), reduced);
        assert.equal(await page.locator('.atelier-symbol-field i').first().evaluate(el => getComputedStyle(el).animationName), 'none');
        assert.deepEqual(errors, []);
      } finally {await context.close();}
    }
    const {page, context} = await fixture.openPage('shop.html', {reducedMotion:'reduce'});
    try {await page.waitForSelector('.atelier-ambient[data-renderer=still]'); assert.equal(await page.locator('.atelier-ambient canvas').count(), 0);} finally {await context.close();}
  } finally {await fixture.close();}
});
