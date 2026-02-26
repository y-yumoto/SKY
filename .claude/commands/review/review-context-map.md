---
allowed-tools: Read(*), Write(aidd/**), Glob(*), Grep(*), Bash(git:*)
description: "コンテキストマップ生成。システムコンテキスト、画面遷移、シーケンス図をMermaidで生成します。"
---

# Claude Code カスタムスラッシュコマンド: review-context-map

## コマンド概要

`create-user-story`コマンドで作成したユーザーストーリードキュメント（user-story.md）からコンテキストマップを生成するコマンド。

### 重要: このコマンドは以下の作業のみを行います

✅ このコマンドが行うこと:

- user-story.md からシステム情報を抽出
- `aidd/{ブランチ名}/inception/context-map.md` を生成
- 3 種類の Mermaid 図を作成

❌ このコマンドが行わないこと:

- user-story.md の修正や更新
- 実際のコード実装

## コマンドの目的

システム全体像を視覚的に把握し、レビューを効率化します。

## 生成される成果物

`aidd/{ブランチ名}/inception/context-map.md` に保存:

1. **システムコンテキスト図** - ユーザーと外部システムの関係
2. **画面遷移図** - UI 操作フロー
3. **シーケンス図** - 主要な処理フロー

## コマンド名

`/sk:review-context-map`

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

### フェーズ 1: コンテキストマップ生成

```
=== コンテキストマップ生成 ===

user-story.mdから以下の情報を抽出します:
- セクション1.3: 対象ユーザー
- セクション6: ユーザーインターフェース（画面遷移）
- セクション7: 依存関係とリスク

{抽出処理を実行}

3種類のMermaid図を生成します:
1. システムコンテキスト図
2. 画面遷移図
3. シーケンス図

{context-map.md作成}

✅ コンテキストマップ生成を完了しました。

作成したファイル:
- aidd/{ブランチ名}/inception/context-map.md

次のステップ:
1. context-map.mdをMarkdownビューアで開いて確認してください
2. Mermaid図が正しく表示されることを確認してください
3. システムの全体像が理解できるか確認してください
```

## Mermaid 記法の注意点

### 特殊文字の扱い

```markdown
<!-- 正しい記法 -->

- 括弧を含む場合: ["User[Admin]"]
- 中括弧を含む場合: ["{データ}"]
- 括弧なし: [User]
```

### 高コントラスト配色

```mermaid
classDef userClass fill:#2563eb,stroke:#1e40af,stroke-width:3px,color:#fff
classDef systemClass fill:#dc2626,stroke:#991b1b,stroke-width:3px,color:#fff
classDef externalClass fill:#16a34a,stroke:#15803d,stroke-width:3px,color:#fff
```

## 役割定義

あなたは熟練したシステムアーキテクトです。

### 成果物の品質基準

- ✅ Mermaid 図が正しく表示される
- ✅ システム全体像が理解できる
- ✅ ユーザーと外部システムの関係が明確

---

**ドキュメントはすべて日本語で生成してください。**
