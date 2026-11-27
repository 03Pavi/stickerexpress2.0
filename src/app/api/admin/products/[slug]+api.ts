import { checkProduct, saveProduct } from '@/server/catalog';
import { handle, json, requireCaller, isResponse } from '@/server/http';

// Admins: update a product.
export async function PUT(request: Request, { slug }: { slug: string }) {
  return handle(async () => {
    const caller = await requireCaller(request, { admin: true });
    if (isResponse(caller)) return caller;
    const body = await request.json();
    const error = checkProduct({ ...body, slug });
    if (error) return json({ error }, 400);
    await saveProduct(slug, body);
    return json({ slug });
  });
}
