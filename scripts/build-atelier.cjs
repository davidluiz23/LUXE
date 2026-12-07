// Reproducible presentation build. Existing commerce and secondary-page content
// are inputs; the old Lively/African Modern generators are deliberately not run.
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const esbuild=require('esbuild');
const root=path.resolve(__dirname,'..'),frontend=path.join(root,'Frontend');
const source=name=>fs.readFileSync(path.join(__dirname,'atelier',name),'utf8');
const icons=html=>html.replace(/@@([a-z0-9-]+)@@/g,(_,name)=>fs.readFileSync(path.join(frontend,'assets/icons',name+'.svg'),'utf8').replace('<svg ','<svg class="nav-svg-icon" aria-hidden="true" focusable="false" '));
const designs=JSON.parse(fs.readFileSync(path.join(frontend,'data/collection-designs.json'),'utf8'));
fs.writeFileSync(path.join(frontend,'js/collection-designs.js'),'// Generated from data/collection-designs.json; live price and stock come from the catalog.\nwindow.AlkebulanDesigns = Object.freeze('+JSON.stringify(designs)+');\n');
const cards=designs.map(p=>`<article class="modern-piece modern-shop-piece modern-preview-piece" data-piece-card="${p.key}" data-custom-photo="false"><div class="modern-piece-media"><a class="modern-piece-image" href="product.html?piece=${p.key}" aria-label="View ${p.name}"><img src="${p.image}" alt="The original ${p.name} graphic tee" width="1280" height="854" loading="lazy"><span class="modern-piece-arrow" aria-hidden="true">@@arrow-right-up-linear@@</span></a></div><div class="modern-piece-meta"><div><h3><a href="product.html?piece=${p.key}">${p.name}</a></h3><p>Graphic tee</p></div><div class="modern-piece-price"></div></div><div class="modern-piece-bottom"><a class="modern-piece-action" href="product.html?piece=${p.key}">View piece @@arrow-right-up-linear@@</a></div></article>`).join('\n');
const header=icons(source('header.html')),footer=icons(source('footer.html'));
const home=icons(source('home.html').replace('@@collection-cards@@',cards));
const outdir=path.join(frontend,'js/atelier');
fs.mkdirSync(outdir,{recursive:true});
esbuild.buildSync({entryPoints:{experience:path.join(__dirname,'atelier/experience.mjs')},outdir,bundle:true,minify:true,format:'esm',splitting:true,target:['es2020'],legalComments:'eof'});
for(const name of fs.readdirSync(frontend).filter(n=>n.endsWith('.html'))){
  const file=path.join(frontend,name);let html=fs.readFileSync(file,'utf8');
  const admin=name==='admin.html';
  html=html.replace(/<body([^>]*)>/,(_,attrs)=>{
    const current=attrs.match(/class="([^"]*)"/)?.[1]||'';
    const classes=current.split(/\s+/).filter(c=>c&&!['african-modern-site','lively-site','atelier-site'].includes(c));
    if(!classes.some(c=>c.startsWith('page-')))classes.push('page-'+name.replace('.html',''));
    return '<body'+attrs.replace(/\sclass="[^"]*"/,'')+' class="atelier-site '+classes.join(' ')+'">';
  });
  html=html.replace(/<div class="lively-stage lively-ambient-stage"[^>]*><\/div>\s*/g,'');
  html=html.replace(/<script id="lively-bootstrap">[\s\S]*?<\/script>\s*/g,'');
  html=html.replace(/<link\b[^>]*href=["'](?:css\/(?:world|culture|living-canvas|luxury|storefront|african-modern(?:-home|-catalog)?|lively|atelier(?:-pages)?)|js\/(?:world|culture|living-canvas|african-modern)\/experience)\.css[^"']*["'][^>]*>\s*/g,'');
  html=html.replace(/<script\b[^>]*src=["']js\/(?:luxury-ui|animation|heritage-scene|(?:lively|atelier|world|culture|living-canvas|african-modern)\/experience)\.js[^"']*["'][^>]*>\s*<\/script>\s*/g,'');
  if(!admin){
    html=html.replace(/<a class="skip-to-content"[^>]*>[\s\S]*?<\/a>\s*/g,'');
    html=html.replace(/<header\b[\s\S]*?<\/header>(?:\s*<noscript>[\s\S]*?<\/noscript>)?/,header);
    html=html.replace(/<footer\b[\s\S]*?<\/footer>/,footer);
    if(!html.includes('class="skip-link"'))html=html.replace(/(<body[^>]*>)/,'$1\n<a class="skip-link" href="#mainContent">Skip to content</a>');
  }
  if(name==='index.html'){
    html=html.replace(/<main\b[\s\S]*?<\/main>/,home);
    html=html.replace(/<div class="lively-loader"[\s\S]*?(?=<footer\b)/,'');
  }
  if(['shop.html','men.html','women.html'].includes(name)){
    html=html.replace(/<div class="poster-catalog-art"[\s\S]*?<\/div>/,'');
    html=html.replace(/<!-- collection-designs:start -->[\s\S]*?<!-- collection-designs:end -->/g,'<!-- collection-designs:start -->'+icons(cards)+'<!-- collection-designs:end -->');
  }
  html=html.replace(/<link\b[^>]*href="css\/atelier-theme\.css[^\"]*"[^>]*>\s*/g,'');
  html=html.replace(/<link\b[^>]*href="css\/atelier-world\.css[^\"]*"[^>]*>\s*/g,'');
  html=html.replace(/<script\b[^>]*src="js\/atelier-theme\.js[^\"]*"[^>]*><\/script>\s*/g,'');
  html=html.replace(/<head>/,'<head>\n<script src="js/atelier-theme.js"></script>');
  html=html.replace('</head>','<link rel="stylesheet" href="css/atelier.css" />\n<link rel="stylesheet" href="css/atelier-pages.css" />\n<link rel="stylesheet" href="css/atelier-world.css" />\n<link rel="stylesheet" href="css/atelier-theme.css" />\n'+(admin?'':'<script type="module" src="js/atelier/experience.js"></script>\n')+'</head>');
  html=html.replace(/(?:\n[ \t]*){4,}/g,'\n\n');
  fs.writeFileSync(file,html);
}
require('./atelier/seo.cjs').applySeo(frontend);
const hashes=new Map();
for(const name of fs.readdirSync(frontend).filter(n=>n.endsWith('.html'))){
  const file=path.join(frontend,name);let html=fs.readFileSync(file,'utf8');
  html=html.replace(/(\b(?:src|href)=["'])((?:css|js)\/[^"'?]+\.(?:css|js))(?:\?[^"']*)?(["'])/g,(_,a,asset,q)=>{
    if(!hashes.has(asset))hashes.set(asset,createHash('sha256').update(fs.readFileSync(path.join(frontend,asset))).digest('hex').slice(0,12));
    return a+asset+'?v='+hashes.get(asset)+q;
  });fs.writeFileSync(file,html);
}
console.log('ALKEBULAN living gallery built: shared shell, scroll world, commerce, service pages and SEO.');
