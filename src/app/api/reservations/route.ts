import { NextRequest, NextResponse } from 'next/server';
import { listReservations, createReservation } from '@/lib/db';
import type { NewReservationInput } from '@/lib/types';

// node:sqlite を使うため Node.js ランタイムを明示（Edge では動かない）
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type ValidationResult =
  | { ok: true; value: NewReservationInput }
  | { ok: false; error: string };

// 入力はシステム境界で必ず検証する
function validate(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'リクエストボディが不正です' };
  }
  const b = body as Record<string, unknown>;

  const strFields = ['customer_name', 'customer_email', 'customer_phone', 'date', 'time'] as const;
  for (const f of strFields) {
    if (typeof b[f] !== 'string' || (b[f] as string).trim() === '') {
      return { ok: false, error: `${f} は必須です` };
    }
  }

  const email = (b.customer_email as string).trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: 'メールアドレスの形式が正しくありません' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date as string)) {
    return { ok: false, error: '日付の形式が正しくありません (YYYY-MM-DD)' };
  }
  if (!/^\d{2}:\d{2}$/.test(b.time as string)) {
    return { ok: false, error: '時刻の形式が正しくありません (HH:MM)' };
  }

  const party = Number(b.party_size);
  if (!Number.isInteger(party) || party < 1 || party > 20) {
    return { ok: false, error: '人数は1〜20の範囲で指定してください' };
  }

  return {
    ok: true,
    value: {
      customer_name: (b.customer_name as string).trim(),
      customer_email: email,
      customer_phone: (b.customer_phone as string).trim(),
      date: b.date as string,
      time: b.time as string,
      party_size: party,
      note: typeof b.note === 'string' ? b.note.trim() : '',
    },
  };
}

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date') ?? undefined;
  const status = req.nextUrl.searchParams.get('status') ?? undefined;
  const data = listReservations({ date, status });
  return NextResponse.json({ success: true, data, error: null });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, data: null, error: 'JSONの解析に失敗しました' },
      { status: 400 }
    );
  }

  const result = validate(body);
  if (!result.ok) {
    return NextResponse.json({ success: false, data: null, error: result.error }, { status: 400 });
  }

  const created = createReservation(result.value);
  return NextResponse.json({ success: true, data: created, error: null }, { status: 201 });
}
