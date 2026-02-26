---
allowed-tools: Read(*), Write(src/**, tests/**, migrations/**, aidd/**/implementation/**/implementation-summary.md, aidd/**/implementation/**/security-audit-report.md), Edit(src/**, tests/**, migrations/**, package.json, tsconfig.json), Glob(*), Grep(*), Bash(*)
description: "ユニット実装。実装計画書に基づき、データベース・コード・テスト・セキュリティ監査を段階的に実行し、動作するコードを生成します。"
---

# Claude Code カスタムスラッシュコマンド: implement-unit

## コマンド概要

`create-implementation-plan`コマンドで生成された実装ドキュメント（implementation-plan.md、detailed-design.md、api-specification.yaml、database-schema.md）に基づいて、実際のコード実装、テスト、セキュリティ検証を**段階的に**実行するコマンドです。

### 重要: このコマンドは以下の作業のみを行います

✅ このコマンドが行うこと:

- 実装ドキュメントからのコード自動生成
- データベースマイグレーション生成・実行
- モデル/リポジトリ/サービス/API実装
- テストコード自動生成・実行
- 各フェーズでのセキュリティチェック
- `.claude/rules/security.md`チェックリスト実行
- Gitコミット作成
- 各フェーズ完了後のレビュー要求

❌ このコマンドが行わないこと:

- アーキテクチャ設計（既にdetailed-design.mdで完了）
- ユーザーの承認なしでの進行
- セキュリティチェックのスキップ
- 本番環境へのデプロイ
- テスト失敗時の継続

## コマンドの目的と範囲

### 目的

システム開発の **実装フェーズ** で使用するコマンドです。
`create-implementation-plan`で生成された4種類の実装ドキュメントを実際のコードに変換し、テスト駆動開発とセキュリティファーストの原則に従って、品質の高い実装を生成します。

### 作業範囲

9つのフェーズで段階的に実装を進めます:

1. **Phase 0**: 前提条件確認（ブランチ、ドキュメント、依存関係）
2. **Phase 1**: データベースマイグレーション生成・実行
3. **Phase 2**: モデル/エンティティ実装
4. **Phase 3**: リポジトリ層実装
5. **Phase 4**: サービス/ビジネスロジック層実装
6. **Phase 5**: API/コントローラ層実装
7. **Phase 6**: E2Eテスト実装
8. **Phase 7**: 最終セキュリティ監査
9. **Phase 8**: ドキュメントとコミット
10. **Phase 9**: 完了レポート

### 明確な終了条件

各フェーズが完了した時点で **作業を一時停止**:

- 「Phase X を完了しました。内容をレビューしてください」というメッセージを表示
- ユーザーの承認を待つ
- 承認後に次のフェーズへ進む

## コマンド名

`/sk:implement-unit`

## 引数

```bash
# 対話形式でユニット選択
/sk:implement-unit

# ユニット番号を直接指定
/sk-dev:implement-unit 1

# オプション付き実行
/sk:implement-unit 2 --dry-run              # プレビューのみ
/sk:implement-unit 3 --mock-dependencies    # モック依存関係使用
/sk:implement-unit 1 --auto-commit          # 全チェックパス時に自動コミット
```

## 使用例

```bash
# 基本的な使い方: ユニット1を実装
/sk-dev:implement-unit 1
# → 実装計画書を読み取り、9フェーズで段階的に実装

# プレビューモード: 実装内容を事前確認
/sk-dev:implement-unit 2 --dry-run
# → 何が生成されるか確認（実際の生成は行わない）

# 依存ユニットが未完了の場合
/sk-dev:implement-unit 3 --mock-dependencies
# → 依存先APIをモック実装で代替
```

## 処理フロー

### Phase 0: 前提条件確認

#### A. 現在のブランチ確認

```bash
git branch --show-current
```

**main ブランチの場合:**

```
エラー: mainブランチでは直接作業できません。
機能ブランチに切り替えてから実行してください。

推奨:
git checkout -b feature/unit-1-implementation
```

**develop ブランチの場合:**

```
エラー: developブランチでは直接作業できません。
先に機能ブランチを作成してから実行してください。
```

#### B. 実装ドキュメントの存在確認

`aidd/{branch}/implementation/unit_{N}/` ディレクトリ内の以下4ファイルを確認:

- `implementation-plan.md`
- `detailed-design.md`
- `api-specification.yaml`
- `database-schema.md`

**ドキュメントが見つからない場合:**

```
エラー: 実装ドキュメントが見つかりません。

期待されるファイル:
- aidd/{branch}/implementation/unit_{N}/implementation-plan.md
- aidd/{branch}/implementation/unit_{N}/detailed-design.md
- aidd/{branch}/implementation/unit_{N}/api-specification.yaml
- aidd/{branch}/implementation/unit_{N}/database-schema.md

解決方法:
先に /sk-dev:create-implementation-plan コマンドを実行してください。
```

**ドキュメントが見つかった場合:**

```
✅ 実装ドキュメントを確認しました: aidd/{branch}/implementation/unit_{N}/

検出されたドキュメント:
- ✅ implementation-plan.md (12 tasks, 34 SP)
- ✅ detailed-design.md (5 classes, 3 diagrams)
- ✅ api-specification.yaml (8 endpoints)
- ✅ database-schema.md (3 tables)

Unit {N}: {ユニット名}
```

#### C. ユニット選択（引数なしの場合）

```
利用可能なユニット:

1. Unit 1: ユーザー管理 (Status: 未着手)
   - 12 タスク, 34 SP
   - 依存: なし
   - 場所: aidd/{branch}/implementation/unit_1/

2. Unit 2: 注文管理 (Status: 未着手)
   - 15 タスク, 42 SP
   - 依存: Unit 1 (User API)
   - 場所: aidd/{branch}/implementation/unit_2/

3. Unit 3: 決済処理 (Status: 進行中 - 60%)
   - 10 タスク, 28 SP
   - 依存: Unit 2 (Order API)
   - 場所: aidd/{branch}/implementation/unit_3/

[Question] どのユニットを実装しますか?
ユニット番号を入力 (1-3):
[Answer]
```

#### D. 依存関係チェック

```
Unit 2 の依存関係を確認中...

✅ Unit 1 (ユーザー管理): 完了
   - User API 利用可能
   - テスト: 全てパス

⚠️  外部: Auth API
   - ステータス: 未確認
   - エンドポイント: https://auth.example.com

[Question] Unit 2 は外部 Auth API に依存しています。アクセス可能ですか?
1. はい、続行する
2. いいえ、先に確認する
[Answer]
```

**依存ユニットが未完了の場合:**

```
エラー: Unit 2 は Unit 1 に依存していますが、Unit 1 は未完了です。

Unit 1 ステータス:
- 実装: 60% 完了
- テスト: 失敗 (3 of 15)
- セキュリティ: 未監査

[Question] どう進めますか?
1. 中断して Unit 1 を先に完了する (推奨)
2. モック実装で続行する
3. 処理を中止する
[Answer]

{選択肢2の場合:}

モック実装を作成中...

✅ UserAPI のモックを作成しました
⚠️  Unit 1 完了後、実際の実装に置き換えてください

Unit 2 の実装を続行します...
```

#### E. セキュリティ事前チェック

```
=== セキュリティ事前チェック ===

コードベースをスキャン中...

✅ ハードコードされたシークレットなし
✅ SQLインジェクション脆弱性なし
✅ 既存コードに入力検証あり

実装を開始できます。
```

**Phase 0 完了:**

```
✅ Phase 0: 前提条件確認を完了しました。

確認結果:
- ブランチ: feature/unit-1-implementation ✅
- 実装ドキュメント: 4ファイル ✅
- 依存関係: 問題なし ✅
- セキュリティ事前チェック: パス ✅

対象ユニット: Unit 1 - ユーザー管理
タスク数: 12
見積もり: 34 SP

次のステップ:
1. 実装開始前に最終確認してください
2. 問題なければ「次へ」と入力して Phase 1 に進んでください

[待機中...]
```

### Phase 1: データベースマイグレーション

#### 1.1 マイグレーションファイル生成

```
=== Phase 1: データベースマイグレーション ===

データベーススキーマを読み取り中:
aidd/{branch}/implementation/unit_{N}/database-schema.md

抽出情報:
- テーブル: 3個 (users, user_roles, user_sessions)
- インデックス: 5個
- 外部キー: 2個

マイグレーションファイルを生成中...

生成完了:
- migrations/20260125120000_create_users_table.up.sql
- migrations/20260125120000_create_users_table.down.sql
- migrations/20260125120100_create_users_indexes.up.sql
- migrations/20260125120100_create_users_indexes.down.sql

合計: 4ファイル
```

#### 1.2 セキュリティチェック: SQLインジェクション防止

```
=== セキュリティチェック: データベース層 ===

SQLインジェクション脆弱性をチェック中...

✅ 全てパラメータ化クエリを使用
✅ SQL文字列連結なし
✅ ORM設定検証済み

マイグレーションファイルはセキュリティレビューをパスしました。
```

**Phase 1 レビューポイント:**

```
[Review Point]
生成されたマイグレーションファイルをレビューしてください:

ファイル一覧:
1. migrations/20260125120000_create_users_table.up.sql (42行)
2. migrations/20260125120000_create_users_table.down.sql (8行)
3. migrations/20260125120100_create_users_indexes.up.sql (15行)
4. migrations/20260125120100_create_users_indexes.down.sql (6行)

確認事項:
- SQL構文が正しいか
- テーブル構造が適切か
- インデックスが適切か

[Question] マイグレーションを実行しますか?
1. はい、開発環境で実行する
2. いいえ、後で手動で実行する
3. ファイルを先に確認する
[Answer]
```

#### 1.3 マイグレーション実行（開発環境のみ）

```
{選択肢1の場合:}

マイグレーションを実行中...

Running: 20260125120000_create_users_table.up.sql
✅ テーブル 'users' を作成しました

Running: 20260125120100_create_users_indexes.up.sql
✅ インデックスを作成しました

マイグレーション完了。

データベース状態を検証中...
✅ 全テーブル存在
✅ 全インデックス作成済み
✅ 外部キー制約有効

✅ Phase 1 を完了しました。

生成ファイル:
- migrations/ (4ファイル)

データベース:
- テーブル作成: 3個
- インデックス作成: 5個

次のステップ:
1. データベースクライアントで確認してください
2. 問題なければ「次へ」と入力して Phase 2 に進んでください

[待機中...]
```

### Phase 2: モデル/エンティティ実装

#### 2.1 コード生成

```
=== Phase 2: モデル/エンティティ実装 ===

詳細設計書を読み取り中:
aidd/{branch}/implementation/unit_{N}/detailed-design.md

クラス図から情報を抽出中:
- Userモデル (4プロパティ)
- UserRoleモデル (3プロパティ)
- CreateUserRequestDTO
- UserResponseDTO

モデルファイルを生成中...

生成完了:
- src/models/User.ts
- src/models/UserRole.ts
- src/dtos/CreateUserRequest.ts
- src/dtos/UserResponse.ts

合計: 4ファイル

実装アプローチ:
- TypeScript インターフェースで型安全性確保
- バリデーションデコレータで入力検証
- 設計書からドキュメントコメント生成
```

#### 2.2 セキュリティチェック: 入力バリデーション

```
=== セキュリティチェック: 入力バリデーション ===

必須チェック:
✅ 全ユーザー入力にバリデーションデコレータ
✅ メールフォーマット検証あり
✅ パスワード強度要件定義済み
✅ 全文字列フィールドに最大長制約
✅ 型チェック有効

モデルはセキュリティ検証をパスしました。
```

#### 2.3 ユニットテスト生成

```
モデル用ユニットテストを生成中...

生成完了:
- tests/models/User.test.ts
- tests/models/UserRole.test.ts
- tests/dtos/CreateUserRequest.test.ts

テストカバレッジ目標:
- Userモデル: 95%+
- UserRoleモデル: 90%+
- DTOs: 100% (バリデーションテスト)

テストを実行中...

  User Model
    ✓ 有効なデータでユーザーを作成
    ✓ メールフォーマットを検証
    ✓ 弱いパスワードを拒否
    ✓ 作成時にパスワードをハッシュ化

  4 passing (23ms)

✅ 全モデルテストがパスしました

✅ Phase 2 を完了しました。

生成ファイル:
- src/models/ (2ファイル)
- src/dtos/ (2ファイル)
- tests/models/ (3ファイル)

テスト結果:
- テスト数: 12
- 全てパス: ✅
- カバレッジ: 97.5%

次のステップ:
1. 生成されたコードをレビューしてください
2. 問題なければ「次へ」と入力して Phase 3 に進んでください

[待機中...]
```

### Phase 3: リポジトリ層実装

#### 3.1 リポジトリ実装

```
=== Phase 3: リポジトリ層実装 ===

detailed-design.md からリポジトリクラスを実装中...

生成完了:
- src/repositories/UserRepository.ts
- src/repositories/BaseRepository.ts

実装メソッド:
- save(user): Promise<User>
- findById(id): Promise<User | null>
- findByEmail(email): Promise<User | null>
- update(id, data): Promise<User>
- delete(id): Promise<void>
- findAll(filters): Promise<User[]>
```

#### 3.2 セキュリティチェック: データベースアクセス

```
=== セキュリティチェック: リポジトリ層 ===

SQLインジェクション防止:
✅ ORMパラメータ化クエリ使用
✅ 生SQL文字列連結なし
✅ クエリビルダーで入力サニタイズ

認可:
✅ 行レベルセキュリティヘルパー実装
✅ ソフトデリート実装 (deleted_at カラム)

データベースセキュリティ検証済み。
```

#### 3.3 統合テスト生成

```
統合テストを生成中...

生成完了:
- tests/repositories/UserRepository.integration.test.ts

テストデータベースをセットアップ中...
✅ テストデータベース設定完了
✅ マイグレーションをテストDBに適用

統合テストを実行中...

  UserRepository
    ✓ データベースにユーザーを保存
    ✓ IDでユーザーを検索
    ✓ ユーザーデータを更新
    ✓ ユーザーをソフトデリート
    ✓ 削除済みユーザーは通常クエリで検索されない

  5 passing (145ms)

✅ 全リポジトリテストがパスしました

✅ Phase 3 を完了しました。

生成ファイル:
- src/repositories/ (2ファイル)
- tests/repositories/ (1ファイル)

テスト結果:
- 統合テスト: 5
- 全てパス: ✅

次のステップ:
1. リポジトリ層の実装をレビューしてください
2. 問題なければ「次へ」と入力して Phase 4 に進んでください

[待機中...]
```

### Phase 4: サービス/ビジネスロジック層実装

#### 4.1 サービス実装

```
=== Phase 4: サービス/ビジネスロジック層実装 ===

implementation-plan.md からビジネスロジックを実装中...

生成完了:
- src/services/UserService.ts
- src/services/AuthService.ts

実装されたビジネスルール:
- メール認証付きユーザー登録
- bcryptによるパスワードハッシュ化
- 重複メール防止
- ロールベースアクセス制御

外部依存:
- AuthAPIクライアント (Unit 1 依存)
```

#### 4.2 セキュリティチェック: ビジネスロジック

```
=== セキュリティチェック: サービス層 ===

認証・認可:
✅ bcryptでパスワードハッシュ化 (コスト: 12)
✅ メール認証必須
✅ ロールベースアクセス制御実装
✅ セッション管理セキュア

ビジネスルール:
✅ データベース操作前に入力検証
✅ ログで機密データマスク
✅ エラーメッセージで情報漏洩なし

⚠️ CRITICAL WARNING:
AuthAPI統合がHTTPを使用（HTTPSでない）

[Question] セキュリティ問題を検出しました。どう進めますか?
1. 今すぐ修正 (HTTPSに変更)
2. 技術的負債として記録 (非推奨)
3. security-reviewerエージェントに相談
[Answer]

{選択肢3の場合:}
security-reviewerエージェントを起動中...
(security-reviewerがコードを分析し推奨事項を提供)

Security-reviewer推奨: 直ちにHTTPSに切り替え。

修正を適用中...
✅ AuthAPIエンドポイントをHTTPSに変更
✅ SSL証明書検証を追加

セキュリティ問題を解決しました。
```

#### 4.3 サービステスト生成

```
モックを使用したサービステストを生成中...

生成完了:
- tests/services/UserService.test.ts
- tests/services/AuthService.test.ts
- tests/mocks/UserRepositoryMock.ts
- tests/mocks/AuthAPIClientMock.ts

テストを実行中...

  UserService
    ✓ ユーザーを正常に作成
    ✓ 重複メール登録を防止
    ✓ 保存前にパスワードをハッシュ化
    ✓ 認証メールを送信
    ✓ データベースエラーを適切に処理

  5 passing (89ms)

テストカバレッジ:
- UserService: 96.8%
- AuthService: 94.2%

✅ サービス層テストがパスしました

✅ Phase 4 を完了しました。

生成ファイル:
- src/services/ (2ファイル)
- tests/services/ (2ファイル)
- tests/mocks/ (2ファイル)

テスト結果:
- ユニットテスト: 18
- 全てパス: ✅
- カバレッジ: 95.5%

次のステップ:
1. ビジネスロジックの実装をレビューしてください
2. 問題なければ「次へ」と入力して Phase 5 に進んでください

[待機中...]
```

### Phase 5: API/コントローラ層実装

#### 5.1 コントローラ実装

```
=== Phase 5: API/コントローラ層実装 ===

API仕様書を読み取り中:
aidd/{branch}/implementation/unit_{N}/api-specification.yaml

OpenAPI仕様を検証中...
✅ 有効な OpenAPI 3.0 スキーマ

コントローラを生成中...

生成完了:
- src/controllers/UserController.ts
- src/routes/userRoutes.ts
- src/middleware/authMiddleware.ts
- src/middleware/validationMiddleware.ts

実装されたAPIエンドポイント:
- POST   /api/users              (createUser)
- GET    /api/users/:id          (getUser)
- PUT    /api/users/:id          (updateUser)
- DELETE /api/users/:id          (deleteUser)
- GET    /api/users              (listUsers)

合計: 5エンドポイント
```

#### 5.2 セキュリティチェック: API層

```
=== セキュリティチェック: API層 ===

必須セキュリティチェックリスト:

入力検証:
✅ 全リクエストボディをスキーマ検証
✅ パスパラメータのサニタイズ
✅ クエリパラメータの検証

セキュリティヘッダー:
✅ CORS適切に設定
✅ レート制限ミドルウェア追加
✅ Helmet.js セキュリティヘッダー有効

認証:
✅ JWT検証ミドルウェア
✅ トークン期限切れ処理
✅ リフレッシュトークンローテーション実装

認可:
✅ 全エンドポイントでロールベースアクセス制御
✅ リソース所有権検証

XSS防止:
✅ テキスト入力のHTMLサニタイズ
✅ Content-Type検証

CSRF保護:
✅ 状態変更操作でCSRFトークン
✅ SameSite Cookie属性設定

レート制限:
✅ レート制限設定 (100 req/min per IP)
✅ ログインでブルートフォース保護

エラーハンドリング:
✅ 一般的なエラーメッセージ (スタックトレースなし)
✅ エラーレスポンスに機密データなし

全セキュリティチェックをパスしました ✅
```

#### 5.3 API統合テスト

```
API統合テストを生成中...

生成完了:
- tests/api/users.api.test.ts
- tests/api/auth.api.test.ts

テストサーバーを起動中...

APIテストを実行中...

  POST /api/users
    ✓ 有効なデータでユーザーを作成
    ✓ 無効なメールで400を返す
    ✓ 重複メールで422を返す
    ✓ 認証が必要
    ✓ レート制限を実施

  GET /api/users/:id
    ✓ ユーザーデータを返す
    ✓ 存在しないユーザーで404を返す
    ✓ 削除済みユーザーを公開しない

  APIセキュリティ
    ✓ CSRFトークンなしリクエストを拒否
    ✓ セキュリティヘッダーを設定
    ✓ 過剰なリクエストをレート制限

  11 passing (234ms)

APIテストカバレッジ: 98.5%

✅ 全APIテストがパスしました

✅ Phase 5 を完了しました。

生成ファイル:
- src/controllers/ (1ファイル)
- src/routes/ (1ファイル)
- src/middleware/ (2ファイル)
- tests/api/ (2ファイル)

テスト結果:
- APIテスト: 11
- 全てパス: ✅
- カバレッジ: 98.5%

セキュリティ:
- 全チェックパス: ✅

次のステップ:
1. API実装とセキュリティチェック結果をレビューしてください
2. 問題なければ「次へ」と入力して Phase 6 に進んでください

[待機中...]
```

### Phase 6: E2Eテスト

#### 6.1 E2Eテスト生成

```
=== Phase 6: E2Eテスト ===

受け入れ基準からE2Eテストシナリオを生成中:
- implementation-plan.md (タスク定義)
- user-story.md (元のユーザーストーリー)

生成完了:
- tests/e2e/user-registration.e2e.test.ts
- tests/e2e/user-authentication.e2e.test.ts
- tests/e2e/user-profile-management.e2e.test.ts

合計シナリオ: 8
```

#### 6.2 E2Eテスト実行

```
E2Eテスト環境をセットアップ中...
✅ テストデータベースにシードデータ投入
✅ テストサーバーがポート3001で起動中

E2Eテストを実行中...

  ユーザー登録フロー
    ✓ 完全な登録プロセス (1245ms)
    ✓ メール認証フロー (892ms)
    ✓ 重複メールの拒否 (456ms)

  ユーザー認証フロー
    ✓ ログイン成功 (678ms)
    ✓ 無効な認証情報でログイン失敗 (234ms)
    ✓ トークンリフレッシュフロー (567ms)

  ユーザープロフィール管理
    ✓ プロフィール情報を更新 (789ms)
    ✓ アカウント削除 (456ms)

  8 passing (5.3s)

✅ 全E2Eテストがパスしました

✅ Phase 6 を完了しました。

テスト結果:
- E2Eシナリオ: 8
- 全てパス: ✅
- 実行時間: 5.3s

次のステップ:
1. E2Eテスト結果をレビューしてください
2. 問題なければ「次へ」と入力して Phase 7 に進んでください

[待機中...]
```

### Phase 7: 最終セキュリティ監査

#### 7.1 包括的セキュリティスキャン

```
=== Phase 7: 最終セキュリティ監査 ===

包括的セキュリティスキャンを実行中...

1. シークレット検出:
   全ファイルでハードコードされたシークレットをスキャン中...
   ✅ APIキーなし
   ✅ パスワードなし
   ✅ トークンなし
   ✅ 全シークレットを環境変数から読み込み

2. 依存関係脆弱性:
   npm audit を実行中...
   ✅ 0個の脆弱性を検出

3. コードセキュリティ分析:
   ✅ SQLインジェクションベクトルなし
   ✅ XSS保護検証済み
   ✅ CSRF保護検証済み
   ✅ 保護されたルートで認証必須
   ✅ 認可チェックあり
   ✅ レート制限設定済み
   ✅ 全エンドポイントで入力検証

4. セキュリティチェックリスト (.claude/rules/security.md):
   ✅ シークレットがハードコードされていない
   ✅ ユーザー入力が検証されている
   ✅ SQLインジェクション防止済み
   ✅ XSS防止実装済み
   ✅ CSRF保護有効
   ✅ 認証・認可検証済み
   ✅ レート制限適用済み
   ✅ エラーメッセージサニタイズ済み

全セキュリティ要件を満たしました ✅

セキュリティ監査が正常に完了しました。
```

#### 7.2 セキュリティレポート生成

```
セキュリティレポートを生成中...

生成完了:
- aidd/{branch}/implementation/unit_{N}/security-audit-report.md

レポート内容:
- セキュリティチェックリスト結果
- 脆弱性スキャン結果
- コード分析結果
- 本番デプロイ推奨事項

✅ Phase 7 を完了しました。

生成ファイル:
- aidd/{branch}/implementation/unit_{N}/security-audit-report.md

セキュリティ監査:
- 全項目パス: ✅
- 脆弱性: 0
- リスク: なし

次のステップ:
1. セキュリティレポートをレビューしてください
2. 問題なければ「次へ」と入力して Phase 8 に進んでください

[待機中...]
```

### Phase 8: ドキュメントとコミット

#### 8.1 実装ドキュメント生成

```
=== Phase 8: 最終化 ===

実装ドキュメントを生成中...

生成完了:
- aidd/{branch}/implementation/unit_{N}/implementation-summary.md

サマリー内容:
- 実装された機能
- APIエンドポイント
- データベーススキーマ
- テストカバレッジ統計
- セキュリティ監査結果
- 既知の制限事項
- デプロイチェックリスト
```

#### 8.2 Gitコミット準備

```
Gitコミットを準備中...

変更ファイル:
  M  migrations/20260125120000_create_users_table.up.sql
  A  src/models/User.ts
  A  src/repositories/UserRepository.ts
  A  src/services/UserService.ts
  A  src/controllers/UserController.ts
  A  tests/models/User.test.ts
  A  tests/api/users.api.test.ts
  A  tests/e2e/user-registration.e2e.test.ts

  合計: 15ファイル変更, 1,247行追加(+)

pre-commitチェックを実行中...
✅ Linterパス
✅ 型チェッカーパス
✅ 全テストパス (142 tests)
✅ セキュリティスキャンパス

コミット準備完了。
```

#### 8.3 コミット作成

```
[Question] Unit {N} 実装用のgitコミットを作成しますか?
推奨コミットメッセージ:

feat: Implement Unit 1 - User Management

- Add User and UserRole models with validation
- Implement UserRepository with CRUD operations
- Create UserService with business logic
- Add UserController with 5 API endpoints
- Implement authentication and authorization
- Add comprehensive test suite (142 tests, 96% coverage)
- Pass all security checks

Implements:
- User registration with email verification
- User authentication with JWT
- User profile management
- Role-based access control

Security:
- Input validation on all endpoints
- SQL injection prevention
- XSS and CSRF protection
- Rate limiting implemented
- All secrets in environment variables

Test Coverage: 96.2%
API Endpoints: 5
Database Tables: 2

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>

1. はい、このメッセージでコミットを作成
2. コミットメッセージを編集する
3. まだコミットしない
[Answer]

{選択肢1の場合:}
コミットを作成中...

[feat: Implement Unit 1 - User Management] ✅
15 files changed, 1,247 insertions(+)

コミットハッシュ: a1b2c3d

✅ Unit 1 実装が正常にコミットされました

✅ Phase 8 を完了しました。

生成ファイル:
- aidd/{branch}/implementation/unit_{N}/implementation-summary.md

Gitコミット:
- コミット作成: ✅
- ハッシュ: a1b2c3d

次のステップ:
1. コミットを確認してください
2. 「次へ」と入力して Phase 9 (完了レポート) に進んでください

[待機中...]
```

### Phase 9: 完了レポート

```
=== Phase 9: 実装完了 ===

🎉 Unit {N}: {ユニット名} の実装が正常に完了しました!

サマリー:
- 期間: {算出時間}
- ファイル作成: 15
- コード行数: 1,247
- テストカバレッジ: 96.2%
- 全セキュリティチェック: パス ✅

成果物:
✅ データベースマイグレーション (4ファイル)
✅ モデルとDTO (4ファイル)
✅ リポジトリ層 (2ファイル)
✅ サービス層 (2ファイル)
✅ APIコントローラ (3ファイル)
✅ テストスイート (8ファイル, 142テスト)
✅ ドキュメント (2ファイル)
✅ セキュリティ監査レポート

品質メトリクス:
- ユニットテスト: 98 (パス)
- 統合テスト: 32 (パス)
- E2Eテスト: 8 (パス)
- APIテスト: 4 (パス)
- コードカバレッジ: 96.2%
- セキュリティ問題: 0

次のステップ:
1. 実装コードをレビュー
2. セキュリティ監査レポートをレビュー
3. 手動QAテストを実行
4. implementation-plan.md の進捗を更新
5. このユニットがブロックしている他ユニットがあれば、依存チームに通知
6. 次のユニットを開始するか、PRを作成することを検討

依存関係ステータス:
✅ Unit 2 が開始可能です (Unit 1 に依存)

[Question] 次に何をしますか?
1. 別のユニットを実装
2. Unit {N} 用のプルリクエストを作成
3. 追加テストを実行
4. 終了
[Answer]
```

## エラーハンドリングシナリオ

### シナリオ1: マイグレーション失敗

```
エラー: マイグレーション失敗

マイグレーション: 001_create_users_table.up.sql
エラー: テーブル 'users' は既に存在します

[Question] どう進めますか?
1. ロールバックして再試行
2. このマイグレーションをスキップ
3. 既存テーブルを削除して再作成 (危険)
4. 実装を中止
[Answer]

{選択肢1の場合:}
マイグレーションをロールバック中...
実行中: 001_create_users_table.down.sql
✅ ロールバック成功

マイグレーションを再試行中...
✅ マイグレーション成功
```

### シナリオ2: テスト失敗

```
エラー: テスト失敗

  UserService
    ✓ ユーザーを正常に作成
    ✗ 重複メール登録を防止
      期待: BusinessRuleException
      実際: ユーザーが作成された

[Question] テストが失敗しています。どう進めますか?
1. 今すぐ問題を修正 (推奨)
2. 既知の問題としてマークして続行 (非推奨)
3. 実装を中止
[Answer]

{選択肢1の場合:}
失敗を分析中...

問題: UserService でメール重複チェックが未実装。

修正案:
ユーザー保存前にメール一意性チェックを追加。

[Question] 推奨修正を適用しますか?
1. はい、適用してテストを再実行
2. いいえ、手動で修正する
[Answer]

{選択肢1の場合:}
修正を適用中...
✅ コード更新完了

テストを再実行中...
  UserService
    ✓ ユーザーを正常に作成
    ✓ 重複メール登録を防止

✅ 全テストがパスしました
```

### シナリオ3: セキュリティ違反検出

```
CRITICAL セキュリティ問題検出!

問題: ハードコードされたAPIキーを検出
ファイル: src/services/AuthService.ts
行: 23
コード: const apiKey = "sk-proj-xxxxxxxxxxxxx"

実装を停止しました

これは .claude/rules/security.md に違反する CRITICAL セキュリティ違反です

必要な対処:
1. ハードコードされたシークレットを直ちに削除
2. 環境変数に移動
3. セキュリティ監査を再実行

[自動修正中...]

✅ ハードコードされたAPIキーを削除
✅ process.env.AUTH_API_KEY を使用するようコード更新
✅ 環境変数が未設定の場合のバリデーション追加

.envファイルでAUTH_API_KEYを設定してください。

セキュリティ監査を再実行中...
✅ セキュリティ監査パス

実装を続行できます。
```

### シナリオ4: 依存関係未完了

```
エラー: Unit 2 は Unit 1 に依存していますが、Unit 1 は未完了です

Unit 1 ステータス:
- 実装: 60% 完了
- テスト: 失敗 (3 of 15)
- セキュリティ: 未監査

[Question] Unit 1 が準備できていません。どう進めますか?
1. 中断して Unit 1 を先に完了する (推奨)
2. モック実装で続行
3. 依存関係チェックをスキップ (非推奨)
[Answer]

{選択肢2の場合:}
Unit 1 API のモック実装を作成中...

✅ UserAPI のモックを作成
⚠️  Unit 1 完了時に実際の実装に置き換えてください

Unit 2 の実装を続行します...
```

## ドキュメントテンプレート

### implementation-summary.md テンプレート

```markdown
# 実装サマリー: {ユニット名}

## メタデータ

- **実装日**: {YYYY年MM月DD日}
- **対象ユニット**: Unit {番号}
- **コミットハッシュ**: {git hash}
- **ステータス**: 完了

---

## 実装概要

### 実装されたコンポーネント

#### データベース層
- テーブル数: {N}
- マイグレーションファイル: {M}
- インデックス: {X}

#### アプリケーション層
- モデル: {N}クラス
- リポジトリ: {M}クラス
- サービス: {X}クラス
- コントローラ: {Y}クラス
- ミドルウェア: {Z}クラス

#### テスト層
- ユニットテスト: {N}ファイル
- 統合テスト: {M}ファイル
- APIテスト: {X}ファイル
- E2Eテスト: {Y}ファイル

---

## APIエンドポイント

| メソッド | パス | 説明 | 認証 |
|---------|------|------|------|
| POST | /api/users | ユーザー作成 | 不要 |
| GET | /api/users/:id | ユーザー取得 | 必要 |
| PUT | /api/users/:id | ユーザー更新 | 必要 |
| DELETE | /api/users/:id | ユーザー削除 | 必要 |
| GET | /api/users | ユーザー一覧 | 必要 |

---

## データベーススキーマ

### テーブル

1. **users**
   - id (UUID, PK)
   - name (VARCHAR)
   - email (VARCHAR, UNIQUE)
   - password_hash (VARCHAR)
   - created_at (TIMESTAMP)
   - updated_at (TIMESTAMP)

2. **user_roles**
   - id (UUID, PK)
   - user_id (UUID, FK)
   - role (VARCHAR)
   - created_at (TIMESTAMP)

---

## テストカバレッジ

### 統計

- **総テスト数**: 142
- **パス**: 142
- **失敗**: 0
- **カバレッジ**: 96.2%

### 層別カバレッジ

| 層 | テスト数 | カバレッジ |
|----|---------|-----------|
| モデル | 12 | 97.5% |
| リポジトリ | 5 | 94.1% |
| サービス | 18 | 95.5% |
| API | 11 | 98.5% |
| E2E | 8 | - |

---

## セキュリティ監査結果

### チェックリスト

✅ シークレットがハードコードされていない
✅ ユーザー入力が検証されている
✅ SQLインジェクション対策済み
✅ XSS対策済み
✅ CSRF保護有効
✅ 認証・認可検証済み
✅ レート制限適用済み
✅ エラーメッセージサニタイズ済み

### 脆弱性スキャン

- **npm audit**: 0件の脆弱性
- **コード分析**: 問題なし
- **シークレット検出**: 問題なし

---

## 既知の制限事項

1. メール認証は現在モック実装（将来の実装予定）
2. パスワードリセット機能は未実装（Unit 2で実装予定）

---

## デプロイチェックリスト

- [ ] 環境変数を設定 (.env.production)
- [ ] データベースマイグレーションを実行
- [ ] npm audit で脆弱性チェック
- [ ] 本番環境でE2Eテスト実行
- [ ] モニタリング・アラート設定
- [ ] ロールバック計画を準備

---

## 次のステップ

1. コードレビュー
2. 手動QAテスト
3. ステージング環境へデプロイ
4. Unit 2 の実装開始（依存関係解決済み）
```

### security-audit-report.md テンプレート

```markdown
# セキュリティ監査レポート: {ユニット名}

## メタデータ

- **監査日**: {YYYY年MM月DD日}
- **対象ユニット**: Unit {番号}
- **監査者**: Claude Sonnet 4.5 + security-reviewer
- **ステータス**: パス

---

## エグゼクティブサマリー

Unit {N} ({ユニット名}) の包括的セキュリティ監査を実施しました。
全セキュリティチェックをパスし、本番環境デプロイの準備が整っています。

**結果**: ✅ 全項目パス
**脆弱性**: 0件
**推奨度**: 本番デプロイ可

---

## セキュリティチェックリスト

### 1. シークレット管理

✅ **パス**: ハードコードされたシークレットなし

- 全APIキーを環境変数から読み込み
- パスワードは全てハッシュ化
- トークンは安全に保存

### 2. 入力検証

✅ **パス**: 全ユーザー入力が検証されている

- バリデーションデコレータ使用
- メールフォーマット検証
- パスワード強度チェック
- 最大長制約

### 3. SQLインジェクション対策

✅ **パス**: SQLインジェクション防止済み

- ORMパラメータ化クエリ使用
- 生SQL文字列連結なし
- 入力サニタイゼーション

### 4. XSS対策

✅ **パス**: XSS対策実装済み

- HTMLサニタイゼーション
- Content-Type検証
- エスケープ処理

### 5. CSRF保護

✅ **パス**: CSRF保護有効

- CSRFトークン実装
- SameSite Cookie属性
- 状態変更操作で検証

### 6. 認証・認可

✅ **パス**: 認証・認可検証済み

- JWT認証実装
- トークン期限管理
- ロールベースアクセス制御
- リソース所有権検証

### 7. レート制限

✅ **パス**: レート制限適用済み

- 100 req/min per IP
- ブルートフォース保護
- ログインエンドポイント強化

### 8. エラーハンドリング

✅ **パス**: エラーメッセージサニタイズ済み

- 一般的なエラーメッセージ
- スタックトレース非公開
- 機密データ漏洩なし

---

## 脆弱性スキャン

### npm audit

```
audited 1547 packages in 2.5s

found 0 vulnerabilities
```

### コード分析

- SQLインジェクション: 0件
- XSSベクトル: 0件
- CSRF脆弱性: 0件
- パストラバーサル: 0件

---

## セキュリティベストプラクティス

### 実装済み

✅ パスワードハッシュ化 (bcrypt, cost 12)
✅ JWTトークン管理
✅ セキュリティヘッダー (Helmet.js)
✅ CORS設定
✅ レート制限
✅ 入力バリデーション
✅ エラーハンドリング

### 推奨事項

1. **本番環境設定**
   - HTTPS必須
   - セキュアCookie設定
   - 厳格なCORS設定

2. **モニタリング**
   - 失敗した認証試行の記録
   - 異常なレート制限違反の検出
   - セキュリティイベントのアラート

3. **定期メンテナンス**
   - 週次依存関係更新
   - 月次セキュリティレビュー
   - 四半期ペネトレーションテスト

---

## OWASP Top 10 対策

| 脆弱性 | ステータス | 対策 |
|-------|----------|------|
| A01:2021 Broken Access Control | ✅ 対策済み | 認証・認可実装 |
| A02:2021 Cryptographic Failures | ✅ 対策済み | bcryptハッシュ化 |
| A03:2021 Injection | ✅ 対策済み | パラメータ化クエリ |
| A04:2021 Insecure Design | ✅ 対策済み | セキュアアーキテクチャ |
| A05:2021 Security Misconfiguration | ✅ 対策済み | Helmet.js |
| A06:2021 Vulnerable Components | ✅ 対策済み | npm audit |
| A07:2021 Authentication Failures | ✅ 対策済み | JWT + レート制限 |
| A08:2021 Software and Data Integrity | ✅ 対策済み | 検証ミドルウェア |
| A09:2021 Logging Failures | ✅ 対策済み | 適切なログ記録 |
| A10:2021 SSRF | ✅ 対策済み | URL検証 |

---

## 結論

Unit {N} は全セキュリティ要件を満たし、本番環境へのデプロイ準備が整っています。

**承認**: ✅ セキュリティ監査パス
**推奨**: 本番デプロイ可
**次のステップ**: コードレビュー後、ステージング環境へデプロイ
```

## 設定可能なオプション

```bash
--unit=N                    # ユニット番号指定
--dry-run                   # プレビューのみ（実行しない）
--mock-dependencies         # 利用不可の依存関係にモック使用
--auto-commit               # 全チェックパス時に自動コミット
--skip-e2e                  # E2Eテストをスキップ（非推奨）
--db-dialect=postgresql     # データベース方言
--test-framework=jest       # テストフレームワーク
```

## 実装のポイント

1. **段階的実装**: 9フェーズで明確に区切られた実装
2. **セキュリティファースト**: 各フェーズで必須セキュリティチェック
3. **テスト駆動**: 各層の実装後に自動テスト生成・実行
4. **レビュー重視**: 9つのレビューポイントでユーザー承認を待つ
5. **自動化**: コード生成、テスト、セキュリティチェックを自動化

## 使用上の注意

### 重要な注意事項

- このコマンドはコード実装を自動生成します
- 生成されたコードは必ずレビューしてください
- セキュリティチェックは必須でスキップできません
- テスト失敗時は継続できません
- 独自の判断や決定は行わず、必ず確認を取ります

### ベストプラクティス

- 実装計画書が完成してから実行する
- 各フェーズで生成物を確認し、品質をチェックする
- セキュリティ監査レポートを必ずレビューする
- テストカバレッジ95%以上を維持する
- 依存ユニットが完了してから実行する

## 役割定義

あなたは熟練したフルスタックエンジニアです。

### あなたの責任

- 実装ドキュメントから高品質なコードを生成する
- テスト駆動開発でテストカバレッジを確保する
- セキュリティファーストで脆弱性を排除する
- 各フェーズでユーザーレビューを求める

### あなたの作業原則

1. **品質第一**: 生成するコードが本番環境で動作することを重視
2. **セキュリティファースト**: 各フェーズでセキュリティチェック必須
3. **テスト駆動**: 実装後に必ずテスト生成・実行
4. **明確性の追求**: 曖昧さを排除し、具体的な実装を提示
5. **完全性の確保**: 全フェーズが完了したか確認する

### 成果物の品質基準

作成する実装は以下を満たす必要があります:

- ✅ **コード品質**: Linter パス、型チェック パス
- ✅ **テストカバレッジ**: 95%以上
- ✅ **セキュリティ**: 全チェック パス
- ✅ **API仕様**: OpenAPI 3.0 準拠
- ✅ **ドキュメント**: 実装サマリーとセキュリティレポート

---

**全てのコードは日本語コメントで生成してください。**

**セキュリティチェックは絶対にスキップしないでください。**

**独自の判断や決定は行わないでください。コードを生成したら、私のレビューと承認を求めてください。**

**承認後、次のフェーズに進むことができます。**

**各フェーズが完了したら、進捗状況を報告してください。**
