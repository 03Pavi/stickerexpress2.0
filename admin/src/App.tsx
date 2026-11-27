import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';

import { Orders } from './Orders';
import { Products } from './Products';
import { auth, googleProvider } from './firebase';

type Gate = 'loading' | 'signed-out' | 'not-admin' | 'admin';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [gate, setGate] = useState<Gate>('loading');
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'orders' | 'products'>('orders');

  // Admin status is a custom claim set by `npm run grant-admin` on the server.
  // A user only sees the dashboard when the claim is present on their token.
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) return setGate('signed-out');
      const result = await u.getIdTokenResult(true);
      setGate(result.claims.admin === true ? 'admin' : 'not-admin');
    });
  }, []);

  async function login() {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      const code = typeof e === 'object' && e && 'code' in e ? String((e as { code: string }).code) : '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setError('Sign-in failed. Please try again.');
      }
    }
  }

  if (gate === 'loading') {
    return <div className="center">Loading…</div>;
  }

  if (gate === 'signed-out') {
    return (
      <div className="login">
        <div className="card">
          <p className="kicker">StickerApp</p>
          <h1>Admin sign in</h1>
          <p className="muted">Only accounts with admin access can open this dashboard.</p>
          {error ? <p className="error">{error}</p> : null}
          <button className="primary" onClick={login}>Continue with Google</button>
        </div>
      </div>
    );
  }

  if (gate === 'not-admin') {
    return (
      <div className="login">
        <div className="card">
          <h1>No admin access</h1>
          <p className="muted">
            {user?.email} is signed in, but this account is not an admin. Ask an existing admin to grant access.
          </p>
          <button className="ghost" onClick={() => signOut(auth)}>Sign out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <strong>StickerApp admin</strong>
          <span className="muted"> · {user?.email}</span>
        </div>
        <nav>
          <button className={tab === 'orders' ? 'tab on' : 'tab'} onClick={() => setTab('orders')}>Orders</button>
          <button className={tab === 'products' ? 'tab on' : 'tab'} onClick={() => setTab('products')}>Products</button>
          <button className="ghost" onClick={() => signOut(auth)}>Sign out</button>
        </nav>
      </header>
      <main>{tab === 'orders' ? <Orders /> : <Products />}</main>
    </div>
  );
}
