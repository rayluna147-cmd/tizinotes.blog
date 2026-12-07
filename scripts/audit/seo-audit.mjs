import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
if (!fs.existsSync(distDir)) {
  console.error('❌ dist/ directory not found. Run npm run build first.');
  process.exit(1);
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

const htmlFiles = walk(distDir);
const titles = new Map();
const errors = [];
let checked = 0;

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  checked++;

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  const jsonLdMatches = html.match(/<script\s+type="application\/ld\+json">/gi) || [];

  if (!titleMatch) errors.push(`[${rel}] Missing <title>`);
  else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) errors.push(`[${rel}] Duplicate <title>: "${t}" (also in ${titles.get(t)})`);
    else titles.set(t, rel);
  }

  if (!descMatch || !descMatch[1].trim()) errors.push(`[${rel}] Missing meta description`);
  if (!canonicalMatch || !canonicalMatch[1].startsWith('https://tizinotes.blog')) {
    errors.push(`[${rel}] Invalid canonical: ${canonicalMatch?.[1]}`);
  }
  if (h1Matches.length !== 1) errors.push(`[${rel}] Expected 1 <h1>, found ${h1Matches.length}`);
  if (jsonLdMatches.length < 1) errors.push(`[${rel}] Missing JSON-LD structured data`);

  if (rel === 'index.html') {
    if (!titleMatch?.[1].startsWith('2026梯子推荐')) {
      errors.push(`[index.html] Title must start with "2026梯子推荐", got: ${titleMatch?.[1]}`);
    }
  }
}

const sitemapExists = fs.existsSync(path.join(distDir, 'sitemap-index.xml'));
const robotsExists = fs.existsSync(path.join(distDir, 'robots.txt'));
const rssExists = fs.existsSync(path.join(distDir, 'rss.xml'));
const pagefindExists = fs.existsSync(path.join(distDir, 'pagefind', 'pagefind-ui.js'));

if (!sitemapExists) errors.push('Missing dist/sitemap-index.xml');
if (!robotsExists) errors.push('Missing dist/robots.txt');
if (!rssExists) errors.push('Missing dist/rss.xml');
if (!pagefindExists) errors.push('Missing dist/pagefind/pagefind-ui.js');

console.log(`SEO Audit scanned ${checked} HTML pages.`);
console.log(`Sitemap: ${sitemapExists ? 'OK' : 'MISSING'} | Robots: ${robotsExists ? 'OK' : 'MISSING'} | RSS: ${rssExists ? 'OK' : 'MISSING'} | Pagefind: ${pagefindExists ? 'OK' : 'MISSING'}`);

if (errors.length > 0) {
  console.error('❌ SEO Audit found issues:');
  errors.forEach((e) => console.error('  -', e));
  process.exit(1);
}

console.log('✅ All SEO checks passed with 0 errors!');
