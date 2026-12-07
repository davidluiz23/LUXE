const fs=require('node:fs');
const {startFixture}=require('./fixture.cjs');
const out='D:/ALKEBULAN-final';
const report={viewports:[]};
const save=()=>fs.writeFileSync(out+'/world-final-refresh.json',JSON.stringify(report,null,2));
const state=page=>page.evaluate(()=>({state:window.AlkebulanAtelier?.state,scrollY,
  visibility:getComputedStyle(document.querySelector('canvas')).visibility,
  active:document.querySelector('.atelier-story-controls [aria-current]')?.textContent,
  overflow:document.documentElement.scrollWidth>innerWidth,
  fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family),
  copy:[...document.querySelectorAll('.atelier-chapter-copy')].map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};})
}));
const wait=page=>page.waitForFunction(()=>{
  const s=window.AlkebulanAtelier?.state;return s?.ready&&Math.abs(s.smoothedProgress-(s.reduced?Math.round(s.progress):s.progress))<.001;
},{},{timeout:40000});
async function chapter(page,index){
  await page.evaluate(i=>{const e=document.querySelectorAll('[data-world-chapter]')[i];scrollTo({top:i?scrollY+e.getBoundingClientRect().top-Math.min(100,innerHeight*.1):0,behavior:'instant'});},index);
  await wait(page);
}
(async()=>{
  const fixture=await startFixture();
  try{
    for(const v of [{width:1440,height:900},{width:390,height:844},{width:768,height:1024}]){
      const {page,context,errors}=await fixture.openPage('index.html',{...v,reducedMotion:'no-preference'});
      const row={viewport:v,errors};report.viewports.push(row);
      await page.waitForFunction(()=>window.AlkebulanAtelier?.state?.loadedAssets?.length===3,{},{timeout:45000});
      await page.evaluate(()=>document.fonts.ready);await wait(page);
      await page.screenshot({path:out+`/home-final-${v.width}.png`,animations:'disabled',timeout:60000});
      row.intro=await state(page);save();console.log('FINAL INTRO '+v.width);
      await chapter(page,2);
      await page.screenshot({path:out+`/home-final-${v.width}-durbar.png`,animations:'disabled',timeout:60000});row.durbar=await state(page);
      if(v.width===1440){
        await page.locator('[data-atelier-motion]').click();row.paused=await state(page);
        await page.evaluate(()=>scrollBy({top:100,behavior:'instant'}));await page.waitForTimeout(200);row.pausedScrolled=await state(page);
        await page.locator('[data-atelier-motion]').click();await wait(page);row.resumed=await state(page);
        await page.emulateMedia({reducedMotion:'reduce'});await wait(page);row.reduced=await state(page);
        row.lossMethod=await page.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');const ext=gl?.getExtension('WEBGL_lose_context');window.__lossExtension=ext;if(ext){ext.loseContext();return 'WEBGL_lose_context';}document.querySelector('canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true}));return 'event';});
        await page.waitForFunction(()=>window.AlkebulanAtelier.state.contextLost,{},{timeout:10000});row.lost=await state(page);
        await page.screenshot({path:out+'/home-final-fallback.png',animations:'disabled',timeout:60000});
        await page.evaluate(()=>{if(window.__lossExtension)window.__lossExtension.restoreContext();else document.querySelector('canvas').dispatchEvent(new Event('webglcontextrestored'));});await wait(page);row.restored=await state(page);
        await page.screenshot({path:out+'/home-final-restored.png',animations:'disabled',timeout:60000});
      }
      await chapter(page,0);row.reversed=await state(page);
      await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
      row.footer=await page.locator('.atelier-footer').isVisible();save();await context.close();
    }
    report.completed=true;save();
  }finally{await fixture.close();}
})().catch(e=>{report.error=e.stack;save();console.error(e);process.exit(1);});
