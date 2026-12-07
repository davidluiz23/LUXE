const {test}=require('node:test');
const assert=require('node:assert/strict');
const {startFixture}=require('./fixture.cjs');

test('Heritage navigation retains its story layout and readable banner on desktop and mobile',async()=>{
  const fixture=await startFixture();
  try {
    for(const width of [1440,390]) {
      const {page,context,errors}=await fixture.openPage('index.html',{width});
      try {
        if(width<768) {
          await page.locator('#hamburger').click();
          await page.locator('#mobileMenu a[href="about.html"]').click();
        } else {
          await page.locator('#navLinks a[href="about.html"]').click();
        }
        await page.waitForURL('**/about.html');
        await page.evaluate(()=>document.fonts.ready);
        const layout=await page.evaluate(()=>{
          const story=document.querySelector('.modern-art-story');
          const art=document.querySelector('.modern-story-image');
          const banner=document.querySelector('.modern-manifesto');
          return {
            display:getComputedStyle(story).display,
            imageHeight:art.getBoundingClientRect().height,
            imageOverflow:getComputedStyle(art).overflow,
            color:getComputedStyle(banner.querySelector('h2')).color,
            background:getComputedStyle(banner).backgroundColor,
            overflow:document.documentElement.scrollWidth>innerWidth,
          };
        });
        assert.equal(layout.display,'grid');
        assert.ok(layout.imageHeight<=650 && layout.imageHeight>=300);
        assert.equal(layout.imageOverflow,'hidden');
        assert.equal(layout.color,'rgb(243, 241, 232)');
        assert.equal(layout.background,'rgb(23, 45, 54)');
        assert.equal(layout.overflow,false);
        assert.deepEqual(errors,[]);
      } finally { await context.close(); }
    }
  } finally { await fixture.close(); }
});
