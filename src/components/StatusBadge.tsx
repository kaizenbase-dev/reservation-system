import type { ReservationStatus } from '@/lib/types';

const MAP: Record<ReservationStatus, { label: string; cls: string }> = {
  confirmed: { label: '確定', cls: 'bg-emerald-100 text-emerald-800' },
  cancelled: { label: 'キャンセル', cls: 'bg-rose-100 text-rose-700' },
};

export function StatusBadge({ status }: { status: ReservationStatus }) {
  const { label, cls } = MAP[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}
    >
      {label}
    </span>
  );
}
