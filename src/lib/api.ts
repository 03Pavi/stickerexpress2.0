import Constants from 'expo-constants';

import { auth } from '@/lib/firebase';

// Server address from app.json, under "extra.apiUrl". On a phone, use your computer's LAN address, not localhost.
export const API_URL: string = Constants.expoConfig?.extra?.apiUrl ?? 'http://localhost:4000';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Calls the StickerApp API. Pass `authed: true` to send the signed-in user's token. */
export async function api<T>(
  path: string,
  init: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH'; body?: unknown; authed?: boolean } = {},
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (init.authed) {
    const token = await auth.currentUser?.getIdToken();
    if (!token) throw new ApiError('Sign in to continue.', 401);
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method: init.method ?? 'GET',
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError('Cannot reach the StickerApp server. Check your connection.', 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || 'Something went wrong. Please try again.', res.status);
  return data as T;
}
