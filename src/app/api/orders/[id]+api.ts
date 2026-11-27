import { getOrder } from '@/server/orders';
import { handle, json, requireCaller, isResponse } from '@/server/http';

// Signed-in customers: one of their orders. Admins can see any order.
export async function GET(request: Request, { id }: { id: string }) {
  return handle(async () => {
    const caller = await requireCaller(request);
    if (isResponse(caller)) return caller;
    const order = await getOrder(id);
    if (!order || (order.userId !== caller.uid && !caller.admin)) {
      return json({ error: 'Order not found' }, 404);
    }
    return json({ order });
  });
}
