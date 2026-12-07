const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../Frontend');
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.html'))) {
  const c = fs.readFileSync(path.join(dir, f), 'utf8');
  const m = c.match(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi) || [];
  console.log(f + ': (' + m.length + ' stylesheets)');
  for (const l of m) {
    const h = l.match(/href=["']([^"']+)["']/);
    if (h) console.log('   ' + h[1]);
  }
}
