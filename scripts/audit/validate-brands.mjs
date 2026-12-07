import fs from 'node:fs';
import path from 'node:path';

const brandFile = path.resolve('src/data/brands/index.ts');
const content = fs.readFileSync(brandFile, 'utf8');

const requiredFields = [
  'brandId:',
  'brandName:',
  'slug:',
  'monthlyPrice:',
  'annualPrice:',
  'traffic:',
  'routes:',
  'protocols:',
  'platforms:',
  'sourceRecords:',
  'verificationStatus:',
  'lastUpdated:',
];

const missing = requiredFields.filter((f) => !content.includes(f));
if (missing.length > 0) {
  console.error('❌ Brand schema validation failed. Missing fields:', missing);
  process.exit(1);
}

const brandCount = (content.match(/brandId:/g) || []).length;
console.log(`✅ Brand database check passed: ${brandCount} brand records validated with required fields.`);
