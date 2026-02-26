# 📱 モバイルアプリ エミュレーター

ミニアプリの動作確認用ランチャー。モバイルアプリ（WebView）の動作をエミュレートし、Authorizationヘッダー付きでミニアプリにアクセスする。

## 仕組み

```
ブラウザ → サポートアプリ（プロキシ） → ミニアプリ
                    ↓
           Authorization: Bearer xxx
           ヘッダーを付与
```

通常のブラウザではページ遷移時にカスタムヘッダーを付与できないため、サポートアプリがプロキシとしてリクエストを代行する。

## 起動方法

### 1. ミニアプリを起動（別ターミナル）

```bash
cd /workspaces/aidd-hans-on
npm install
npm run dev
```

### 2. サポートアプリを起動

```bash
cd /workspaces/aidd-hans-on/support-app
npm install

# 環境変数ファイルを作成
cp .env.example .env
# .env を編集して TEST_TOKEN を設定

# 起動
node --env-file=.env src/index.js
```

### 3. ブラウザでアクセス

Codespacesの「PORTS」タブでポート3001を開く、または：

http://localhost:3001

## 環境変数

| 変数名 | 説明 | デフォルト |
|--------|------|-----------|
| `TEST_TOKEN` | ミニアプリに渡すJWTトークン | （必須） |
| `MINI_APP_URL` | ミニアプリのURL | `http://localhost:3000` |
| `PORT` | サポートアプリのポート | `3001` |

## 機能

- **ミニアプリを開く**: プロキシ経由でAuthorizationヘッダー付きでミニアプリにアクセス
- **APIテスト**: `/api/me` をプロキシ経由で呼び出し、結果を表示

## エンドポイント

| パス | 説明 |
|------|------|
| `/` | ランチャーUI |
| `/proxy?path=/xxx` | HTMLプロキシ（リンク書き換え付き） |
| `/api-proxy/*` | APIプロキシ |
| `/api/token` | トークン情報取得 |
| `/health` | ヘルスチェック |

## Docker での起動（ローカル環境向け）

ローカル環境ではDockerでも起動できます：

```bash
cd support-app
TEST_TOKEN="your-token" MINI_APP_URL="http://host.docker.internal:3000" docker-compose up --build
```

※ GitHub Codespacesでは認証の問題があるため、Node.js直接起動を推奨
