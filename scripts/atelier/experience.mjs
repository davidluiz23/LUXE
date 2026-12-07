import {gsap} from 'gsap';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let world;
const route=(location.pathname.split('/').pop()||'index.html').toLowerCase();
document.querySelectorAll('.atelier-nav a').forEach(link=>{if(link.getAttribute('href')===route)link.setAttribute('aria-current','page');});

// Commerce remains a DOM task. Decorative motion never delays these controls.
async function hydrateCollection(){
  if(window.productsReady) await window.productsReady;
  const grid=document.getElementById('atelierCollection');
  if(grid&&window.LuxeCatalogUI)window.LuxeCatalogUI.renderCollection(grid);
  for(const link of document.querySelectorAll('[data-world-product]')){
    const product=(window.getProducts?.()||[]).find(item=>window.LuxeCollection?.keyForProduct(item)===link.dataset.worldProduct);
    if(product?.id)link.href=`product.html?id=${Number(product.id)}`;
  }
}
hydrateCollection();

const container=document.querySelector('[data-atelier-world]');
async function initWorld(){
  if(!container)return;
  const status=document.createElement('div');
  status.className='atelier-loading';status.setAttribute('aria-hidden','true');
  status.innerHTML='<img src="assets/brand/alkebulan-mark.svg" alt="" width="22" height="22"><span>Opening the story</span>';
  document.body.append(status);
  const clearStatus=()=>status.remove();
  const timeout=setTimeout(clearStatus,1800);
  try{
    const {mountWorld}=await import('./scene.mjs');
    world=await mountWorld({container,chapters:document.querySelectorAll('[data-world-chapter]'),reducedMotion:reduced.matches});
    window.AlkebulanAtelier={get state(){return world?.state;},world};
  }catch(error){container.dataset.renderer='fallback';console.warn('ALKEBULAN story is using its still images.',error.message);}
  finally{clearTimeout(timeout);clearStatus();}
  const syncMotion=()=>{world?.setReducedMotion?.(reduced.matches);world?.[window.AlkebulanAppearance?.paused?'pause':'resume']();};
  syncMotion();addEventListener('atelier:motionchange',syncMotion);
  const chapters=[...document.querySelectorAll('[data-world-chapter]')];
  const links=[...document.querySelectorAll('.atelier-story-controls nav a')];
  let scheduled=false;
  const updateChapter=()=>{scheduled=false;let index=0;chapters.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight*.5)index=i;});links.forEach((link,i)=>{link.classList.toggle('is-active',i===index);if(i===index)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');});};
  addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateChapter);}},{passive:true});updateChapter();
  addEventListener('pagehide',()=>world?.dispose(),{once:true});
}
initWorld();

async function initAmbient(){
  const pages=['shop.html','men.html','women.html','product.html','about.html','contact.html','faq.html','shipping.html','returns.html','privacy.html','terms.html','videos.html','404.html'];
  if(!pages.includes(route))return;
  const backdrop=document.createElement('div');
  backdrop.className='atelier-ambient';backdrop.setAttribute('aria-hidden','true');
  backdrop.innerHTML='<img src="assets/brand/alkebulan-mark.svg" alt="" width="280" height="280"><img class="atelier-ambient-linework" src="assets/brand/heritage-lines.svg" alt="" width="320" height="320">';
  document.body.prepend(backdrop);
  // A still source mark is sufficient when motion is reduced; avoid a GPU context.
  if(reduced.matches){backdrop.dataset.renderer='still';return;}
  try{
    const {mountAmbient}=await import('./ambient.mjs');
    const ambient=await mountAmbient({container:backdrop,reducedMotion:reduced.matches});
    window.AlkebulanAmbient=ambient;
    const sync=()=>{ambient.setReducedMotion(reduced.matches);ambient[window.AlkebulanAppearance?.paused?'pause':'resume']();};
    sync();addEventListener('atelier:motionchange',sync);
    addEventListener('pagehide',()=>{ambient.dispose();removeEventListener('atelier:motionchange',sync);},{once:true});
  }catch(error){backdrop.dataset.renderer='fallback';}
}
initAmbient();

// One short entrance on an already usable page; no hidden-until-scroll content.
if(!reduced.matches){
  const copy=document.querySelector('.atelier-intro .atelier-chapter-copy');
  if(copy)gsap.fromTo(copy,{y:18},{y:0,duration:1.05,ease:'power3.out',clearProps:'transform'});
}

