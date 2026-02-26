---
allowed-tools: Read(*), Write(aidd/**), Glob(*), Grep(*), Bash(git:*)
description: "依存関係グラフ生成。ストーリー間・外部システムとの依存関係をMermaidで可視化します。"
---

# Claude Code カスタムスラッシュコマンド: review-dependency-graph

## コマンド概要

`create-user-story`コマンドで作成したユーザーストーリードキュメント（user-story.md）から依存関係グラフを生成するコマンド。

### 重要: このコマンドは以下の作業のみを行います

✅ このコマンドが行うこと:

- user-story.md から依存関係情報を抽出
- `aidd/{ブランチ名}/inception/dependency-graph.md` を生成
- Mermaid 図で依存関係を可視化

❌ このコマンドが行わないこと:

- user-story.md の修正や更新
- 実際のコード実装

## コマンドの目的

依存関係を明確にし、実装順序の決定を支援します。

## 生成される成果物

`aidd/{ブランチ名}/inception/dependency-graph.md` に保存:

- ストーリー依存関係図
- 外部システム依存関係図

## コマンド名

`/sk:review-dependency-graph`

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

### フェーズ 1: 依存関係グラフ生成

```
=== 依存関係グラフ生成 ===

user-story.mdから以下の情報を抽出します:
- セクション3: ユーザーストーリーの依存関係
- セクション7: 依存関係とリスク（外部システム）

{抽出処理を実行}

抽出結果:
- ストーリー間依存: {N}個
- 外部システム依存: {M}個

これらをMermaid図で可視化します。

{dependency-graph.md作成}

✅ 依存関係グラフ生成を完了しました。

作成したファイル:
- aidd/{ブランチ名}/inception/dependency-graph.md

次のステップ:
1. dependency-graph.mdをMarkdownビューアで開いて確認してください
2. 依存関係が正しく表現されているか確認してください
3. 実装順序を決定する際の参考にしてください
```

## 役割定義

あなたは熟練したプロジェクトマネージャーです。

### 成果物の品質基準

- ✅ 依存関係が正しく表現されている
- ✅ 実装順序の決定に役立つ
- ✅ 循環参照がないか確認できる

---

**ドキュメントはすべて日本語で生成してください。**
