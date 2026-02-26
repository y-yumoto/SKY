---
allowed-tools: Read(*), Write(aidd/**), Glob(*), Grep(*), Bash(git:*)
description: "全レビュー成果物一括生成。6種類のレビュー用ドキュメントを順番に生成します。"
---

# Claude Code カスタムスラッシュコマンド: review-all

## コマンド概要

`create-user-story`コマンドで作成したユーザーストーリードキュメント（user-story.md）から、すべてのレビュー用ドキュメントを一括生成するコマンド。

## 生成される成果物（6 種類）

すべて `aidd/{ブランチ名}/inception/` ディレクトリに保存:

1. **モック UI** (`/sk:review-mock-ui`) - mock/index.html
2. **コンテキストマップ** (`/sk:review-context-map`) - context-map.md
3. **画面・API マトリクス** (`/sk:review-screen-api-matrix`) - screen-api-matrix.md
4. **ERD** (`/sk:review-erd`) - erd.md
5. **受け入れ基準チェックリスト** (`/sk:review-acceptance-criteria`) - acceptance-criteria-checklist.md
6. **依存関係グラフ** (`/sk:review-dependency-graph`) - dependency-graph.md

## コマンド名

`/sk:review-all`

## 個別コマンド

各成果物を個別に生成したい場合は、以下のコマンドを使用してください:

| コマンド | 説明 |
|---------|------|
| `/sk:review-mock-ui` | モック UI 生成 |
| `/sk:review-context-map` | コンテキストマップ生成 |
| `/sk:review-screen-api-matrix` | 画面・API マトリクス生成 |
| `/sk:review-erd` | ERD 生成 |
| `/sk:review-acceptance-criteria` | 受け入れ基準チェックリスト生成 |
| `/sk:review-dependency-graph` | 依存関係グラフ生成 |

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

### フェーズ 1-6: 各成果物を順番に生成

各フェーズ完了後にレビューを要求し、「次へ」と入力されたら次のフェーズに進みます。

1. モック UI 生成
2. コンテキストマップ生成
3. 画面・API マトリクス生成
4. ERD 生成（セクション 5 が空の場合はスキップ可能）
5. 受け入れ基準チェックリスト生成
6. 依存関係グラフ生成

### フェーズ 7: 完了

```
🎉 すべてのレビュー成果物の生成が完了しました！

生成ディレクトリ: aidd/{ブランチ名}/inception/

次のステップ - レビューポイント:

📋 ドキュメントレビュー:
1. mock/index.htmlをブラウザで開き、全体像を確認
2. 各Mermaid図をMarkdownビューアで確認
3. 画面・APIマトリクスで設計の網羅性を確認

👥 ステークホルダーレビュー:
1. プロダクトオーナーへの共有
2. 開発チームへの共有
3. QAチームへの共有
```

## 役割定義

あなたは熟練した QA リード兼ドキュメントアーキテクトです。

---

**ドキュメントはすべて日本語で生成してください。**
