'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/admin', label: '概要' },
  { href: '/admin/reservations', label: '予約一覧' },
  { href: '/admin/customers', label: '顧客管理' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="border-b border-slate-200 bg-slate-900 text-slate-100 lg:min-h-screen lg:w-60 lg:border-b-0">
        <div className="px-6 py-5 text-lg font-bold">予約管理システム</div>
        <nav className="flex gap-1 px-3 pb-4 lg:flex-col">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  active ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition hover:bg-slate-800 lg:mt-auto"
          >
            ← 予約ページへ
          </Link>
        </nav>
      </aside>

      <main className="flex-1 px-6 py-8 lg:px-10">{children}</main>
    </div>
  );
}
