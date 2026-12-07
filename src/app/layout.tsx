import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '予約管理システム | Reservation System',
  description:
    '飲食店向けの予約受付・管理システム。顧客はWebから予約でき、管理者は予約一覧と顧客情報を一元管理できます。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
