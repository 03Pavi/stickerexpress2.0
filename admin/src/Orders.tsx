import { useEffect, useState } from 'react';

import { adminApi } from './api';

type Line = { productName: string; summary: string; qty: number; lineTotal: number };
type Order = {
  id: string;
  placedAt: string;
  status: string;
  total: number;
  userEmail: string | null;
  lines: Line[];
  address: { name: string; phone: string; line1: string; city: string; state: string; pincode: string };
};

const STATUSES = ['received', 'in_production', 'shipped', 'delivered', 'cancelled'];
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const { orders: items } = await adminApi<{ orders: Order[] }>('/admin/orders');
      setOrders(items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load orders.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(id: string) {
    const status = drafts[id];
    if (!status) return;
    setSaving(id);
    try {
      await adminApi(`/admin/orders/${id}`, { method: 'PATCH', body: { status } });
      setDrafts((d) => {
        const { [id]: _, ...rest } = d;
        return rest;
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the order.');
    } finally {
      setSaving(null);
    }
  }

  if (error) return <div className="panel"><p className="error">{error}</p><button onClick={load}>Try again</button></div>;
  if (!orders) return <div className="panel muted">Loading orders…</div>;
  if (orders.length === 0) return <div className="panel muted">No orders yet.</div>;

  return (
    <div className="panel">
      <h2>Orders <span className="muted">({orders.length})</span></h2>
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Items</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>
                <strong>{o.id}</strong>
                <div className="muted small">{new Date(o.placedAt).toLocaleString('en-IN')}</div>
              </td>
              <td>
                {o.address.name}
                <div className="muted small">{o.userEmail}</div>
                <div className="muted small">
                  {o.address.city}, {o.address.state} {o.address.pincode} · +91 {o.address.phone}
                </div>
              </td>
              <td>
                {o.lines.map((l, i) => (
                  <div key={i} className="small">
                    {l.productName} · {l.summary} · {inr(l.lineTotal)}
                  </div>
                ))}
              </td>
              <td>{inr(o.total)}</td>
              <td>
                <select
                  value={drafts[o.id] ?? o.status}
                  onChange={(e) => setDrafts((d) => ({ ...d, [o.id]: e.target.value }))}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
                {drafts[o.id] && drafts[o.id] !== o.status ? (
                  <button className="primary small-btn" disabled={saving === o.id} onClick={() => save(o.id)}>
                    {saving === o.id ? 'Saving…' : 'Save'}
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
