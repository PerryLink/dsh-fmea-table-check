# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-fmea-table-check` 是一款面向品質與製程工程師的 DeepSeek Harness（DSH）純本地唯讀表格核查外掛。外掛讀取 JSON 或 YAML 格式的中英文表頭 FMEA 分析表，依據隨包規則庫 `rules/fmea-table-check.yaml`（`FM-001`–`FM-008`）逐列核對失效模式/後果/原因分析鏈、嚴重度可運算性、風險順序數（RPN）乘積、高風險措施閉環、責任人與完成期限、措施狀態口徑、表頭分析對象以及範本佔位符殘留，輸出精確到列與欄的複核差異清單。

![dsh-fmea-table-check 工具卡片截圖](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. 執行離線快速驗證

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

預期輸出摘要為 `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **8 條資料驅動 FMEA 規則（`FM-001`–`FM-008`）**：覆蓋失效鏈齊備性、嚴重度正數校驗、RPN 乘積算術（`severity × occurrence × detection`，容差 `0`）、高風險措施觸發（`FM-004`）、措施責任人與期限閉環（`FM-005`）、措施狀態口徑（`FM-006`）、表頭分析對象聲明與佔位符排查。
- **中英文表頭相容並保留原欄名**：匹配忽略大小寫、空格、底線與連字號，報告直接指回原始欄名並支援字串形式分數。
- **未設定規則顯式寫入 `skipped`**：`FM-004`（`threshold: 0`）與 `FM-006`（`values: []`）在未設定本機構風險準則與狀態口徑前主動報 `skipped`，不靜默通過。
- **支援 AIAG-VDA 體系適配**：可透過調整 `FM-003` 的 `resultField` / `factorFields` 或停用該條，適配採用措施優先級（AP）而非 RPN 的分析表。

## 工作原理

![dsh-fmea-table-check 核驗流程圖](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內聯文字唯讀載入 JSON/YAML FMEA 分析表。
2. 沿表頭、分析鏈、評分與措施四條並行讀取面正規化欄位，保留表內原始欄名。
3. 執行 `rules/fmea-table-check.yaml` 中啟用的規則，將命中的差異寫入 `issues[]`，將缺欄、不可運算或未設定的檢查寫入 `skipped[]`。
4. 傳回 `markdown` 報告、`reportJson`、`issueCount` 與 `skippedCount`。

## 命令、工具與介面

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `fmea_table_check` | `R0`（純唯讀） | 讀取本地 JSON/YAML FMEA 分析表並輸出逐列差異報告與彙總計數 |

完整的工具參數、8 條規則定義及規則級參數請查閱 [docs/configuration.md](docs/configuration.md)。

## 設定

| 設定鍵 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | 規則庫檔案路徑（相對外掛包根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數及設定範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取呼叫方傳入的 FMEA 分析表，不修改原件、不寫盤、不聯網、不呼叫模型。
- **不替代工程團隊的專業風險評估**：外掛不判斷失效模式是否找全、後果分析是否充分、打分是否合理或剩餘風險是否可接受。
- **高風險閾值與狀態口徑由機構設定**：`FM-004` 出廠 `threshold: 0`、`FM-006` 出廠 `values: []`，未設定前寫入 `skipped`。
- **AIAG-VDA AP 體系適配**：`FM-003` 預設核對 S×O×D 乘積；使用 AP（措施優先級）而非 RPN 的表格請在規則庫中調整或停用 `FM-003`。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考方法**：GB/T 7826、IEC 60812、AIAG-VDA FMEA 手冊

## 擴展與進階

- **設定本機構高風險準則**：複製 `rules/fmea-table-check.yaml`，為 `FM-004` 設定 `triggerField: severity` + `threshold: 9` 或 `triggerField: rpn` + `threshold: 100`，並透過 `rulesFile` 引用。
- **擴展表頭必查項**：若本機構要求表頭註明分析方法，可將 `method` 加入 `FM-007` 的 `fields` 清單。
- **解除安裝外掛**：執行 `dsh plugin --profile <name> remove dsh-fmea-table-check`。

## FAQ

**1. 為什麼 `FM-004` 和 `FM-006` 預設出現在 `skipped` 裡？**
多高算高風險（`FM-004`）與措施狀態取值（`FM-006`）屬於本機構品質管理準則，出廠留空並主動寫入 `skipped`，設定後即自動執行。

**2. 我們按 AIAG-VDA 手冊使用 AP 而不是 RPN，怎麼處理 `FM-003`？**
可在設定中透過 `disabledRules: ["FM-003"]` 停用該條，或在自訂規則庫中調整 `resultField` 與 `factorFields`。

**3. 頻度或探測度填成文字導致 RPN 算不出來會崩潰嗎？**
不會。無法解析為數字時 `FM-003` 會將原因寫入 `skipped` 並附解析 `warnings`。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-ppap-check`、`dsh-spc-gbt-adapter`、`dsh-sop-sync-check` 等製造品質與製程核查外掛協同使用。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 會依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
