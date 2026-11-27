import { BadRequest, listOrdersFor, placeOrder } from '@/server/orders';
import { handle, json, requireCaller, isResponse } from '@/server/http';

// Signed-in customers: their own orders.
export async function GET(request: Request) {
  return handle(async () => {
    const caller = await requireCaller(request);
    if (isResponse(caller)) return caller;
    return json({ orders: await listOrdersFor(caller.uid) });
  });
}

// Signed-in customers: place an order. The server prices it.
export async function POST(request: Request) {
  return handle(async () => {
    const caller = await requireCaller(request);
    if (isResponse(caller)) return caller;
    try {
      const order = await placeOrder(caller, await request.json());
      return json({ order }, 201);
    } catch (err) {
      if (err instanceof BadRequest) return json({ error: err.message }, 400);
      throw err;
    }
  });
}
