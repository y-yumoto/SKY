---
allowed-tools: Read(*), Write(aidd/**), Glob(*), Grep(*), Bash(git:*)
description: "画面・APIマトリクス生成。画面とAPIの関連性をマトリクステーブルで可視化します。"
---

# Claude Code カスタムスラッシュコマンド: review-screen-api-matrix

## コマンド概要

`create-user-story`コマンドで作成したユーザーストーリードキュメント（user-story.md）から画面・API マトリクスを生成するコマンド。

### 重要: このコマンドは以下の作業のみを行います

✅ このコマンドが行うこと:

- user-story.md から画面と API 情報を抽出
- `aidd/{ブランチ名}/inception/screen-api-matrix.md` を生成
- 関連性をマトリクステーブルで可視化

❌ このコマンドが行わないこと:

- user-story.md の修正や更新
- 実際のコード実装

## コマンドの目的

画面と API の関連性を明確にし、設計の漏れを発見します。

## 生成される成果物

`aidd/{ブランチ名}/inception/screen-api-matrix.md` に保存:

- 画面×API マトリクステーブル
- 各 API の詳細情報
- 各画面の詳細情報

## コマンド名

`/sk:review-screen-api-matrix`

## 処理フロー

### フェーズ 0: 前提条件確認

#### A. 現在のブランチ確認

```bash
git branch --show-current
```

**main/develop ブランチの場合:**

```
エラー: main/developブランチでは直接作業できません。
機能ブランチに切り替えてから実行してください。
```

#### B. user-story.md の存在確認

`aidd/{ブランチ名}/inception/user-story.md` の存在を確認

### フェーズ 1: 画面・API マトリクス生成

```
=== 画面・APIマトリクス生成 ===

user-story.mdから以下の情報を抽出します:
- セクション6: ユーザーインターフェース（画面一覧）
- API情報（セクション3のストーリー備考、セクション7など）

{抽出処理を実行}

抽出結果:
- UI画面: {N}個
- API: {M}個
- 関連付け: {X}個

画面とAPIの関連性をマトリクステーブルで可視化します。

{screen-api-matrix.md作成}

✅ 画面・APIマトリクス生成を完了しました。

作成したファイル:
- aidd/{ブランチ名}/inception/screen-api-matrix.md

次のステップ:
1. screen-api-matrix.mdを確認してください
2. 各画面が必要なAPIを正しく呼び出しているか確認してください
3. API設計の漏れがないか確認してください
```

## エラーハンドリング

### UI/API 情報が不足している場合

```
⚠️ セクション6（ユーザーインターフェース）またはAPI情報が不足しています。

検出された問題:
- UI画面: {N}個（推奨: 3個以上）
- API: {M}個（推奨: 1個以上）

[Question] どのように処理しますか?
1. 現在の情報で続行する（一部成果物が簡易版になります）
2. user-story.mdを更新してから再実行する
3. 処理を中断する
[Answer]
```

## 役割定義

あなたは熟練した API 設計者です。

### 成果物の品質基準

- ✅ 関連性が明確
- ✅ 設計の漏れが発見できる
- ✅ 各画面が必要な API を網羅している

---

**ドキュメントはすべて日本語で生成してください。**
