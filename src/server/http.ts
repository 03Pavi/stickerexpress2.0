import { auth } from './firebase';

/** JSON response helper for API routes. */
export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

export type Caller = { uid: string; email: string | null; admin: boolean };

/**
 * Reads `Authorization: Bearer <Firebase ID token>`.
 * Returns the caller, or a Response to send back (401 or 403).
 */
export async function requireCaller(request: Request, { admin = false } = {}): Promise<Caller | Response> {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return json({ error: 'Sign in required' }, 401);

  let decoded;
  try {
    decoded = await auth.verifyIdToken(token);
  } catch {
    return json({ error: 'Your sign-in has expired. Please sign in again.' }, 401);
  }

  const caller: Caller = {
    uid: decoded.uid,
    email: decoded.email ?? null,
    admin: decoded.admin === true,
  };
  if (admin && !caller.admin) return json({ error: 'Admins only' }, 403);
  return caller;
}

export function isResponse(value: unknown): value is Response {
  return value instanceof Response;
}

/** Runs a route body and turns unexpected failures into a safe 500 response. */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    console.error('API error:', err instanceof Error ? err.message : err);
    return json({ error: 'Something went wrong on our side. Please try again.' }, 500);
  }
}
