import { listActiveProducts } from '@/server/catalog';
import { handle, json } from '@/server/http';

// Public: the active catalog.
export async function GET() {
  return handle(async () => json({ products: await listActiveProducts() }));
}
