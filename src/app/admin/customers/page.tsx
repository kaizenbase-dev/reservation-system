import { listCustomers } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function CustomersPage() {
  const customers = listCustomers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">顧客管理</h1>
        <p className="mt-1 text-sm text-slate-500">
          予約実績をもとに集計した顧客一覧です。予約回数の多い順に表示しています。
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">お名前</th>
              <th className="px-4 py-3 font-medium">メールアドレス</th>
              <th className="px-4 py-3 font-medium">電話番号</th>
              <th className="px-4 py-3 font-medium">予約回数</th>
              <th className="px-4 py-3 font-medium">最終来店</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                  顧客データはありません
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.customer_email} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{c.customer_name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.customer_email}</td>
                  <td className="px-4 py-3 text-slate-600">{c.customer_phone}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-800">
                      {c.reservation_count} 回
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{c.last_visit}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
