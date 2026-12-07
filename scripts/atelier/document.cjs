// Records the implemented Atelier system after final visual review.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const colors={paper:'#faf9f5',ink:'#22231e',muted:'#54564d',line:'#d5d3c9',surface:'#e8e6dc',white:'#faf9f5',bronze:'#8a6946'};
const darkColors={paper:'#141413',ink:'#faf9f5',muted:'#c1c2b7',line:'#41443b',surface:'#252a23',white:'#faf9f5',bronze:'#d2ae77'};
const design=`---
name: ALKEBULAN Atelier
description: A living gallery for the original ALKEBULAN graphic tees
colors:
${Object.entries(colors).map(([k,v])=>`  ${k}: "${v}"`).join('\n')}
darkColors:
${Object.entries(darkColors).map(([k,v])=>`  ${k}: "${v}"`).join('\n')}
typography:
  display:
    fontFamily: "Alkebulan Atelier, Instrument Serif, Georgia, serif"
    fontSize: "clamp(36px, 3.4vw, 48px)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Manrope, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  control: "2px"
spacing:
  small: "12px"
  medium: "24px"
  large: "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "15px 23px"
  button-secondary:
    textColor: "{colors.ink}"
    padding: "10px 0"
---

# Design System: ALKEBULAN Atelier

## Overview

**Creative North Star: "A living gallery"**

Real printed garments, the exact brand mark and concentric brass forms inhabit a living gallery with two complete lighting treatments. The owner's November 5 correction gives the full-page 3D journey priority over large typography: no oversized brand lettering or terracotta imagery. Both Light and Dark remain available for direct comparison. Navigation and commerce controls remain immediately usable.

## Colors

Light uses warm white, ink typography and fine dividers. Dark uses a near-black night surface, ivory text and illuminated bronze symbols. The requested Anthropic brand-guidelines skill informs the exact #141413 / #faf9f5 neutral pair and #e8e6dc surface, plus restrained clay, blue and olive chart accents. ALKEBULAN's custom lettering, existing artwork and cultural identity take priority over adopting another brand's Poppins/Lora typography. Both palettes meet the same contrast and usability requirements. A compact header switch persists the choice; comparison URLs accept theme=light or theme=dark.

## Typography

Alkebulan Atelier Display 1.100 is a licensed derivative of the owner's supplied font. A, L, K, E, B, U and N have newly drawn outlines: a low triangular A counter, split K junction, chamfered terminals and open bowls. The rest of the 220-glyph family has optical width, crossbar and spacing adjustments; accents remain available. Use it for the wordmark, homepage chapters, collection and product headings. Instrument Serif handles editorial/service headings. Manrope handles body copy and controls. All fonts are local, with swap loading and readable fallbacks. The original Desktop font remains intact.

## Layout

Shared edge spacing is clamp(22px, 4.5vw, 80px); content max width is 1440px. The flush sticky header is 68px desktop and 60px phone. Navigation changes at 1120px. Homepage copy stacks above the scene at 900px and below. Cards use their original 3:2 photograph proportions, three desktop columns and two phone columns. Products use an image/detail split that becomes one column at 900px. Account and checkout footers contain only useful links and legal navigation. Admin uses a practical sidebar, horizontally scrollable phone tabs, and mobile product rows with visible stock, price and actions.

## Elevation & Depth

Depth belongs to one continuous real-time gallery: exact mark extrusion, concentric torus geometry, satin materials, four architectural display islands, licensed Poly Haven lamps and studio lighting, reversible camera movement and original garment planes with image-derived transparency. Its six chapters continue behind the collection and footer. A fixed, full-viewport field of the actual mark and heritage-lines artwork stays present on every page. Its layered perspective drifts continuously; editorial/shop pages also have 3D symbol relief. Interface panels use a single border or tonal surface. Admin lowers decoration contrast for data reading. No cultural meanings are invented for the supplied decorative paths. Initial reduced motion uses still symbols without an ambient GPU context.

## Shapes

Open layouts, straight rules and 2px control corners. Circular save controls are small utilities. Never approximate a garment silhouette with a polygon clip.

## Components

- Header: three principal links, appearance switch, search, account and bag; keyboard-operable mobile menu. Callback pages have a compact standalone appearance control.
- Footer: small contact invitation, useful shop/service links, legal links and global pause; no oversized wordmark or repeated slogan.
- Cards: original image, name, live price, save and a clear purchase/options action. Preview pieces remain browsable without fabricated prices or stock.
- Product: explicit size choice, original image zoom, live availability, details and service links.
- Loader: the exact brand mark breathes gently; no spinning ring or blocking intro.
- Story: native reversible scroll, continuous slow sculpture movement at a maximum 30fps desktop / 24fps phone; bounded pixel ratio; rendering stops while paused, hidden, offscreen or reduced to a still. One persisted pause control governs the full background and world together. No scroll hijacking.
- Forms and policies: flat, legible and task-focused. Existing business and policy facts remain authoritative.
- Admin: Manrope headings and metrics, 44px controls, explicit save/failure feedback, draft-preserving reload confirmation. The saved image library describes its legacy scope; product editing and order management remain current operations.
- Announcements: one dismissible ink strip using the same typography, supplied copy and a 44px close control.

## Do's and Don'ts

- Preserve supplied photography and culturally specific research; never invent garment specifications, reviews, sales counts or guarantees.
- Preserve accessible labels, visible focus, keyboard operation and reduced-motion behavior.
- Keep shop/account/checkout functional independently of decorative graphics.
- Do not restore chunky glass navigation, spinning loaders, unnecessary badges or unverified brand claims.
- Keep brand lettering modest: 20px desktop / 18px phone in the header; homepage display copy tops out at 48px / 36px. Do not restore terracotta imagery.
- Do not treat fixture prices, local captures or this document as proof of live catalog/deployment state.
`;
function ramp(hex){const rgb=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);const [r,g,b]=rgb;const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);const a=1.9779984951*l-2.428592205*m+.4505937099*s,bb=.0259040371*l+.7827717662*m-.808675766*s;const c=Math.hypot(a,bb),h=(Math.atan2(bb,a)*180/Math.PI+360)%360;return Array.from({length:8},(_,i)=>`oklch(${(15+i*80/7).toFixed(2)}% ${c.toFixed(4)} ${h.toFixed(2)})`);}
const snippets=[
 {name:'Primary action',kind:'button',refersTo:'button-primary',html:'<button class="ds-button">Explore the collection</button>',css:'.ds-button{font:500 13px Manrope,sans-serif;background:var(--at-ink);color:var(--at-paper);border:1px solid var(--at-ink);border-radius:2px;padding:15px 23px;min-height:48px;cursor:pointer}.ds-button:hover{background:#444438}.ds-button:focus-visible{outline:2px solid var(--at-bronze);outline-offset:5px}.ds-button:active{transform:translateY(1px)}'},
 {name:'Editorial link',kind:'button',refersTo:'button-secondary',html:'<a class="ds-link" href="#">Discover Ijele</a>',css:'.ds-link{display:inline-flex;align-items:center;min-height:48px;padding:10px 0;border-bottom:1px solid;color:var(--at-ink);font:500 13px Manrope,sans-serif;text-decoration:none}.ds-link:hover{text-decoration:underline;text-underline-offset:5px}.ds-link:focus-visible{outline:2px solid var(--at-bronze);outline-offset:5px}'},
 {name:'Form field',kind:'input',html:'<label class="ds-label">Email address<input class="ds-input" type="email" autocomplete="email"></label>',css:'.ds-label{display:grid;gap:10px;font:500 13px Manrope,sans-serif;color:var(--at-ink)}.ds-input{padding:12px;border:1px solid var(--at-line);background:var(--at-field,var(--at-paper));min-height:44px;color:var(--at-ink);font:400 16px Manrope,sans-serif}.ds-input:hover{border-color:var(--at-muted)}.ds-input:focus-visible{outline:2px solid var(--at-bronze);outline-offset:3px}'},
 {name:'Primary navigation',kind:'nav',html:'<nav class="ds-nav"><a href="#" aria-current="page">Collection</a><a href="#">Our story</a><a href="#">Contact</a></nav>',css:'.ds-nav{display:flex;gap:28px;font:500 12px Manrope,sans-serif}.ds-nav a{padding:16px 0;color:var(--at-ink);text-decoration:none}.ds-nav a[aria-current],.ds-nav a:hover{text-decoration:underline;text-underline-offset:6px}.ds-nav a:focus-visible{outline:2px solid var(--at-bronze);outline-offset:5px}'},
 {name:'Product information',kind:'card',html:'<article class="ds-piece"><h3>Ijele</h3><p>Graphic tee</p><a href="#">View piece</a></article>',css:'.ds-piece{color:var(--at-ink);background:transparent}.ds-piece h3{font:400 29px/1.1 "Alkebulan Atelier",serif;margin:0 0 7px}.ds-piece p{font:400 11px Manrope,sans-serif;color:var(--at-muted)}.ds-piece a{display:block;border-top:1px solid var(--at-line);padding:12px 0;min-height:20px;font:500 12px Manrope,sans-serif;color:inherit;text-decoration:none}.ds-piece a:hover{text-decoration:underline}.ds-piece a:focus-visible{outline:2px solid var(--at-bronze);outline-offset:5px}'}
];
const sidecar={schemaVersion:2,generatedAt:new Date().toISOString(),title:'Design System: ALKEBULAN Atelier',extensions:{colorMeta:Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,{role:k==='bronze'?'secondary':k==='ink'?'primary':'neutral',displayName:k,canonical:v,tonalRamp:ramp(v)}])),typographyMeta:{display:{displayName:'Alkebulan Atelier',purpose:'Brand and product display lettering'}},shadows:[],motion:[{name:'interface',value:'cubic-bezier(.22,1,.36,1)',purpose:'Bounded mobile-menu transition'},{name:'story',value:'native scroll with damped rendering; continuous movement capped at 30fps desktop and 24fps phone',purpose:'Six reversible gallery chapters; global pause, hidden-tab suspension and reduced-motion still poses'}],breakpoints:[{name:'navigation',value:'1120px'},{name:'story-stacked',value:'900px'},{name:'phone',value:'700px'}]},components:snippets,narrative:{northStar:'A living gallery',overview:'Supplied graphic tees and the exact brand mark occupy one connected gallery, with complete Light and Dark treatments. Modest type leaves room for the world; commerce stays immediately usable.',keyCharacteristics:['Original product photography','Quiet flush navigation','Six-chapter full-page gallery','Modest custom local typography','Light and Dark comparison'],rules:[{name:'Product truth',body:'Prices, stock and options come from the published catalog.',section:'components'},{name:'Purposeful depth',body:'Depth belongs to the scene; controls use a border or tonal surface.',section:'elevation'}],dos:['Preserve real artwork','Keep accessible fallbacks and reduced motion'],donts:['No invented product claims','No blocking intro or spinning loader','No decorative glass navigation','No oversized brand lettering or terracotta imagery']}};
fs.writeFileSync(path.join(root,'DESIGN.md'),design);
fs.writeFileSync(path.join(root,'.impeccable/design.json'),JSON.stringify(sidecar,null,2)+'\n');
console.log('Recorded implemented Atelier tokens and components.');
