const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startFixture } = require('./fixture.cjs');

let fixture;
const evidence = process.env.ALKEBULAN_EVIDENCE_DIR || 'D:/ALKEBULAN-final';
before(async () => {
  fixture = await startFixture();
  fs.mkdirSync(evidence, { recursive: true });
});
after(async () => { await fixture?.close(); });

async function ready(page) {
  await page.waitForFunction(() => window.LuxeCatalogStatus?.state === 'ready');
}

async function checkPhoto(image) {
  await image.scrollIntoViewIfNeeded();
  await image.evaluate(image => image.decode());
  const photo = await image.evaluate(image => ({
    sameOrigin: new URL(image.currentSrc).origin === location.origin,
    src: image.currentSrc,
    width: image.naturalWidth,
    placeholder: image.dataset.luxePlaceholderUsed === 'true',
    loading: Boolean(image.closest('.is-image-loading')),
    visible: image.getBoundingClientRect().height > 0 && getComputedStyle(image).visibility === 'visible',
  }));
  assert.equal(photo.sameOrigin, true);
  assert.match(photo.src, /\/assets\/products\/(ijele|durbar|dun-dun)\.jpg$/);
  assert.ok(photo.width > 120, 'real product photo decoded');
  assert.equal(photo.placeholder, false);
  assert.equal(photo.loading, false);
  assert.equal(photo.visible, true);
}

