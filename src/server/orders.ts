import { db, FieldValue } from './firebase';
import { checkAddress, ORDER_STATUSES } from './validate';

type Dict = Record<string, any>;

const orders = () => db.collection('orders');

/** Prices the cart on the server. The app never sets prices. Throws an Error with a message for the user. */
async function priceLines(rawLines: unknown): Promise<Dict[]> {
  if (!Array.isArray(rawLines) || rawLines.length === 0) throw new BadRequest('Your cart is empty');
  if (rawLines.length > 50) throw new BadRequest('Too many items in one order');

  const lines: Dict[] = [];
  for (const raw of rawLines as Dict[]) {
    const snap = await db.collection('products').doc(String(raw.productSlug ?? '')).get();
    if (!snap.exists || snap.data()?.active !== true) {
      throw new BadRequest('One of the products is no longer available');
    }
    const product = snap.data() as Dict;
    const qty = Number(raw.qty);
    if (!Number.isInteger(qty) || qty <= 0) throw new BadRequest('Quantity must be a whole number');

    let lineTotal: number;
    let summary: string;
    let options: Dict | undefined;

    if (product.kind === 'configurable') {
      const tier = (product.tiers as Dict[] | undefined)?.find((t) => t.qty === qty);
      if (!tier) throw new BadRequest(`${product.name} is not sold in ${qty} pieces`);
      lineTotal = tier.totalInr;
      const opt = raw.options || {};
      options = {
        shape: String(opt.shape ?? '').slice(0, 60),
        material: String(opt.material ?? '').slice(0, 60),
        sizeCm: Number(opt.sizeCm) || 0,
      };
      summary = `${options.shape} · ${options.material} · ${options.sizeCm}×${options.sizeCm} cm · ${qty} pcs`;
      if (typeof raw.artworkName !== 'string' || !raw.artworkName) {
        throw new BadRequest('Upload artwork before ordering stickers');
      }
    } else if (product.kind === 'fixed') {
      lineTotal = Number(product.fixedPriceInr) * qty;
      summary = `${qty} × pack`;
    } else {
      throw new BadRequest(`${product.name} needs a quote and cannot be ordered yet`);
    }

    lines.push({
      productSlug: snap.id,
      productName: product.name,
      summary,
      qty,
      lineTotal,
      ...(options ? { options } : {}),
      ...(typeof raw.artworkName === 'string' ? { artworkName: raw.artworkName.slice(0, 120) } : {}),
    });
  }
  return lines;
}

export async function placeOrder(
  user: { uid: string; email: string | null },
  body: Dict,
): Promise<Dict> {
  const addressError = checkAddress(body.address);
  if (addressError) throw new BadRequest(addressError);

  const lines = await priceLines(body.lines);
  const now = new Date();
  const id = `SE-${String(now.getTime()).slice(-7)}`;
  const a = body.address as Dict;
  const address = {
    name: String(a.name).trim(),
    phone: String(a.phone).trim(),
    line1: String(a.line1).trim(),
    city: String(a.city).trim(),
    state: String(a.state).trim(),
    pincode: String(a.pincode).trim(),
  };

  const order = {
    id,
    userId: user.uid,
    userEmail: user.email,
    lines,
    total: lines.reduce((sum, l) => sum + l.lineTotal, 0),
    address,
    status: 'received',
    statusHistory: [{ status: 'received', at: now.toISOString() }],
    placedAt: now.toISOString(),
    createdAt: FieldValue.serverTimestamp(),
  };
  await orders().doc(id).set(order);
  return order;
}

export async function listOrdersFor(uid: string): Promise<Dict[]> {
  const snap = await orders().where('userId', '==', uid).limit(100).get();
  return snap.docs.map((d) => d.data()).sort((a, b) => String(b.placedAt).localeCompare(String(a.placedAt)));
}

export async function listAllOrders(): Promise<Dict[]> {
  const snap = await orders().limit(300).get();
  return snap.docs.map((d) => d.data()).sort((a, b) => String(b.placedAt).localeCompare(String(a.placedAt)));
}

export async function getOrder(id: string): Promise<Dict | null> {
  const snap = await orders().doc(id).get();
  return snap.exists ? (snap.data() as Dict) : null;
}

export async function setOrderStatus(id: string, status: unknown): Promise<boolean> {
  if (!(ORDER_STATUSES as readonly unknown[]).includes(status)) throw new BadRequest('Unknown status');
  const ref = orders().doc(id);
  if (!(await ref.get()).exists) return false;
  await ref.update({
    status,
    statusHistory: FieldValue.arrayUnion({ status, at: new Date().toISOString() }),
  });
  return true;
}

/** Input the caller got wrong: sent back as a 400, not a 500. */
export class BadRequest extends Error {}
