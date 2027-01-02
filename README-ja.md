# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン

## 概要

`dsh-fmea-table-check` は品質・工程エンジニア向けの DeepSeek Harness（DSH）完全ローカル読み取り専用 FMEA 表チェックプラグインです。中英見出し対応の JSON/YAML 形式 FMEA 分析表を読み込み、`rules/fmea-table-check.yaml`（`FM-001`–`FM-008`）に基づいて故障モード／影響／原因の連鎖、深刻度（S）の数値妥当性、RPN 乗算（`severity × occurrence × detection`）、高リスク対策、担当者・期限、対策ステータス語彙、ヘッダー対象宣言、プレースホルダー残存を行・列単位で検出しレビュー用差分リストを出力します。

![dsh-fmea-table-check ツールカード](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインの導入

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. オフライン動作確認

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

期待されるサマリー：`fmea_table_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **8 件のデータ駆動 FMEA ルール（`FM-001`–`FM-008`）**：故障連鎖の完備性、正の深刻度、RPN 積の厳密一致（許容差 `0`）、高リスク対策（`FM-004`）、担当者・期限クローズ（`FM-005`）、ステータス許容語彙（`FM-006`）、ヘッダー対象宣言、テンプレート残存を網羅します。
- **日英中見出し互換と元列名保持**：大文字小文字や空白・ハイフンを無視して列を照合し、出力には元の列名をそのまま表示します。
- **未設定ルールを明示的に `skipped` 記録**：`FM-004`（`threshold: 0`）と `FM-006`（`values: []`）は組織基準が未設定の間は暗黙通過せず `skipped[]` に記録されます。
- **AIAG-VDA AP 方式への適応**：RPN ではなくアクション優先度（AP）を使う表では `FM-003` を調整または無効化できます。

## 動作の仕組み

![dsh-fmea-table-check ワークフロー図](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. `file` パスまたは `material` 文字列から JSON/YAML の FMEA 表を読み取り専用でロードします。
2. ヘッダー・故障連鎖・評価値・対策の 4 系統で列を正規化し、元の列名を保持します。
3. `rules/fmea-table-check.yaml` の有効ルールを実行し、検出差分を `issues[]`、未設定・解析不能項目を `skipped[]` へ振り分けます。
4. `markdown` レポート、`reportJson`、`issueCount`、`skippedCount` を返します。

## コマンド・ツール・UI

| ツール名 | 権限レベル | 主な用途 |
| --- | --- | --- |
| `fmea_table_check` | `R0`（読み取り専用） | ローカル JSON/YAML FMEA 表を読み込み行単位の差分と集計を出力 |

全パラメータ・8 ルール定義・ルール別オプションは [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

| キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | パッケージルート基準の YAML ルールファイルパス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID リスト（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象とするルール ID ホワイトリスト（空で全件） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に付記する組織メモ |
| `timeoutMs` | `number` | `120000` | 協調的タイムアウト予算（ミリ秒） |

ルール別パラメータ詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全読み取り専用・通信ゼロ**：渡された FMEA 表のみを読み取り、原本変更・ディスク書き込み・ネットワーク通信・モデル呼び出しは行いません。
- **工学的リスク判断の代替ではない**：故障モードの網羅性や評点の妥当性、残留リスクの許容可否は判定しません。
- **組織基準の明示設定**：`FM-004`（`threshold: 0`）と `FM-006`（`values: []`）は未設定時は `skipped[]` に入ります。
- **AIAG-VDA AP 適応**：`FM-003` は既定で S×O×D 積を検査するため、AP 表では設定変更または無効化してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM）
- **参照規格**：GB/T 7826、IEC 60812、AIAG-VDA FMEA ハンドブック

## 拡張と応用

- **高リスク基準の設定**：`rules/fmea-table-check.yaml` を複製して `FM-004` の `triggerField` / `threshold` を設定し `rulesFile` で読み込みます。
- **ヘッダー必須項目の拡張**：必要に応じて `FM-007` の `fields` に `method` を追加します。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-fmea-table-check` を実行します。

## FAQ

**1. `FM-004` と `FM-006` が既定で `skipped` になるのはなぜですか？**
高リスクしきい値とステータス語彙は組織ごとに異なるため初期状態では未設定とし、設定後に自動有効化されます。

**2. AIAG-VDA の AP を採用している場合、`FM-003` はどう扱いますか？**
`disabledRules: ["FM-003"]` で無効化するか、カスタムルールで `resultField` / `factorFields` を調整します。

**3. 発生度や検出度に文字列が入っているとクラッシュしますか？**
いいえ。数値化できない場合は `FM-003` が `skipped` とパース `warnings` を記録して安全に続行します。

## エコシステムと相互運用

PerryLink DSH プラグイン群の一部であり、`dsh-ppap-check`、`dsh-spc-gbt-adapter`、`dsh-sop-sync-check` と連携できます。全体一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を順に実行します。[Apache-2.0](LICENSE) ライセンス。
