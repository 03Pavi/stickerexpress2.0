// Loads scripts/products.json into the `products` collection. Safe to re-run: it overwrites by slug.
// Usage: npm run seed
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { db, FieldValue } from '../src/server/firebase';

const products = JSON.parse(readFileSync(join(process.cwd(), 'scripts', 'products.json'), 'utf8')) as Array<{
  slug: string;
  [key: string]: unknown;
}>;

const batch = db.batch();
for (const { slug, ...fields } of products) {
  batch.set(db.collection('products').doc(slug), { ...fields, updatedAt: FieldValue.serverTimestamp() });
}
await batch.commit();
console.log(`Seeded ${products.length} products.`);
process.exit(0);