async function checkLayout(page, label) {
  assert.equal(await page.locator('main').count(), 1, `${label}: one main landmark`);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${label}: no horizontal overflow`);
  const header = await page.locator('.atelier-header').boundingBox();
  assert.ok(header.height <= 100, `${label}: compact navigation`);
}

test('collection and product routes retain real photography and compact responsive navigation', async () => {
  for (const width of [1440, 390]) {
    for (const route of ['shop.html', 'men.html', 'women.html', 'product.html?id=1001']) {
      const { page, context, errors } = await fixture.openPage(route, { width });
      try {
        await ready(page);
        const photos = page.locator(route.startsWith('product') ? '#mainImage' : '.modern-piece-image img');
        assert.ok(await photos.count() > 0, `${route}: photos exist`);
        for (const photo of await photos.all()) await checkPhoto(photo);
        await checkLayout(page, `${route}/${width}`);
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: path.join(evidence, `commerce-${route.split('.')[0]}-${width}.png`), fullPage: true });
        if (width === 390) {
          await page.locator('#hamburger').click();
          assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'), 'true');
          assert.equal(await page.locator('#mobileMenu').getAttribute('aria-hidden'), 'false');
          await page.keyboard.press('Escape');
          assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'), 'false');
          assert.equal(await page.evaluate(() => document.activeElement.id), 'hamburger');
        } else {
          assert.deepEqual(await page.locator('.atelier-nav a').allTextContents(), ['Collection', 'Our story', 'Contact']);
        }
        assert.deepEqual(errors, [], `${route}/${width}`);
      } finally { await context.close(); }
    }
  }
});

test('search, sort, filters, saved pieces and bag links work at desktop and mobile widths', async () => {
  for (const width of [1440, 390]) {
    const user = { id: `atelier-${width}`, email: 'customer@example.com' };
    const { page, context, errors } = await fixture.openPage('shop.html', {
      width, state: { __auditUser: user }, saved: { luxe_logged_in: true, luxe_user: user },
    });
    try {
      await ready(page);
      await page.locator('#searchToggle').click();
      await page.locator('#headerSearchInput').fill('Durbar');
      await page.locator('.search-result-item').waitFor();
      assert.equal(await page.locator('.search-result-item').count(), 1);
      assert.match(await page.locator('.search-result-item').getAttribute('href'), /id=1002$/);
      await checkPhoto(page.locator('.search-result-item img'));
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#headerSearchModal').isVisible(), false);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'searchToggle');
      await page.locator('#sortBy').selectOption('price-high');
      assert.deepEqual(await page.locator('.modern-shop-piece[data-id]').evaluateAll(cards => cards.map(card => Number(card.dataset.id))), [1003, 1002, 1001]);
      await page.locator('#catalogFilters > summary').click();
      await page.locator('[data-catalog-color][data-color="black"]').click();
      assert.equal(await page.locator('.modern-shop-piece').count(), 1);
      await page.reload();
      await ready(page);
      assert.match(page.url(), /color=black/);
      assert.equal(await page.locator('[data-catalog-color][data-color="black"]').getAttribute('aria-pressed'), 'true');
      await page.locator('#catalogFilters > summary').click();
      await page.locator('#resetFilters').click();
      assert.equal(await page.locator('.modern-shop-piece').count(), 3);
      const piece = page.locator('.modern-shop-piece[data-id="1002"]');
      await piece.locator('[data-save-piece]').click();
      assert.equal(await piece.locator('[data-save-piece]').getAttribute('aria-pressed'), 'true');
      await piece.locator('[data-add-piece]').click();
      await page.waitForFunction(() => window.loadCart().length === 1);
      assert.equal(await page.locator('.atelier-bag .cart-count').innerText(), '1');
      assert.match(await page.locator('.modern-shop-piece[data-id="1001"] .modern-piece-action').getAttribute('href'), /product\.html\?id=1001$/);
      await page.locator('.atelier-bag').click();
      await page.waitForURL(/cart\.html$/);
      await ready(page);
      assert.match(await page.locator('#cartItems').innerText(), /Durbar/);
      await checkLayout(page, `bag/${width}`);
      await page.goto(fixture.base + '/wishlist.html');
      await ready(page);
      await page.locator('.modern-shop-piece[data-id="1002"]').waitFor();
      await page.locator('[data-save-piece][data-id="1002"]').click();
      await page.locator('.modern-catalog-empty').waitFor();
      assert.equal(await page.locator('.modern-shop-piece').count(), 0);
      assert.deepEqual(errors, [], `${width}`);
    } finally { await context.close(); }
  }
});

test('size choice is explicit and the selected variant reaches the bag once', async () => {
  const { page, context, errors } = await fixture.openPage('product.html?id=1001', { width: 390 });
  try {
    await ready(page);
    assert.equal(await page.locator('.size-btn-product[aria-pressed="true"]').count(), 0);
    await page.locator('#productAddToCart').click();
    assert.deepEqual(await page.evaluate(() => window.loadCart()), []);
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('size-btn-product')), true);
    await page.locator('.size-btn-product[data-size="L"]').click();
    await page.locator('.color-btn[data-color="White"]').click();
    await page.locator('[data-quantity-delta="1"]').click();
    await page.locator('#productAddToCart').click();
    await page.waitForFunction(() => window.loadCart().length === 1);
    assert.deepEqual(await page.evaluate(() => window.loadCart().map(({ id, size, color, quantity }) => ({ id, size, color, quantity }))), [{ id: 1001, size: 'L', color: 'White', quantity: 2 }]);
    await page.locator('#productMainImageTrigger').click();
    await checkPhoto(page.locator('#fullResolutionImage'));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#productImageViewer').isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'productMainImageTrigger');
    assert.deepEqual(errors, []);
    assert.equal(await page.evaluate(() => window.__requests.some(request => request.rpc?.startsWith('create_order') || request.operation === 'insert')), false, 'no purchase or remote write');
  } finally { await context.close(); }
});

test('unreleased designs remain browsable and real sold-out products cannot enter the bag', async () => {
  const preview = await fixture.openPage('shop.html', { width: 390, state: { __fixture: [] } });
  try {
    await preview.page.waitForFunction(() => ['empty', 'ready'].includes(window.LuxeCatalogStatus?.state));
    await preview.page.locator('.modern-preview-piece .modern-piece-action').first().waitFor();
    assert.equal(await preview.page.locator('.modern-preview-piece').count(), 3);
    assert.equal(await preview.page.locator('.modern-preview-piece .modern-piece-action[disabled]').count(), 0);
    assert.equal(await preview.page.locator('[data-add-piece], [data-save-piece]').count(), 0);
    assert.deepEqual(await preview.page.locator('.modern-piece-price').allTextContents(), ['Not released', 'Not released', 'Not released']);
    await preview.page.locator('.modern-preview-piece .modern-piece-action').first().click();
    await preview.page.waitForURL(/piece=ijele$/);
    await preview.page.waitForFunction(() => ['empty', 'ready'].includes(window.LuxeCatalogStatus?.state));
    assert.match(await preview.page.locator('.product-price-pending').innerText(), /not published/);
    assert.equal(await preview.page.locator('#productAddToCart').isVisible(), false);
    assert.equal(await preview.page.locator('#productWhatsAppOrder').isVisible(), false);
    assert.equal(await preview.page.locator('#productJsonLd').count(), 0);
    await checkPhoto(preview.page.locator('#mainImage'));
    assert.deepEqual(preview.errors, []);
  } finally { await preview.context.close(); }

  const sold = await fixture.openPage('shop.html', { width: 1440, state: { __holdProducts: true } });
  try {
    await sold.page.waitForFunction(() => typeof window.__releaseProducts === 'function');
    await sold.page.evaluate(() => {
      window.__fixture[1].in_stock = false;
      window.__fixture[1].stock_quantity = 0;
      window.__holdProducts = false;
      window.__releaseProducts();
    });
    await ready(sold.page);
    const card = sold.page.locator('.modern-shop-piece[data-id="1002"]');
    assert.equal(await card.locator('.modern-piece-action').isDisabled(), true);
    assert.equal(await card.locator('.modern-piece-action').innerText(), 'Sold out');
    assert.equal(await sold.page.evaluate(() => window.addToCart(1002)), false);
    assert.deepEqual(await sold.page.evaluate(() => window.loadCart()), []);
    assert.deepEqual(sold.errors, []);
  } finally { await sold.context.close(); }
});
