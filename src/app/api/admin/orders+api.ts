import { listAllOrders } from '@/server/orders';
import { handle, json, requireCaller, isResponse } from '@/server/http';

// Admins: every order.
export async function GET(request: Request) {
  return handle(async () => {
    const caller = await requireCaller(request, { admin: true });
    if (isResponse(caller)) return caller;
    return json({ orders: await listAllOrders() });
  });
}
