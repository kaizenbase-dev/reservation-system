import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { mkdirSync, existsSync } from 'node:fs';
import type {
  Reservation,
  NewReservationInput,
  CustomerSummary,
  ReservationStats,
  ReservationStatus,
} from './types';

// 開発中のホットリロードで接続が増殖しないよう globalThis にキャッシュする
const globalForDb = globalThis as unknown as { __reservationDb?: DatabaseSync };

function initDb(): DatabaseSync {
  const dataDir = join(process.cwd(), 'data');
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

  const database = new DatabaseSync(join(dataDir, 'reservations.db'));
  database.exec(`
    CREATE TABLE IF NOT EXISTS reservations (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name  TEXT    NOT NULL,
      customer_email TEXT    NOT NULL,
      customer_phone TEXT    NOT NULL,
      date           TEXT    NOT NULL,
      time           TEXT    NOT NULL,
      party_size     INTEGER NOT NULL DEFAULT 1,
      note           TEXT    NOT NULL DEFAULT '',
      status         TEXT    NOT NULL DEFAULT 'confirmed',
      created_at     TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);
  seedIfEmpty(database);
  return database;
}

function getDb(): DatabaseSync {
  if (!globalForDb.__reservationDb) {
    globalForDb.__reservationDb = initDb();
  }
  return globalForDb.__reservationDb;
}

// 初回起動時のみサンプルデータを投入（今日を基準に前後の日付を生成）
function seedIfEmpty(database: DatabaseSync): void {
  const { c } = database.prepare('SELECT COUNT(*) AS c FROM reservations').get() as {
    c: number;
  };
  if (c > 0) return;

  const pad = (n: number) => String(n).padStart(2, '0');
  const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = new Date();
  const day = (offset: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return fmt(d);
  };

  const samples: Array<[string, string, string, string, string, number, string, string]> = [
    ['田中 太郎', 'tanaka@example.com', '090-1111-2222', day(0), '18:00', 2, '窓際の席を希望', 'confirmed'],
    ['佐藤 花子', 'sato@example.com', '090-3333-4444', day(0), '19:30', 4, '', 'confirmed'],
    ['鈴木 一郎', 'suzuki@example.com', '080-5555-6666', day(1), '12:00', 3, 'アレルギー: 甲殻類', 'confirmed'],
    ['高橋 美咲', 'takahashi@example.com', '070-7777-8888', day(1), '20:00', 2, '', 'confirmed'],
    ['田中 太郎', 'tanaka@example.com', '090-1111-2222', day(3), '18:30', 2, '記念日利用', 'confirmed'],
    ['伊藤 健', 'ito@example.com', '090-9999-0000', day(4), '17:00', 6, '団体', 'confirmed'],
    ['渡辺 由美', 'watanabe@example.com', '080-1212-3434', day(-2), '19:00', 2, '', 'cancelled'],
    ['山本 大輔', 'yamamoto@example.com', '070-5656-7878', day(6), '13:00', 1, '', 'confirmed'],
  ];

  const stmt = database.prepare(
    `INSERT INTO reservations
       (customer_name, customer_email, customer_phone, date, time, party_size, note, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const s of samples) stmt.run(...s);
}

// ---- クエリ関数 ----

export function listReservations(filter?: { date?: string; status?: string }): Reservation[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: string[] = [];

  if (filter?.date) {
    conditions.push('date = ?');
    params.push(filter.date);
  }
  if (filter?.status) {
    conditions.push('status = ?');
    params.push(filter.status);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM reservations ${where} ORDER BY date ASC, time ASC`;
  return db.prepare(sql).all(...params) as unknown as Reservation[];
}

export function getReservation(id: number): Reservation | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM reservations WHERE id = ?').get(id) as Reservation | undefined;
}

export function createReservation(input: NewReservationInput): Reservation {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO reservations
         (customer_name, customer_email, customer_phone, date, time, party_size, note, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed')`
    )
    .run(
      input.customer_name,
      input.customer_email,
      input.customer_phone,
      input.date,
      input.time,
      input.party_size,
      input.note ?? ''
    );
  return getReservation(Number(result.lastInsertRowid))!;
}

export function updateReservationStatus(
  id: number,
  status: ReservationStatus
): Reservation | undefined {
  const db = getDb();
  db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, id);
  return getReservation(id);
}

export function deleteReservation(id: number): void {
  const db = getDb();
  db.prepare('DELETE FROM reservations WHERE id = ?').run(id);
}

export function listCustomers(): CustomerSummary[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT
         customer_name,
         customer_email,
         customer_phone,
         COUNT(*)  AS reservation_count,
         MAX(date) AS last_visit
       FROM reservations
       GROUP BY customer_email
       ORDER BY reservation_count DESC, last_visit DESC`
    )
    .all() as unknown as CustomerSummary[];
}

export function getStats(): ReservationStats {
  const db = getDb();
  const pad = (n: number) => String(n).padStart(2, '0');
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  const total = (db.prepare('SELECT COUNT(*) AS c FROM reservations').get() as { c: number }).c;
  const cancelled = (
    db.prepare("SELECT COUNT(*) AS c FROM reservations WHERE status = 'cancelled'").get() as {
      c: number;
    }
  ).c;
  const today = (
    db
      .prepare("SELECT COUNT(*) AS c FROM reservations WHERE date = ? AND status = 'confirmed'")
      .get(todayStr) as { c: number }
  ).c;
  const upcoming = (
    db
      .prepare("SELECT COUNT(*) AS c FROM reservations WHERE date >= ? AND status = 'confirmed'")
      .get(todayStr) as { c: number }
  ).c;

  return { total, upcoming, today, cancelled };
}
