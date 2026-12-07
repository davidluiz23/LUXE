const fs = require('node:fs');
const {startFixture} = require('./fixture.cjs');
const out = 'D:/ALKEBULAN-final';
fs.mkdirSync(out, {recursive:true});
const report = {started:new Date().toISOString(),viewports:[]};
const save = () => fs.writeFileSync(out+'/world-verification.json',JSON.stringify(report,null,2));
const waitSettled = page => page.waitForFunction(() => {
  const s=window.AlkebulanAtelier?.state;
  return s?.ready && Math.abs(s.smoothedProgress-(s.reduced?Math.round(s.progress):s.progress))<0.001;
},{},{timeout:30000});
const details = page => page.evaluate(() => ({state:window.AlkebulanAtelier?.state,
  overflow:document.documentElement.scrollWidth>innerWidth,
  fontStatus:document.fonts.status,
  fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),
  scrollY,active:document.querySelector('.atelier-story-controls [aria-current]')?.textContent,
  copies:[...document.querySelectorAll('.atelier-chapter-copy')].map(el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};}),
  stage:(()=>{const r=document.querySelector('[data-atelier-world]').getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};})()
}));
(async()=>{
  const fixture=await startFixture();
  try{
    for (const v of [{width:1440,height:900},{width:390,height:844},{width:768,height:1024}]) {
      const {page,context,errors}=await fixture.openPage('index.html',{...v,reducedMotion:'no-preference'});
      const entry={viewport:v,chapters:[],errors,failedRequests:[]};report.viewports.push(entry);
      page.on('requestfailed',r=>entry.failedRequests.push({url:r.url(),error:r.failure()?.errorText}));
      await page.waitForFunction(()=>window.AlkebulanAtelier?.state?.ready,{},{timeout:45000});
      await page.waitForFunction(()=>window.AlkebulanAtelier?.state?.loadedAssets?.length===3,{},{timeout:30000});
      await page.evaluate(()=>document.fonts.ready);
      await waitSettled(page);
      await page.screenshot({path:out+`/home-${v.width}-intro.png`,animations:'disabled',timeout:60000});
      entry.chapters.push({chapter:0,...await details(page)});save();console.log('CAPTURE '+out+`/home-${v.width}-intro.png`);
      for(let i=1;i<4;i++) {
        await page.evaluate(i=>{const e=document.querySelectorAll('[data-world-chapter]')[i];scrollTo({top:scrollY+e.getBoundingClientRect().top,behavior:'instant'});},i);
        await waitSettled(page);
        await page.screenshot({path:out+`/home-${v.width}-chapter-${i}.png`,animations:'disabled',timeout:60000});
        entry.chapters.push({chapter:i,...await details(page)});save();console.log('CHAPTER '+v.width+' '+i);
      }
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await waitSettled(page);
      entry.reverse=await details(page);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.evaluate(()=>{const e=document.querySelectorAll('[data-world-chapter]')[2];scrollTo({top:scrollY+e.getBoundingClientRect().top+80,behavior:'instant'});});await waitSettled(page);
      entry.reducedBefore=await details(page);await page.waitForTimeout(350);entry.reducedAfter=await details(page);
      if(v.width===1440){
        await page.screenshot({path:out+'/home-reduced-motion.png',animations:'disabled',timeout:60000});
        await page.evaluate(()=>document.querySelector('canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
        entry.contextLost=await details(page);
        await page.screenshot({path:out+'/home-context-loss.png',animations:'disabled',timeout:60000});
        await page.evaluate(()=>document.querySelector('canvas').dispatchEvent(new Event('webglcontextrestored')));
        await waitSettled(page);entry.contextRestored=await details(page);
      }
      save();await context.close();
    }
    report.completed=true;save();
  }finally{await fixture.close();}
})().catch(error=>{report.error=error.stack;save();console.error(error);process.exit(1);});
