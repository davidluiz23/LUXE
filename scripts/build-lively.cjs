// The previous presentation remains reproducible. This branch adds the Lively
// composition after its shared commerce shell has been assembled.
require('./build-african-modern.cjs');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
const frontend=path.join(root,'Frontend');
const read=name=>fs.readFileSync(path.join(__dirname,'lively',name),'utf8');
const icons=html=>html.replace(/@@([a-z0-9-]+)@@/g,(_,name)=>{
 const target=path.join(frontend,'assets/icons',name+'.svg');
 return fs.readFileSync(target,'utf8').replace('<svg ','<svg class="nav-svg-icon" aria-hidden="true" focusable="false" ');
});
const outdir=path.join(frontend,'js/lively');
const bundle=esbuild.buildSync({entryPoints:{experience:path.join(__dirname,'lively/experience.mjs')},outdir,bundle:true,minify:true,format:'esm',splitting:true,target:['es2020'],legalComments:'eof',metafile:true});
const written=new Set(Object.keys(bundle.metafile.outputs).map(file=>path.resolve(root,file)));
for(const name of fs.readdirSync(outdir).filter(name=>/^scene-[\w-]+\.js$/.test(name))){
 const target=path.resolve(outdir,name);
 if(target.startsWith(outdir+path.sep)&&!written.has(target))fs.unlinkSync(target);
}
fs.mkdirSync(path.join(outdir,'LICENSES'),{recursive:true});
for(const pkg of ['three','gsap']){
 const license=['LICENSE','LICENSE.txt','LICENSE.md'].map(n=>path.join(root,'node_modules',pkg,n)).find(f=>fs.existsSync(f));
 if(license)fs.copyFileSync(license,path.join(outdir,'LICENSES',pkg+'.txt'));
}
const header=icons(read('header.html'));
const bootstrap=`<script id="lively-bootstrap">(()=>{try{if(location.protocol==='file:'){console.warn('ALKEBULAN: Running via file:/// protocol. WebGL 3D scenes and ES Modules require an HTTP origin. Launch with "npm start" or VS Code "Go Live" (http://127.0.0.1:5500).');return;}if(new URLSearchParams(location.search).has('intro')){document.documentElement.classList.add('lively-boot');window.livelyBootTimer=setTimeout(()=>{document.documentElement.classList.remove('lively-boot');document.querySelectorAll('[data-lively-inert]').forEach(el=>{el.inert=false;delete el.dataset.livelyInert;});},5000);}}catch{}})();</script>`;
const ambientStage=`<div class="lively-stage lively-ambient-stage" data-lively-stage data-no-product aria-hidden="true"></div>`;

for(const name of fs.readdirSync(frontend).filter(n=>n.endsWith('.html')&&n!=='admin.html'&&n!=='404.html')){
 const file=path.join(frontend,name);let html=fs.readFileSync(file,'utf8');
 html=html.replace(/<header\b[\s\S]*?<\/header>(?:\s*<noscript>[\s\S]*?<\/noscript>)?/,header);
 html=html.replace('african-modern-site page-','african-modern-site lively-site page-');
 html=html.replace(/<link[^>]+href="css\/lively\.css[^" ]*"[^>]*>\s*/g,'')
   .replace(/<link[^>]+href="(?:css\/african-modern-home|js\/african-modern\/experience)\.css[^" ]*"[^>]*>\s*/g,'')
   .replace(/<link\b[^>]*href=["'](?:css\/(?:home|world|art-direction|atelier|editorial-commerce|house-photography|streetwear|culture|living-canvas|luxury|storefront)\.css)[^"']*["'][^>]*>\s*/g,'')
   .replace(/<link\b[^>]*id=["']alkebulanLuxuryStyles["'][^>]*>\s*/g,'')
   .replace(/<script\b[^>]*id=["']alkebulanLuxuryUi["'][^>]*>\s*<\/script>\s*/g,'')
   .replace(/<script\b[^>]*src=["']js\/luxury-ui\.js[^"']*["'][^>]*>\s*<\/script>\s*/g,'')
   .replace(/<script[^>]+src="js\/(?:lively|african-modern)\/experience\.js[^" ]*"[^>]*><\/script>\s*/g,'')
   .replace(/<script id="lively-bootstrap">[\s\S]*?<\/script>\s*/g,'')
   .replace(/<div class="lively-stage\b[^"]*"[^>]*>[\s\S]*?<\/div>\s*/g,'');
 if(!['shop.html','men.html','women.html','index.html'].includes(name)){
  html=html.replace(/<link[^>]+href="css\/african-modern-catalog\.css[^" ]*"[^>]*>\s*/g,'');
 }
 html=html.replace(/<div class="lively-loader"[\s\S]*?(?=<footer\b)/,'');
 // The new homepage replaces these layouts; Heritage still depends on them.
 const storyStyles=name==='about.html'?'<link rel="stylesheet" href="css/african-modern-home.css" />\n':'';
 html=html.replace('</head>',storyStyles+'<link rel="stylesheet" href="css/lively.css" />\n<script type="module" src="js/lively/experience.js"></script>\n</head>');
 if(name==='index.html'){
  html=html.replace(/<main id="mainContent"[^>]*>[\s\S]*?<\/main>/,icons(read('home.html')));
  html=html.replace('<link rel="stylesheet" href="css/lively.css" />', '<link rel="stylesheet" href="css/lively.css" />\n'+bootstrap);
  html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>ALKEBULAN | Move to your own rhythm.</title>');
 } else {
  html=html.replace(/(<body\b[^>]*>)/,'$1\n    '+ambientStage);
 }
 fs.writeFileSync(file,html);
}
let notFound=fs.readFileSync(path.join(frontend,'index.html'),'utf8');
notFound=notFound.replace(/<main id="mainContent"[^>]*>[\s\S]*?<\/main>/,icons(read('not-found.html')))
 .replace(/<div class="lively-loader"[\s\S]*?(?=<footer\b)/,'')
 .replace(/<script id="lively-bootstrap">[\s\S]*?<\/script>\s*/g,'')
 .replace(/<link[^>]+href="css\/african-modern-catalog\.css[^" ]*"[^>]*>\s*/g,'')
 .replace('lively-site page-index','lively-site page-404')
 .replace(/<title>[\s\S]*?<\/title>/,'<title>Page not found | ALKEBULAN</title>')
 .replace(/<link[^>]+rel="canonical"[^>]*>/g,'')
 .replace('<head>','<head>\n<base href="/" />\n<meta name="robots" content="noindex" />');
fs.writeFileSync(path.join(frontend,'404.html'),notFound);
const versions=new Map();
for(const name of fs.readdirSync(frontend).filter(n=>n.endsWith('.html'))){
 const file=path.join(frontend,name);const html=fs.readFileSync(file,'utf8');
 fs.writeFileSync(file,html.replace(/(\b(?:src|href)=["'])((?:css|js)\/[^"'?]+\.(?:css|js))(?:\?[^"']*)?(["'])/g,(_,a,asset,q)=>{
  if(!versions.has(asset))versions.set(asset,createHash('sha256').update(fs.readFileSync(path.join(frontend,asset))).digest('hex').slice(0,12));
  return a+asset+'?v='+versions.get(asset)+q;
 }));
}
console.log('Lively ALKEBULAN: living textile stage, glass storefront and 404 assembled.');
