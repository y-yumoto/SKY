# AI駆動開発ハンズオン テンプレートアプリ

AI駆動開発ハンズオン用のNext.jsテンプレートアプリケーションです。
Auth0を使用したJWT認証機能が実装されています。

## 技術スタック

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- jose (JWT検証)

## セットアップ

```bash
# 依存関係のインストール
npm install

# 環境変数の設定
cp .env.example .env

# DEV_AUTO_TOKENを設定（support-app/.envのTEST_TOKENを使用）
# .envファイルを編集して、DEV_AUTO_TOKENにトークンを設定してください

# 開発サーバーの起動
npm run dev
```

ブラウザで http://localhost:3000 にアクセスすると、トークンが自動的に適用され、ユーザー情報が表示されます。

## 環境変数

| 変数名 | 説明 | デフォルト値 |
|--------|------|-------------|
| `NEXT_PUBLIC_APP_ENV` | アプリケーション環境（`dev`/`stg`/`prd`） | `dev` |
| `AUTH0_DOMAIN` | Auth0ドメイン | `dev-skylark.us.auth0.com` |
| `AUTH0_ISSUER` | JWTのissuer | `https://login-dev.skylark-app.net/` |
| `DEV_AUTO_TOKEN` | **[推奨]** 開発環境で自動的に使用するJWTトークン | (空) |
| `NEXT_PUBLIC_ENABLE_TEST_AUTH` | テスト認証モード（JWT検証スキップ） | `false` |

## 認証フロー

### 本番環境
1. クライアントがJWTトークンを送信（Authorization headerまたはCookie）
2. ミドルウェアがトークンを抽出
3. Auth0のJWKSから公開鍵を取得
4. JWT署名を検証
5. 検証成功時、`x-user-id`、`x-user-email`、`x-token-exp`ヘッダーを設定してリクエストを転送

### 開発環境（DEV_AUTO_TOKEN使用時）
1. クライアントがトークンなしでリクエスト
2. ミドルウェアが`DEV_AUTO_TOKEN`をフォールバックとして使用
3. Auth0のJWKSから公開鍵を取得
4. JWT署名を検証（本番と同じフロー）
5. 検証成功時、ユーザー情報をヘッダーに設定

**トークン優先順位**: Authorization header > Cookie > `DEV_AUTO_TOKEN`

## API エンドポイント

### GET /api/me

認証済みユーザーの情報を取得します。

**リクエスト:**
```bash
curl -H "Authorization: Bearer <JWT_TOKEN>" http://localhost:3000/api/me
```

**レスポンス:**
```json
{
  "success": true,
  "data": {
    "userId": "auth0|xxxxx",
    "email": "user@example.com",
    "tokenExpiration": 1771900526
  }
}
```

`tokenExpiration`はUnixタイムスタンプ（秒）です。

## ディレクトリ構成

```
src/
├── app/
│   ├── layout.tsx           # ルートレイアウト
│   ├── page.tsx             # トップページ
│   ├── globals.css          # グローバルスタイル
│   ├── unauthorized/
│   │   └── page.tsx         # 未認証ページ
│   └── api/
│       └── me/
│           └── route.ts     # ユーザー情報API
├── lib/
│   ├── jwt-utils.ts         # JWT検証ユーティリティ
│   └── middleware-utils.ts  # ミドルウェアヘルパー
├── config/
│   └── constants.ts         # 定数定義
├── types/
│   └── auth.ts              # 認証関連型定義
└── middleware.ts            # 認証ミドルウェア
```

## 開発方法

### 推奨: トークン自動注入を使用（DEV_AUTO_TOKEN）

開発環境では、`.env`に`DEV_AUTO_TOKEN`を設定することで、ブラウザから直接アクセスできます。

**設定手順:**

1. `.env`ファイルに`DEV_AUTO_TOKEN`を設定
   ```bash
   # .envに追加（support-app/.envのTEST_TOKENと同じ値を使用）
   DEV_AUTO_TOKEN=eyJhbGci...
   ```

2. サーバーを起動
   ```bash
   npm run dev
   ```

3. ブラウザでアクセス
   ```
   http://localhost:3000
   ```
   トークンなしでアクセスしても、自動的に`DEV_AUTO_TOKEN`が使用されます。

**特徴:**
- ✅ ブラウザから直接アクセス可能（support-app不要）
- ✅ 実際のJWT検証が行われる（本番と同じフロー）
- ✅ トークンの有効期限チェックあり
- ⚠️ トークンが期限切れの場合は更新が必要

### 代替方法: テスト認証モード

JWT検証をスキップして、すぐに動作確認したい場合に使用します。

```bash
# .envで設定
NEXT_PUBLIC_ENABLE_TEST_AUTH=true

# サーバーを起動
npm run dev
```

この場合、JWT検証はスキップされ、テストユーザー（`test-user-dev`）として認証されます。

## 参考: サポートアプリ（モバイルエミュレーター）

モバイルアプリのWebViewをエミュレートするサポートアプリが `support-app/` に用意されていますが、**通常の開発では`DEV_AUTO_TOKEN`を使用すれば不要です**。

詳細は [support-app/README.md](./support-app/README.md) を参照してください。
