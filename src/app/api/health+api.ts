import { json } from '@/server/http';

export async function GET() {
  return json({ ok: true });
}
