import {gsap} from 'gsap';
import {createScene} from './scene.mjs';

const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const finePointer=matchMedia('(pointer:fine)');
const pieces={
  'dun-dun':{name:'Dùn Dùn',title:'The Dùn Dùn tee.',tagline:'Move to your own rhythm.'},
  ijele:{name:'Ijele',title:'The Ijele tee.',tagline:'Presence, in every detail.'},
  durbar:{name:'Durbar',title:'The Durbar tee.',tagline:'Made to take up space.'}
};
// Derive a mask from pixels connected to the photograph's background. The
// product image itself is never repainted, regenerated, or modified on disk.
const alphaMasks=new Map();
function productMask(key) {
  if(alphaMasks.has(key))return alphaMasks.get(key);
  const result=(async()=>{
    const image=new Image();image.src=`assets/products/${key}.jpg`;await image.decode();
    const w=768,h=Math.round(w*image.naturalHeight/image.naturalWidth);
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,w,h);
    const rgba=ctx.getImageData(0,0,w,h),pixels=rgba.data;
    const background=[pixels[0],pixels[1],pixels[2]],outside=new Uint8Array(w*h),queue=new Int32Array(w*h);
    let tail=0,head=0;
    const visit=i=>{if(i<0||i>=outside.length||outside[i])return;outside[i]=1;const p=i*4;const d=Math.hypot(pixels[p]-background[0],pixels[p+1]-background[1],pixels[p+2]-background[2]);if(d<72){outside[i]=2;queue[tail++]=i;}};
    for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
    while(head<tail){const i=queue[head++],x=i%w;visit(i-w);visit(i+w);if(x)visit(i-1);if(x<w-1)visit(i+1);}
    for(let i=0;i<outside.length;i++){pixels[i*4]=pixels[i*4+1]=pixels[i*4+2]=255;pixels[i*4+3]=outside[i]===2?0:255;}
    ctx.putImageData(rgba,0,0);return canvas.toDataURL('image/png');
  })();alphaMasks.set(key,result);return result;
}
function applyProductMasks(grid) {
  for(const card of grid.querySelectorAll('[data-piece-card]')){
    const img=card.querySelector('.modern-piece-image img');
    if(!img)continue;
    img.style.clipPath='none';
    img.style.maskImage='none';
    img.style.webkitMaskImage='none';
    img.style.objectFit='contain';
    img.style.objectPosition='center';
  }
}
let cleanup=()=>{};

