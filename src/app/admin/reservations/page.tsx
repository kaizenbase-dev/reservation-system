import { AdminReservationList } from '@/components/AdminReservationList';

export const dynamic = 'force-dynamic';

export default function ReservationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">予約一覧</h1>
        <p className="mt-1 text-sm text-slate-500">
          予約の確認・キャンセル・削除ができます。日付で絞り込むこともできます。
        </p>
      </div>
      <AdminReservationList />
    </div>
  );
}
