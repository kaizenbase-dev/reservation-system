// 予約管理システムのドメイン型定義

export type ReservationStatus = 'confirmed' | 'cancelled';

/** 予約1件（DBの1レコードに対応） */
export interface Reservation {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  party_size: number;
  note: string;
  status: ReservationStatus;
  created_at: string; // YYYY-MM-DD HH:MM:SS
}

/** 予約作成時の入力（id や created_at はサーバ側で採番） */
export interface NewReservationInput {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  date: string;
  time: string;
  party_size: number;
  note?: string;
}

/** 顧客サマリ（予約から集計） */
export interface CustomerSummary {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  reservation_count: number;
  last_visit: string;
}

/** 管理画面トップの集計値 */
export interface ReservationStats {
  total: number;
  upcoming: number;
  today: number;
  cancelled: number;
}

/** API共通レスポンス封筒 */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}
