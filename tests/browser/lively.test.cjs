const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const AxeBuilder=require('@axe-core/playwright').default;
const {startFixture}=require('./fixture.cjs');
let fixture;
before(async()=>{fixture=await startFixture();});
after(async()=>{await fixture?.close();});

test('living scene pauses its render loop and switches the real product destination',async()=>{
 const {page,context,errors}=await fixture.openPage('index.html',{width:1440,height:960,reducedMotion:'no-preference'});
 try{
  await page.waitForFunction(()=>window.AlkebulanLively?.state.ready);
  await page.waitForFunction(()=>!document.documentElement.classList.contains('lively-boot'));
  const frame=()=>page.locator('[data-lively-stage]').getAttribute('data-frame');
  const first=await frame();await page.waitForTimeout(250);assert.notEqual(await frame(),first);
  await page.locator('[data-motion-toggle]').click();const stopped=await frame();await page.waitForTimeout(300);assert.equal(await frame(),stopped);
  await page.locator('[data-lively-piece="ijele"]').click();
  await page.waitForFunction(()=>window.AlkebulanLively.state.selected==='ijele');
  assert.match(await page.locator('[data-lively-product-link]').getAttribute('href'),/product\.html\?id=1001$/);
  await page.locator('[data-lively-piece="ijele"]').focus();await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>window.AlkebulanLively.state.selected==='durbar');
  assert.equal(await page.locator('[data-lively-piece="durbar"]').getAttribute('aria-pressed'),'true');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>window.AlkebulanLively.state.reduced);
  assert.equal(await page.locator('[data-motion-toggle]').isDisabled(),true);
  assert.equal(await page.locator('[data-motion-label]').textContent(),'Motion reduced');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('mobile glass navigation, collection and reduced-motion composition remain accessible',async()=>{
 const {page,context,errors}=await fixture.openPage('index.html',{width:390,height:844});
 try{
  await page.waitForFunction(()=>window.AlkebulanLively?.state.ready);
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width}px overflow`);
   const action=page.locator('[data-lively-product-link]');
   assert.equal(await action.isVisible(),true);
   const contrast=await action.evaluate(el=>{const s=getComputedStyle(el.querySelector('span'));return s.color;});
   assert.equal(contrast,'rgb(255, 253, 243)');
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#hamburger').click();
  assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#mobileMenu a[href="men.html"]').isVisible(),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#hamburger').getAttribute('aria-expanded'),'false');
  const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  assert.deepEqual(audit.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),[]);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('intro replay is dismissible and never strands inert shopping content',async()=>{
 const {page,context,errors}=await fixture.openPage('index.html',{width:1440,reducedMotion:'no-preference'});
 try{
  await page.waitForFunction(()=>window.AlkebulanLively?.state.ready);
  await page.waitForFunction(()=>!document.documentElement.classList.contains('lively-boot'));
  await page.locator('[data-motion-toggle]').click();
  await page.locator('[data-replay-intro]').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('main').evaluate(el=>el.inert),false);
  assert.equal(await page.locator('header').evaluate(el=>el.inert),false);
  assert.equal(await page.locator('.lively-loader').isVisible(),false);
  await page.reload();
  assert.equal(await page.locator('.lively-loader').isVisible(),false);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('WebGL failure and JavaScript-free browsing keep the original product and collection link',async()=>{
 const {page,context}=await fixture.openPage('index.html',{width:390});
 try{
  await context.addInitScript(()=>{
   const original=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:original.call(this,type,...args);};
  });
  await page.reload();
  await page.waitForSelector('[data-renderer="fallback"]');
  assert.equal(await page.locator('.lively-static-product img').isVisible(),true);
  assert.equal(await page.locator('main').evaluate(el=>el.inert),false);
  await page.locator('[data-lively-piece="ijele"]').click();
  await page.waitForFunction(()=>document.getElementById('livelyTitle').textContent==='The Ijele tee.');
 }finally{await context.close();}
 const plain=await fixture.openPage('index.html',{width:390,javaScriptEnabled:false});
 try{
  assert.equal(await plain.page.locator('.lively-loader').isVisible(),false);
  assert.equal(await plain.page.locator('.lively-static-product img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
  assert.equal(await plain.page.locator('[data-lively-product-link]').getAttribute('href'),'product.html?piece=dun-dun');
 }finally{await plain.context.close();}
});
