import { BadRequest, setOrderStatus } from '@/server/orders';
import { handle, json, requireCaller, isResponse } from '@/server/http';

// Admins: change an order's status.
export async function PATCH(request: Request, { id }: { id: string }) {
  return handle(async () => {
    const caller = await requireCaller(request, { admin: true });
    if (isResponse(caller)) return caller;
    const { status } = await request.json();
    try {
      const found = await setOrderStatus(id, status);
      return found ? json({ id, status }) : json({ error: 'Order not found' }, 404);
    } catch (err) {
      if (err instanceof BadRequest) return json({ error: err.message }, 400);
      throw err;
    }
  });
}
