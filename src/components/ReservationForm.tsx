'use client';

import { useState } from 'react';

const TIME_SLOTS = [
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00',
];

const INITIAL_FORM = {
  customer_name: '',
  customer_email: '',
  customer_phone: '',
  date: '',
  time: '18:00',
  party_size: 2,
  note: '',
};

type Status = 'idle' | 'loading' | 'success' | 'error';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';
const labelClass = 'block text-sm font-medium text-slate-700 mb-1';

export function ReservationForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  function update<K extends keyof typeof INITIAL_FORM>(key: K, value: (typeof INITIAL_FORM)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setStatus('error');
        setMessage(json.error ?? '予約に失敗しました');
        return;
      }
      setStatus('success');
      setMessage(`ご予約を受け付けました。予約番号: ${json.data.id}`);
      setForm(INITIAL_FORM);
    } catch {
      setStatus('error');
      setMessage('通信エラーが発生しました。時間をおいて再度お試しください。');
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <p className="text-lg font-semibold text-emerald-800">予約が完了しました</p>
        <p className="mt-2 text-emerald-700">{message}</p>
        <button
          onClick={() => setStatus('idle')}
          className="mt-6 rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white transition hover:bg-emerald-700"
        >
          続けて予約する
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass} htmlFor="name">
          お名前 <span className="text-rose-500">*</span>
        </label>
        <input
          id="name"
          className={inputClass}
          value={form.customer_name}
          onChange={(e) => update('customer_name', e.target.value)}
          placeholder="山田 太郎"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="email">
            メールアドレス <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={form.customer_email}
            onChange={(e) => update('customer_email', e.target.value)}
            placeholder="taro@example.com"
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">
            電話番号 <span className="text-rose-500">*</span>
          </label>
          <input
            id="phone"
            className={inputClass}
            value={form.customer_phone}
            onChange={(e) => update('customer_phone', e.target.value)}
            placeholder="090-1234-5678"
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass} htmlFor="date">
            来店日 <span className="text-rose-500">*</span>
          </label>
          <input
            id="date"
            type="date"
            min={today}
            className={inputClass}
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="time">
            来店時刻 <span className="text-rose-500">*</span>
          </label>
          <select
            id="time"
            className={inputClass}
            value={form.time}
            onChange={(e) => update('time', e.target.value)}
          >
            {TIME_SLOTS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="party">
            人数 <span className="text-rose-500">*</span>
          </label>
          <select
            id="party"
            className={inputClass}
            value={form.party_size}
            onChange={(e) => update('party_size', Number(e.target.value))}
          >
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}名</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="note">ご要望（任意）</label>
        <textarea
          id="note"
          className={inputClass}
          rows={3}
          value={form.note}
          onChange={(e) => update('note', e.target.value)}
          placeholder="アレルギー、席の希望などがあればご記入ください"
        />
      </div>

      {status === 'error' && (
        <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{message}</p>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'loading' ? '送信中...' : 'この内容で予約する'}
      </button>
    </form>
  );
}
