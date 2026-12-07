# 01 予約管理システム — 開発ガイド

## プロジェクト概要
飲食店向けのオンライン予約システム。
- **顧客側**: Webフォームから予約（名前・連絡先・日時・人数・要望）
- **管理側**: 予約一覧の確認/キャンセル/削除、日付での絞り込み、顧客の集計表示

想定ユーザー: 小規模飲食店の店舗スタッフと、その店を予約する一般顧客。

## 技術スタック
| 領域 | 採用技術 |
|------|----------|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS v4 |
| データベース | SQLite（Node.js標準 `node:sqlite`。ネイティブビルド不要） |

## ディレクトリ規約
```
src/
├── app/
│   ├── page.tsx              # 顧客向け予約ページ
│   ├── admin/                # 管理画面（layoutでサイドバー、各ページ）
│   └── api/reservations/     # REST API（一覧/作成、[id]で更新/削除）
├── components/               # 再利用UI（フォーム・一覧・バッジ）
└── lib/
    ├── db.ts                 # DB接続・スキーマ・クエリ関数（データアクセス層）
    └── types.ts              # ドメイン型定義
```
- **データアクセスは必ず `lib/db.ts` 経由**。コンポーネントから直接SQLを書かない。
- 型は `lib/types.ts` に集約する。

## デザイン方針
- 業務システムらしい落ち着いた配色（slate + indigo）。
- 管理画面は情報密度を優先、顧客ページは余白を広めに取り安心感を出す。
- すべてレスポンシブ対応（テーブルは横スクロール、フォームはグリッド段組）。

## コーディング規約
- 命名: 変数/関数は camelCase、型/コンポーネントは PascalCase、定数は UPPER_SNAKE_CASE。
- 入力は必ずAPI層（`route.ts`）で検証してからDBに渡す。
- API レスポンスは `{ success, data, error }` の封筒形式で統一する。
- 1ファイル 800 行以内、関数は責務を1つに。
- コメントは日本語で、なぜそうするか（意図）を書く。

## API 仕様
| メソッド | パス | 用途 |
|----------|------|------|
| GET | `/api/reservations?date=&status=` | 予約一覧（絞り込み可） |
| POST | `/api/reservations` | 予約作成 |
| PATCH | `/api/reservations/[id]` | ステータス更新（confirmed/cancelled） |
| DELETE | `/api/reservations/[id]` | 予約削除 |

## 開発コマンド
```bash
npm install
npm run dev     # 開発サーバ（http://localhost:3000）
npm run build   # 本番ビルド
npm run start   # 本番起動
```

## 応答言語
- このプロジェクトでのやり取りは日本語で行う。

## README 記載ルール
README には必ず以下を含める:
1. アプリの概要とスクリーンショット
2. 主な機能一覧
3. 技術スタック
4. ローカル起動手順
5. デプロイ済みURL（Vercel）
6. 工夫した点 / 学んだこと
