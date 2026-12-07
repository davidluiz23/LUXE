const fs = require('node:fs');
const path = require('node:path');

// Existing production origin, also used by the catalog's product metadata.
const ORIGIN = 'https://alkebulan.boutique';
const INDEX = 'index, follow, max-image-preview:large';
const NOINDEX = 'noindex, follow';
const primaryPages = ['index.html', 'shop.html', 'about.html', 'contact.html'];
const pages = {
  'index.html': ['ALKEBULAN | African Graphic Tees & Streetwear', 'Explore ALKEBULAN graphic tees inspired by African art and culture. Discover Ijele, Durbar and Dùn Dùn, and the stories behind each design.', true, 'WebPage'],
  'shop.html': ['Graphic Tees & Clothing Collection | ALKEBULAN', 'Shop ALKEBULAN graphic tees and clothing. Explore original African-inspired artwork, product details, available sizes and current prices.', true, 'CollectionPage'],
  'about.html': ['Our Story & African Creative Heritage | ALKEBULAN', 'Discover the ideas behind ALKEBULAN: African-inspired artwork, expressive graphic tees and a contemporary approach to wearing your story.', true, 'AboutPage'],
  'contact.html': ['Contact & Customer Care | ALKEBULAN', 'Contact ALKEBULAN for help with products, sizing, orders and delivery. Find the customer care channels available through our store.', true, 'ContactPage'],
  'product.html': ['Graphic Tee Details | ALKEBULAN', 'Explore ALKEBULAN artwork, product details, available sizes and current pricing. Choose a published piece from the collection.', true],
  'men.html': ["Men's Edit | ALKEBULAN", 'Explore the ALKEBULAN menswear edit, with graphic tees and artwork-led pieces from the current collection.', false],
  'women.html': ["Women's Edit | ALKEBULAN", 'Explore the ALKEBULAN womenswear edit, with graphic tees and artwork-led pieces from the current collection.', false],
  'videos.html': ['The Journal | ALKEBULAN', 'Creative stories, artwork and updates from ALKEBULAN.', false],
  'faq.html': ['Ordering & Product Questions | ALKEBULAN', 'Find answers to common questions about ALKEBULAN products, sizing, ordering, delivery and caring for your clothing.', true, 'WebPage'],
  'shipping.html': ['Shipping & Delivery | ALKEBULAN', 'Read ALKEBULAN shipping information, including order confirmation, delivery arrangements and how to contact us about your shipment.', true, 'WebPage'],
  'returns.html': ['Returns & Exchanges | ALKEBULAN', 'Read ALKEBULAN returns and exchange information, including how to contact customer care about an issue with your order.', true, 'WebPage'],
  'privacy.html': ['Privacy Policy | ALKEBULAN', 'Read how ALKEBULAN handles personal information, account details and information provided when using the store.', false],
  'terms.html': ['Store Terms | ALKEBULAN', 'Read the terms for using the ALKEBULAN website and placing an order.', false],
  'cart.html': ['Your Bag | ALKEBULAN', 'Review the ALKEBULAN pieces in your shopping bag.', false],
  'checkout.html': ['Checkout | ALKEBULAN', 'Review your ALKEBULAN order and complete checkout.', false],
  'wishlist.html': ['Saved Pieces | ALKEBULAN', 'Revisit the ALKEBULAN pieces you have saved.', false],
  'dashboard.html': ['Your Account | ALKEBULAN', 'Manage your ALKEBULAN account and orders.', false],
  'login.html': ['Sign In | ALKEBULAN', 'Sign in to your ALKEBULAN account.', false],
  'signup.html': ['Create an Account | ALKEBULAN', 'Create your ALKEBULAN account.', false],
  'reset-password.html': ['Reset Your Password | ALKEBULAN', 'Reset your ALKEBULAN account password.', false],
  'verify-signup.html': ['Verify Your Account | ALKEBULAN', 'Complete verification of your ALKEBULAN account.', false],
  'auth-callback.html': ['Account Verification | ALKEBULAN', 'Complete your ALKEBULAN account sign-in.', false],
  'admin.html': ['Store Administration | ALKEBULAN', 'ALKEBULAN store administration.', false],
  '404.html': ['Page Not Found | ALKEBULAN', 'This page could not be found. Explore the ALKEBULAN collection or return to the homepage.', false],
};

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const attribute = (tag, key) => tag.match(new RegExp('\\b' + key + '\\s*=\\s*(["\x27])(.*?)\\1', 'is'))?.[2] || '';
const meta = (name, content, id = '', property = false) => `    <meta ${property ? 'property' : 'name'}="${name}"${id ? ` id="${id}"` : ''} content="${escape(content)}" />`;
const canonicalFor = file => `${ORIGIN}/${file === 'index.html' ? '' : file}`;

function structuredData(file, title, description, type) {
  if (!type) return '';
  const url = canonicalFor(file);
  const graph = [];
  if (file === 'index.html') {
    graph.push({ '@type': 'Organization', '@id': `${ORIGIN}/#organization`, name: 'ALKEBULAN', url: `${ORIGIN}/`, logo: `${ORIGIN}/assets/brand/alkebulan-mark.svg` });
    graph.push({ '@type': 'WebSite', '@id': `${ORIGIN}/#website`, name: 'ALKEBULAN', url: `${ORIGIN}/`, publisher: { '@id': `${ORIGIN}/#organization` }, inLanguage: 'en' });
  }
  graph.push({ '@type': type, '@id': `${url}#webpage`, url, name: title, description, isPartOf: { '@id': `${ORIGIN}/#website` }, inLanguage: 'en' });
  return `    <script type="application/ld+json" id="atelierSeoSchema">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`;
}

