'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Reservation } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

export function AdminReservationList() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const url = date ? `/api/reservations?date=${date}` : '/api/reservations';
      const res = await fetch(url);
      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? 'unknown');
      setReservations(json.data as Reservation[]);
    } catch {
      setError('予約の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  async function cancel(id: number) {
    await fetch(`/api/reservations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });
    load();
  }

  async function remove(id: number) {
    if (!window.confirm('この予約を削除します。よろしいですか？')) return;
    await fetch(`/api/reservations/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-700">日付で絞り込み</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm shadow-sm outline-none focus:border-indigo-500"
        />
        {date && (
          <button onClick={() => setDate('')} className="text-sm text-indigo-600 hover:underline">
            絞り込み解除
          </button>
        )}
        <span className="ml-auto text-sm text-slate-500">{reservations.length} 件</span>
      </div>

      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">日時</th>
              <th className="px-4 py-3 font-medium">お客様</th>
              <th className="px-4 py-3 font-medium">連絡先</th>
              <th className="px-4 py-3 font-medium">人数</th>
              <th className="px-4 py-3 font-medium">状態</th>
              <th className="px-4 py-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">読み込み中...</td>
              </tr>
            ) : reservations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">予約はありません</td>
              </tr>
            ) : (
              reservations.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{r.date}</div>
                    <div className="text-slate-500">{r.time}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{r.customer_name}</div>
                    {r.note && <div className="text-xs text-slate-400">{r.note}</div>}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <div>{r.customer_email}</div>
                    <div>{r.customer_phone}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.party_size}名</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {r.status === 'confirmed' && (
                        <button
                          onClick={() => cancel(r.id)}
                          className="rounded-md border border-amber-300 px-2.5 py-1 text-xs text-amber-700 hover:bg-amber-50"
                        >
                          キャンセル
                        </button>
                      )}
                      <button
                        onClick={() => remove(r.id)}
                        className="rounded-md border border-rose-300 px-2.5 py-1 text-xs text-rose-700 hover:bg-rose-50"
                      >
                        削除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
