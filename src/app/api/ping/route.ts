import { NextResponse } from 'next/server';
import sql from '@/lib/db';

// Dipanggil Vercel Cron (header Authorization: Bearer CRON_SECRET) setiap hari
// agar project Supabase free tier tidak di-pause; ?key=PING_SECRET tetap didukung.
function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && request.headers.get('authorization') === `Bearer ${cronSecret}`) {
    return true;
  }
  const pingSecret = process.env.PING_SECRET;
  const key = new URL(request.url).searchParams.get('key');
  return Boolean(pingSecret) && key === pingSecret;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await sql`SELECT 1`;
    return NextResponse.json({ ok: true, ts: new Date().toISOString() });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