function queryRules(file) {
  if (file === 'shop.html') {
    return `    <script id="atelierSeoQuery">if(new URLSearchParams(location.search).has('q'))document.querySelector('meta[name="robots"]').content='noindex, follow';</script>`;
  }
  if (file !== 'product.html') return '';
  // A static blanket noindex may stop Google rendering valid product details.
  // Keep existing catalog-driven metadata in product.js and exclude empty pages.
  return `    <script id="atelierSeoQuery">
      (function () {
        const params = new URLSearchParams(location.search);
        const id = params.get('id');
        const piece = params.get('piece');
        const hasId = /^[1-9]\\d*$/.test(id || '');
        const hasPiece = ['ijele', 'durbar', 'dun-dun'].includes(piece);
        const robots = document.querySelector('meta[name="robots"]');
        const canonical = document.getElementById('canonicalUrl');
        if (!hasId && !hasPiece) {
          robots.content = 'noindex, follow';
          canonical.removeAttribute('href');
          return;
        }
        const url = '${ORIGIN}/product.html?' + (hasPiece ? 'piece=' + encodeURIComponent(piece) : 'id=' + encodeURIComponent(id));
        canonical.href = url;
        document.getElementById('ogUrl').content = url;
        document.addEventListener('DOMContentLoaded', function () {
          Promise.resolve(window.productsReady).then(function () {
            setTimeout(function () {
              // A temporary network failure is not evidence of a removed product.
              if (window.LuxeCatalogStatus?.state === 'ready' && !document.getElementById('productJsonLd')) robots.content = 'noindex, follow';
            }, 0);
          });
        }, { once: true });
      }());
    </script>`;
}

function metadata(file, data) {
  const [title, description, indexable, type] = data;
  const product = file === 'product.html';
  const url = canonicalFor(file);
  const image = `${ORIGIN}/assets/products/ijele.jpg`;
  return [
    `    <title>${escape(title)}</title>`,
    meta('description', description, product ? 'metaDescription' : ''),
    meta('robots', indexable ? INDEX : NOINDEX),
    `    <link rel="canonical"${product ? ' id="canonicalUrl"' : ''} href="${url}" />`,
    meta('og:site_name', 'ALKEBULAN', '', true),
    meta('og:type', product ? 'product' : 'website', product ? 'ogType' : '', true),
    meta('og:title', title, product ? 'ogTitle' : '', true),
    meta('og:description', description, product ? 'ogDescription' : '', true),
    meta('og:url', url, product ? 'ogUrl' : '', true),
    meta('og:image', image, product ? 'ogImage' : '', true),
    meta('og:image:alt', 'ALKEBULAN Ijele graphic tee', product ? 'ogImageAlt' : '', true),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', title, product ? 'twitterTitle' : ''),
    meta('twitter:description', description, product ? 'twitterDescription' : ''),
    meta('twitter:image', image, product ? 'twitterImage' : ''),
    structuredData(file, title, description, indexable ? type : null),
    queryRules(file),
  ].filter(Boolean).join('\n');
}

function transformPage(html, file) {
  const data = pages[file];
  if (!data) throw new Error(`Missing SEO policy for ${file}`);
  return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
    const clean = head
      .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
      .replace(/<meta\b[^>]*>/gi, tag => {
        const name = attribute(tag, 'name').toLowerCase();
        const property = attribute(tag, 'property').toLowerCase();
        return ['description', 'keywords', 'robots', 'googlebot'].includes(name) || name.startsWith('twitter:') || property.startsWith('og:') ? '' : tag;
      })
      .replace(/<link\b[^>]*>/gi, tag => attribute(tag, 'rel').toLowerCase() === 'canonical' ? '' : tag)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, tag => {
        const opening = tag.slice(0, tag.indexOf('>') + 1);
        return attribute(opening, 'type').toLowerCase() === 'application/ld+json' || attribute(opening, 'id') === 'atelierSeoQuery' ? '' : tag;
      })
      .replace(/<!--\s*(?:Open Graph \/ Facebook|Twitter Card|Structured Data \(JSON-LD\))\s*-->/gi, '')
      .replace(/(?:[\t ]*\r?\n){3,}/g, '\n\n');
    return clean.replace(/<\/head>/i, `${metadata(file, data)}\n</head>`);
  });
}

function applySeo(frontend) {
  const files = fs.readdirSync(frontend).filter(file => file.endsWith('.html'));
  for (const file of files) {
    const target = path.join(frontend, file);
    fs.writeFileSync(target, transformPage(fs.readFileSync(target, 'utf8'), file));
  }
  fs.writeFileSync(path.join(frontend, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${primaryPages.map(file => `  <url><loc>${canonicalFor(file)}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(frontend, 'robots.txt'), `# Allow crawlers to read page-level noindex directives.\nUser-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  return { pages: files.length, sitemap: primaryPages.map(canonicalFor), origin: ORIGIN };
}

module.exports = { applySeo, transformPage, pages, ORIGIN };