async function start() {
  cleanup();
  const host=document.querySelector('[data-lively-stage]');if(!host)return;
  const events=new AbortController(),{signal}=events;
  const loader=document.querySelector('.lively-loader'),number=document.querySelector('[data-load-number]');
  const buttons=[...document.querySelectorAll('[data-lively-piece]')];
  const motion=document.querySelector('[data-motion-toggle]'),motionLabel=document.querySelector('[data-motion-label]');
  const status=document.querySelector('[data-lively-status]');
  let scene,live=true,visible=true,paused=false,selected='dun-dun',request=0,completed=0,opening=false,opener=null;
  let introTimeline,selectionTween,ready=false;
  const progress={value:0};
  function setProgress(value) {
    progress.value=value;if(number)number.textContent=String(Math.round(value));
  }
  function taskDone(){completed++;setProgress(Math.min(100,completed/4*100));}
  function releaseContent(){document.querySelectorAll('[data-lively-inert]').forEach(el=>{el.inert=false;delete el.dataset.livelyInert;});}
  function enter({animate=true}={}) {
    if(!opening&&!document.documentElement.classList.contains('lively-boot'))return;
    clearTimeout(window.livelyBootTimer);introTimeline?.kill();opening=false;
    setProgress(100);releaseContent();
    try{sessionStorage.setItem('lively-entered','1');}catch{}
    const finish=()=>{
      document.documentElement.classList.remove('lively-boot');
      if(loader)gsap.set(loader,{clearProps:'opacity,transform'});
      if(opener?.isConnected){opener.focus({preventScroll:true});opener=null;}
      else if(loader?.contains(document.activeElement))document.querySelector('[data-lively-product-link]')?.focus({preventScroll:true});
    };
    if(animate&&!reduced.matches&&loader){
      document.querySelectorAll('.lively-navbar,.lively-hero-copy,.lively-edition,.lively-stage-bottom').forEach(el=>el.style.visibility='visible');
      introTimeline=gsap.timeline({onComplete:finish}).to(loader,{opacity:0,y:-18,duration:.65,ease:'power3.out'}).call(()=>scene?.setIntro(false),[],.25).from('.lively-hero-copy',{y:16,opacity:.2,duration:.7,ease:'power3.out'},.3);
    }else {scene?.setIntro(false);finish();}
    updateMotion();
  }
  function openIntro(replay=false) {
    if(!loader||reduced.matches)return;
    opening=true;scene?.setIntro(true);document.documentElement.classList.add('lively-boot');
    document.querySelectorAll('.lively-navbar,.lively-hero-copy,.lively-edition,.lively-stage-bottom').forEach(el=>el.style.removeProperty('visibility'));
    for(const el of document.querySelectorAll('main,header,footer')){el.inert=true;el.dataset.livelyInert='';}
    if(replay){
      opener=document.querySelector('[data-replay-intro]');window.scrollTo({top:0,behavior:'instant'});
      loader.querySelector('[data-load-label]').textContent='Entering the collection.';
      loader.querySelector('[data-enter-store]').focus({preventScroll:true});
      setProgress(0);
      introTimeline=gsap.timeline({onComplete:()=>enter()}).to(progress,{value:100,duration:1.6,ease:'power1.inOut',onUpdate:()=>setProgress(progress.value)});
    }
  }
  function updateMotion() {
    const mayMove=live&&!paused&&!reduced.matches&&!document.hidden&&visible&&host.dataset.renderer!=='fallback';
    scene?.setRunning(mayMove);
    if(motion){motion.setAttribute('aria-pressed',String(paused||reduced.matches));motion.disabled=reduced.matches;motion.setAttribute('aria-label',reduced.matches?'Motion reduced by your device preference':paused?'Play scene motion':'Pause scene motion');}
    if(motionLabel)motionLabel.textContent=reduced.matches?'Motion reduced':paused?'Play motion':'Pause motion';
  }
  function catalogLinks() {
    const link=document.querySelector('[data-lively-product-link]');if(!link)return;
    const matches=(window.getProducts?.()||[]).filter(p=>window.LuxeCollection?.keyForProduct(p)===selected);
    link.href=matches.length===1?'product.html?id='+encodeURIComponent(matches[0].id):'product.html?piece='+selected;
    link.setAttribute('aria-label','Explore the '+pieces[selected].name+' tee');
  }
  async function select(key) {
    if(!pieces[key]||key===selected)return;
    const current=++request;host.setAttribute('aria-busy','true');
    try{
      if(scene){if(!await scene.select(key)||current!==request||!live)return;}
      else {const image=new Image();image.src=`assets/products/${key}.jpg`;await image.decode();if(current!==request||!live)return;}
      selected=key;
      const fallback=host.querySelector('.lively-static-product img');if(fallback)fallback.src=`assets/products/${key}.jpg`;
      const titleEl=document.getElementById('livelyTitle');if(titleEl)titleEl.textContent=pieces[key].title;
      const taglineEl=document.getElementById('livelyTagline');if(taglineEl)taglineEl.textContent=pieces[key].tagline;
      buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.livelyPiece===key)));
      if(status)status.textContent=pieces[key].name+' selected.';
      catalogLinks();
      if(!reduced.matches){selectionTween?.kill();selectionTween=gsap.fromTo('.lively-hero-copy h1',{opacity:.35,y:8},{opacity:1,y:0,duration:.3,ease:'power3.out',clearProps:'opacity,transform'});}
    }catch{if(current===request&&status)status.textContent='This piece could not load. Please try again.';}
    finally{if(current===request)host.removeAttribute('aria-busy');}
  }
  buttons.forEach(button=>button.addEventListener('click',()=>select(button.dataset.livelyPiece),{signal}));
  document.querySelector('.lively-piece-picker')?.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    const i=buttons.indexOf(document.activeElement);if(i<0)return;
    event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
    buttons[next].focus();select(buttons[next].dataset.livelyPiece);
  },{signal});
  motion?.addEventListener('click',()=>{paused=!paused;updateMotion();},{signal});
  document.querySelector('[data-enter-store]')?.addEventListener('click',()=>enter({animate:false}),{signal});
  document.querySelector('[data-replay-intro]')?.addEventListener('click',()=>openIntro(true),{signal});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&opening)enter({animate:false});},{signal});
  document.addEventListener('visibilitychange',()=>{updateMotion();if(document.hidden&&opening)enter({animate:false});},{signal});
  reduced.addEventListener('change',()=>{if(reduced.matches)enter({animate:false});updateMotion();scene?.setPointer(0,0);scene?.draw();},{signal});
  window.addEventListener('lively:context-restored',updateMotion,{signal});
  const onPointerMove=event=>{
    if(!finePointer.matches||reduced.matches||paused)return;
    const x=(event.clientX/window.innerWidth)-.5;
    const y=(event.clientY/window.innerHeight)-.5;
    scene?.setPointer(x,y);
  };
  window.addEventListener('pointermove',onPointerMove,{signal,passive:true});
  window.addEventListener('pointerleave',()=>scene?.setPointer(0,0),{signal});
  const isAmbient=host.classList.contains('lively-ambient-stage')||host.hasAttribute('data-no-product');
  const observer=new IntersectionObserver(entries=>{visible=isAmbient?!document.hidden:entries[0].isIntersecting;updateMotion();},{threshold:.02});observer.observe(host);
  function hydratePrices() {
    const catalog = window.getProducts?.() || [];
    for (const priceEl of document.querySelectorAll('[data-piece-price]')) {
      const key = priceEl.getAttribute('data-piece-price');
      const product = catalog.find(p => window.LuxeCollection?.keyForProduct(p) === key);
      if (product) {
        const money = window.LuxeMoney?.forProduct?.(product);
        if (money?.ngn) {
          const isPickerBadge = priceEl.classList.contains('piece-badge');
          priceEl.textContent = isPickerBadge ? money.ngn : (money.usd ? `${money.ngn} / ${money.usd}` : money.ngn);
        }
      }
    }
  }
  function hydrateCatalog(){
    const grid=document.querySelector('.lively-products');
    if(grid){window.LuxeCatalogUI?.renderCollection(grid);applyProductMasks(grid);}
    hydratePrices();
    catalogLinks();
  }
  Promise.resolve(window.productsReady).then(()=>{if(live)hydrateCatalog();}).catch(()=>{});
  window.addEventListener('luxe:catalog-status',()=>{if(live)hydrateCatalog();},{signal});
  catalogLinks();
  if(document.documentElement.classList.contains('lively-boot'))openIntro();
  if(reduced.matches)enter({animate:false});
  updateMotion();
  cleanup=()=>{live=false;request++;events.abort();observer.disconnect();introTimeline?.kill();selectionTween?.kill();scene?.dispose();clearTimeout(window.livelyBootTimer);releaseContent();document.documentElement.classList.remove('lively-boot');};
  try{
    taskDone();
    if(!live)return;
    const built=await createScene(host,{onProgress:taskDone,noProduct:host.hasAttribute('data-no-product'),initialIntro:opening});
    if(!live){built.dispose();return;}
    scene=built;
    if(selected!=='dun-dun')await scene.select(selected);
    scene.setIntro(opening);
    ready=true;
    updateMotion();
    enter({animate:opening});
  }catch(error){
    host.dataset.renderer='fallback';host.querySelector('canvas')?.remove();
    // The original image and all shopping/navigation actions remain usable.
    enter({animate:false});
    console.warn('ALKEBULAN uses the still composition on this device.',error.message);
  }
  let lastReduced=reduced.matches;
  window.AlkebulanLively={get state(){
    if(reduced.matches!==lastReduced){lastReduced=reduced.matches;updateMotion();}
    return {ready,selected,paused,reduced:reduced.matches,renderer:host.dataset.renderer};
  }};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('pagehide',()=>cleanup());
window.addEventListener('pageshow',event=>{if(event.persisted)start();});
