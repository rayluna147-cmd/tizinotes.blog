import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_KEY = 'a7f4c92e81b34d6fa5c0e91b2d84f37c';
const key = process.env.INDEXNOW_KEY || DEFAULT_KEY;

const sitemapPath = path.resolve('dist/sitemap-0.xml');
if (!fs.existsSync(sitemapPath)) {
  console.error('❌ dist/sitemap-0.xml not found. Run npm run build first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);

const payload = {
  host: 'tizinotes.blog',
  key,
  keyLocation: `https://tizinotes.blog/${key}.txt`,
  urlList,
};

console.log(`Submitting ${urlList.length} URLs to IndexNow for tizinotes.blog...`);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow HTTP Status: ${res.status} ${res.statusText}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
console.log('✅ IndexNow submission accepted (note: submission does not guarantee immediate indexing).');
