import { useEffect, useState } from 'react';

import { adminApi } from './api';

type Tier = { qty: number; totalInr: number };
type Product = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  kind: 'configurable' | 'fixed' | 'quote';
  fixedPriceInr?: number;
  tiers?: Tier[];
  active: boolean;
  sort?: number;
};

const CATEGORIES = ['Stickers', 'Labels', 'Decals', 'Transfers', 'Samples'];
const KINDS = ['configurable', 'fixed', 'quote'];

const blank: Product = {
  slug: '',
  name: '',
  category: 'Stickers',
  tagline: '',
  description: '',
  kind: 'quote',
  active: true,
  sort: 0,
};

/** Tiers are edited as one "qty:totalInr" pair per line, e.g. "100:4050". */
const tiersToText = (tiers?: Tier[]) => (tiers ?? []).map((t) => `${t.qty}:${t.totalInr}`).join('\n');
const textToTiers = (text: string): Tier[] =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [qty, totalInr] = l.split(':').map((n) => Number(n.trim()));
      return { qty, totalInr };
    });

export function Products() {
  const [items, setItems] = useState<Product[] | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [tiersText, setTiersText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setError(null);
    try {
      const { products } = await adminApi<{ products: Product[] }>('/admin/products');
      setItems(products);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load products.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  function open(p: Product, creating: boolean) {
    setEditing(p);
    setIsNew(creating);
    setTiersText(tiersToText(p.tiers));
    setError(null);
  }

  async function save() {
    if (!editing) return;
    const body: Product = {
      ...editing,
      sort: Number(editing.sort ?? 0),
      fixedPriceInr: editing.kind === 'fixed' ? Number(editing.fixedPriceInr) : undefined,
      tiers: editing.kind === 'configurable' ? textToTiers(tiersText) : undefined,
    };
    setSaving(true);
    try {
      if (isNew) {
        await adminApi('/admin/products', { method: 'POST', body });
      } else {
        const { slug, ...fields } = body;
        await adminApi(`/admin/products/${slug}`, { method: 'PUT', body: fields });
      }
      setEditing(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the product.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p: Product) {
    const { slug, ...fields } = p;
    try {
      await adminApi(`/admin/products/${slug}`, { method: 'PUT', body: { ...fields, active: !p.active } });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the product.');
    }
  }

  if (error && !editing) return <div className="panel"><p className="error">{error}</p><button onClick={load}>Try again</button></div>;
  if (!items) return <div className="panel muted">Loading products…</div>;

  if (editing) {
    return (
      <div className="panel">
        <h2>{isNew ? 'New product' : `Edit ${editing.name}`}</h2>
        {error ? <p className="error">{error}</p> : null}
        <div className="form">
          <label>Slug (URL name)
            <input value={editing.slug} disabled={!isNew} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
          </label>
          <label>Name
            <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </label>
          <label>Category
            <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Kind
            <select value={editing.kind} onChange={(e) => setEditing({ ...editing, kind: e.target.value as Product['kind'] })}>
              {KINDS.map((k) => <option key={k}>{k}</option>)}
            </select>
          </label>
          <label className="wide">Tagline
            <input value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} />
          </label>
          <label className="wide">Description
            <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </label>
          {editing.kind === 'fixed' ? (
            <label>Fixed price (₹)
              <input type="number" value={editing.fixedPriceInr ?? ''} onChange={(e) => setEditing({ ...editing, fixedPriceInr: Number(e.target.value) })} />
            </label>
          ) : null}
          {editing.kind === 'configurable' ? (
            <label className="wide">Quantity tiers, one "qty:totalInr" per line
              <textarea rows={6} value={tiersText} onChange={(e) => setTiersText(e.target.value)} />
            </label>
          ) : null}
          <label>Sort order
            <input type="number" value={editing.sort ?? 0} onChange={(e) => setEditing({ ...editing, sort: Number(e.target.value) })} />
          </label>
          <label className="check">
            <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
            Show in the app
          </label>
        </div>
        <div className="row">
          <button className="primary" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save product'}</button>
          <button className="ghost" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="row between">
        <h2>Products <span className="muted">({items.length})</span></h2>
        <button className="primary" onClick={() => open({ ...blank }, true)}>New product</button>
      </div>
      <table>
        <thead>
          <tr><th>Name</th><th>Category</th><th>Kind</th><th>Price</th><th>Shown</th><th /></tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.slug}>
              <td><strong>{p.name}</strong><div className="muted small">{p.slug}</div></td>
              <td>{p.category}</td>
              <td>{p.kind}</td>
              <td>
                {p.kind === 'fixed' ? `₹${p.fixedPriceInr}` : null}
                {p.kind === 'configurable' && p.tiers?.[0] ? `from ₹${p.tiers[0].totalInr}` : null}
                {p.kind === 'quote' ? 'Quote' : null}
              </td>
              <td>
                <button className="tab" onClick={() => toggleActive(p)}>{p.active ? 'Shown' : 'Hidden'}</button>
              </td>
              <td><button className="ghost small-btn" onClick={() => open(p, false)}>Edit</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
