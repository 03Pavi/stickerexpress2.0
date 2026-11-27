import { getActiveProduct } from '@/server/catalog';
import { handle, json } from '@/server/http';

// Public: one active product.
export async function GET(_request: Request, { slug }: { slug: string }) {
  return handle(async () => {
    const product = await getActiveProduct(slug);
    return product ? json({ product }) : json({ error: 'Product not found' }, 404);
  });
}
