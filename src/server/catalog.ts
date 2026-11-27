import { db, FieldValue } from './firebase';
import { checkProduct } from './validate';

type Dict = Record<string, any>;

const products = () => db.collection('products');

function bySort(a: Dict, b: Dict) {
  return (a.sort ?? 0) - (b.sort ?? 0);
}

/** Public fields only: hides the admin-only flags. */
function publicProduct({ active: _a, sort: _s, updatedAt: _u, ...rest }: Dict): Dict {
  return rest;
}

export async function listActiveProducts(): Promise<Dict[]> {
  const snap = await products().where('active', '==', true).get();
  return snap.docs
    .map((d) => ({ slug: d.id, ...d.data() }))
    .sort(bySort)
    .map(publicProduct);
}

export async function getActiveProduct(slug: string): Promise<Dict | null> {
  const snap = await products().doc(slug).get();
  if (!snap.exists || snap.data()?.active !== true) return null;
  return publicProduct({ slug: snap.id, ...snap.data() });
}

export async function listAllProducts(): Promise<Dict[]> {
  const snap = await products().get();
  return snap.docs.map((d) => ({ slug: d.id, ...d.data() })).sort(bySort);
}

export async function productExists(slug: string): Promise<boolean> {
  return (await products().doc(slug).get()).exists;
}

/** Writes the admin-editable fields. Missing optional fields are left out, not stored as undefined. */
export async function saveProduct(slug: string, body: Dict): Promise<void> {
  const fields: Dict = {
    name: String(body.name).trim(),
    tagline: String(body.tagline).trim(),
    description: String(body.description).trim(),
    category: body.category,
    kind: body.kind,
    active: body.active,
    sort: body.sort ?? 0,
    updatedAt: FieldValue.serverTimestamp(),
  };
  if (body.kind === 'fixed') fields.fixedPriceInr = body.fixedPriceInr;
  if (body.kind === 'configurable') {
    fields.tiers = (body.tiers as Dict[]).map((t) => ({ qty: t.qty, totalInr: t.totalInr }));
  }
  await products().doc(slug).set(fields);
}

export { checkProduct };
