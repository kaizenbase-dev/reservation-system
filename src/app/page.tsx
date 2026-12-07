import Link from 'next/link';
import { ReservationForm } from '@/components/ReservationForm';

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-lg font-bold text-slate-900">Bistro Lumière</span>
          <Link
            href="/admin"
            className="rounded-lg border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            管理画面
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-b from-indigo-600 to-indigo-700 text-white">
        <div className="mx-auto max-w-5xl px-6 py-16 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">オンライン予約</h1>
          <p className="mx-auto mt-4 max-w-2xl text-indigo-100">
            ご希望の日時と人数を入力するだけで、かんたんにご予約いただけます。
            当日のご来店を心よりお待ちしております。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-6 text-xl font-semibold text-slate-900">予約フォーム</h2>
          <ReservationForm />
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © 2026 Bistro Lumière — ポートフォリオ用デモアプリ
      </footer>
    </main>
  );
}
