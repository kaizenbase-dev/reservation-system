import { getStats, listReservations } from '@/lib/db';
import { StatusBadge } from '@/components/StatusBadge';

// DBを毎回読むため静的化を無効にする
export const dynamic = 'force-dynamic';

function todayString(): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const CARDS = [
  { key: 'today', label: '本日の予約', color: 'text-indigo-600' },
  { key: 'upcoming', label: '今後の予約', color: 'text-emerald-600' },
  { key: 'total', label: '累計予約', color: 'text-slate-700' },
  { key: 'cancelled', label: 'キャンセル', color: 'text-rose-600' },
] as const;

export default function AdminDashboard() {
  const stats = getStats();
  const todaysReservations = listReservations({ date: todayString() }).filter(
    (r) => r.status === 'confirmed'
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">概要</h1>
        <p className="mt-1 text-sm text-slate-500">予約状況のサマリを確認できます。</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CARDS.map((card) => (
          <div key={card.key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm text-slate-500">{card.label}</div>
            <div className={`mt-2 text-3xl font-bold ${card.color}`}>{stats[card.key]}</div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">本日の予約</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">時刻</th>
                <th className="px-4 py-3 font-medium">お客様</th>
                <th className="px-4 py-3 font-medium">人数</th>
                <th className="px-4 py-3 font-medium">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todaysReservations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                    本日の予約はありません
                  </td>
                </tr>
              ) : (
                todaysReservations.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{r.time}</td>
                    <td className="px-4 py-3 text-slate-700">{r.customer_name}</td>
                    <td className="px-4 py-3 text-slate-600">{r.party_size}名</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
