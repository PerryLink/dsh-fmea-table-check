# FMEA 表核对（`dsh-fmea-table-check`）

面向质量与工艺工程师的 DeepSeek Harness（DSH）纯本地只读 FMEA 表格核查插件。读取 JSON 或 YAML 格式的中英文表头 FMEA 分析表，依据随包规则库 `rules/fmea-table-check.yaml`（`FM-001`–`FM-008`）逐行核对分析链、评分与措施闭环，输出精确到行与栏的复核差异清单。

![dsh-fmea-table-check 工具卡片截图](assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## 核心能力

- **8 条数据驱动 FMEA 规则（`FM-001`–`FM-008`）**：覆盖失效模式/后果/原因链齐备性、严重度正数校验、RPN 乘积算术（`severity × occurrence × detection`，容差 `0`）、高风险措施触发（`FM-004`）、措施责任人与期限闭环（`FM-005`）、措施状态口径（`FM-006`）、表头分析对象声明与模板占位符排查。
- **中英文表头兼容并保留原列名**：忽略大小写、空格与连字符匹配表头，报告直接指回原始栏名。
- **机构准则未配置时显式写入 `skipped`**：`FM-004`（`threshold: 0`）与 `FM-006`（`values: []`）在未配置本机构风险准则前主动归入 `skipped`，不静默通过。
- **支持 AIAG-VDA 体系适配**：可通过调整 `FM-003` 的 `resultField` / `factorFields` 或停用 `FM-003`，适配采用措施优先级（AP）而非 RPN 的分析表。

## 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

随包样例 `samples/quickstart/input/FM-001-unsafe.json` 预期输出：`fmea_table_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![快速上手运行截图](assets/quickstart.png)

## 安全边界与权限

- **纯只读与零外联**：`R0` 只读权限，仅读取调用方提供的 JSON/YAML 分析表，不修改原件、不写盘、不联网、不调用模型。
- **专业评估边界**：仅核对表内要素齐备与计算自洽，不判断失效模式是否找全、打分是否合理或剩余风险是否可接受；可与 `dsh-ppap-check`、`dsh-spc-gbt-adapter`、`dsh-sop-sync-check` 协同使用。
