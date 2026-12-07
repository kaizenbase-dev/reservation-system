import { NextRequest, NextResponse } from 'next/server';
import { getReservation, updateReservationStatus, deleteReservation } from '@/lib/db';
import type { ReservationStatus } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// 予約ステータスの更新（確定 / キャンセル）
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const numId = parseId(id);
  if (numId === null) {
    return NextResponse.json({ success: false, data: null, error: 'IDが不正です' }, { status: 400 });
  }
  if (!getReservation(numId)) {
    return NextResponse.json(
      { success: false, data: null, error: '予約が見つかりません' },
      { status: 404 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, data: null, error: 'JSONの解析に失敗しました' },
      { status: 400 }
    );
  }

  const status = (body as { status?: unknown }).status;
  if (status !== 'confirmed' && status !== 'cancelled') {
    return NextResponse.json(
      { success: false, data: null, error: 'status は confirmed か cancelled を指定してください' },
      { status: 400 }
    );
  }

  const updated = updateReservationStatus(numId, status as ReservationStatus);
  return NextResponse.json({ success: true, data: updated, error: null });
}

// 予約の削除
export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const numId = parseId(id);
  if (numId === null) {
    return NextResponse.json({ success: false, data: null, error: 'IDが不正です' }, { status: 400 });
  }
  if (!getReservation(numId)) {
    return NextResponse.json(
      { success: false, data: null, error: '予約が見つかりません' },
      { status: 404 }
    );
  }

  deleteReservation(numId);
  return NextResponse.json({ success: true, data: null, error: null });
}
