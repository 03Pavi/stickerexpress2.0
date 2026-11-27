import { listAllProducts, productExists, saveProduct, checkProduct } from '@/server/catalog';
import { handle, json, requireCaller, isResponse } from '@/server/http';

// Admins: every product, including hidden ones.
export async function GET(request: Request) {
  return handle(async () => {
    const caller = await requireCaller(request, { admin: true });
    if (isResponse(caller)) return caller;
    return json({ products: await listAllProducts() });
  });
}

// Admins: create a product.
export async function POST(request: Request) {
  return handle(async () => {
    const caller = await requireCaller(request, { admin: true });
    if (isResponse(caller)) return caller;
    const body = await request.json();
    const error = checkProduct(body, { requireSlug: true });
    if (error) return json({ error }, 400);
    if (await productExists(body.slug)) return json({ error: 'A product with this slug already exists' }, 409);
    await saveProduct(body.slug, body);
    return json({ slug: body.slug }, 201);
  });
}
