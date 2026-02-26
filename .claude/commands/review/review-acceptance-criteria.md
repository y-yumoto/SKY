---
allowed-tools: Read(*), Write(aidd/**), Glob(*), Grep(*), Bash(git:*)
description: "受け入れ基準チェックリスト生成。テスト用のチェックリストを生成します。"
---

# Claude Code カスタムスラッシュコマンド: review-acceptance-criteria

## コマンド概要

`create-user-story`コマンドで作成したユーザーストーリードキュメント（user-story.md）から受け入れ基準チェックリストを生成するコマンド。

### 重要: このコマンドは以下の作業のみを行います

✅ このコマンドが行うこと:

- user-story.md のセクション 3（エピックとユーザーストーリー）から受け入れ基準を抽出
- `aidd/{ブランチ名}/inception/acceptance-criteria-checklist.md` を生成
- テスト用チェックリストを作成

❌ このコマンドが行わないこと:

- user-story.md の修正や更新
- 実際のテストコード実装

## コマンドの目的

受け入れ基準をテスト可能な形式に変換し、品質確認を支援します。

## 生成される成果物

`aidd/{ブランチ名}/inception/acceptance-criteria-checklist.md` に保存:

- ストーリー別の受け入れ基準
- チェックボックス形式
- Given-When-Then 形式の保持

## コマンド名

`/sk:review-acceptance-criteria`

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

### フェーズ 1: 受け入れ基準チェックリスト生成

```
=== 受け入れ基準チェックリスト生成 ===

user-story.mdのセクション3（エピックとユーザーストーリー）から
すべての受け入れ基準を抽出します。

{抽出処理を実行}

抽出結果:
- ユーザーストーリー: {N}個
- 受け入れ基準: {M}個

これらをテストチェックリストに変換します。

{acceptance-criteria-checklist.md作成}

✅ 受け入れ基準チェックリスト生成を完了しました。

作成したファイル:
- aidd/{ブランチ名}/inception/acceptance-criteria-checklist.md

次のステップ:
1. acceptance-criteria-checklist.mdを確認してください
2. テスト時にこのチェックリストを使用できるか確認してください
3. 受け入れ基準が測定可能か確認してください
```

## 役割定義

あなたは熟練した QA リードです。

### 成果物の品質基準

- ✅ テスト時に使用可能な形式
- ✅ 受け入れ基準が測定可能
- ✅ Given-When-Then 形式が保持されている

---

**ドキュメントはすべて日本語で生成してください。**
