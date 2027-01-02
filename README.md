# dsh-fmea-table-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,391**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-fmea-table-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-fmea-table-check` 是一款面向质量与工艺工程师的 DeepSeek Harness（DSH）纯本地只读表格核查插件。插件读取 JSON 或 YAML 格式的中英文表头 FMEA 分析表，依据随包规则库 `rules/fmea-table-check.yaml`（`FM-001`–`FM-008`）逐行核对失效模式/后果/原因分析链、严重度可运算性、风险顺序数（RPN）乘积、高风险措施闭环、责任人与完成期限、措施状态口径、表头分析对象以及模板占位符残留，输出精确到行与栏的复核差异清单。

![dsh-fmea-table-check 工具卡片截图](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/FM-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-fmea-table-check
```

### 2. 运行离线快速验证

构建仓库后可直接运行内置样例 `samples/quickstart/input/FM-001-unsafe.json`：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

预期输出摘要为 `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `fmea_table_check` 工具：

```text
请用 fmea_table_check 核对 samples/quickstart/input/FM-001-unsafe.json 这份 FMEA 分析表。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **8 条数据驱动 FMEA 规则（`FM-001`–`FM-008`）**：覆盖失效链齐备性、严重度正数校验、RPN 乘积算术（`severity × occurrence × detection`，容差 `0`）、高风险措施触发（`FM-004`）、措施责任人与期限闭环（`FM-005`）、措施状态口径（`FM-006`）、表头分析对象声明与占位符排查。
- **中英文表头兼容并保留原列名**：匹配忽略大小写、空格、下划线与连字符（如 `严重度` 与 `severity` 等价），报告直接指回原始栏名并支持字符串形式分数。
- **未配置规则显式写入 `skipped`**：`FM-004`（`threshold: 0`）与 `FM-006`（`values: []`）在未配置本机构风险准则与状态口径前主动报 `skipped`，不静默通过。
- **支持 AIAG-VDA 体系适配**：可通过调整 `FM-003` 的 `resultField` / `factorFields` 或停用该条，适配采用措施优先级（AP）而非 RPN 的分析表。

## 工作原理

![dsh-fmea-table-check 核验流程图](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载 JSON/YAML FMEA 分析表。
2. 沿表头、分析链、评分与措施四条并行读取面归一化字段，保留表内原始列名。
3. 执行 `rules/fmea-table-check.yaml` 中启用的规则，将命中的差异写入 `issues[]`，将缺列、不可运算或未配置的检查写入 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson`、`issueCount` 与 `skippedCount`。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `fmea_table_check` | `R0`（纯只读） | 读取本地 JSON/YAML FMEA 分析表并输出逐行差异报告与汇总计数 |

完整的工具参数、8 条规则定义及规则级参数请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `FM-002` 评分范围、`FM-003` RPN 字段、`FM-004` 高风险阈值、`FM-006` 状态取值）及配置示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取调用方传入的 FMEA 分析表，不修改原件、不写盘、不联网、不调用模型。
- **不替代工程团队的专业风险评估**：插件不判断失效模式是否找全、后果分析是否充分、打分是否合理或剩余风险是否可接受。
- **高风险阈值与状态口径由机构设定**：`FM-004` 出厂 `threshold: 0`、`FM-006` 出厂 `values: []`，未配置前写入 `skipped`。
- **AIAG-VDA AP 体系适配**：`FM-003` 默认核对 S×O×D 乘积；使用 AP（措施优先级）而非 RPN 的表格请在规则库中调整或停用 `FM-003`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考方法**：GB/T 7826《系统可靠性分析技术 失效模式和影响分析（FMEA）程序》、IEC 60812、AIAG-VDA FMEA 手册

## 扩展与进阶

- **配置本机构高风险准则**：复制 `rules/fmea-table-check.yaml`，为 `FM-004` 设置 `triggerField: severity` + `threshold: 9` 或 `triggerField: rpn` + `threshold: 100`，并通过 `rulesFile` 引用。
- **扩展表头必查项**：若本机构要求表头注明分析方法，可将 `method` 加入 `FM-007` 的 `fields` 列表。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-fmea-table-check` 或从 profile patch 移除对应条目。

## FAQ

**1. 为什么 `FM-004` 和 `FM-006` 默认出现在 `skipped` 里？**  
多高算高风险（`FM-004`）与措施状态取值（`FM-006`）属于本机构质量管理准则，出厂留空并主动写入 `skipped`，配置后即自动运行。

**2. 我们按 AIAG-VDA 手册使用 AP 而不是 RPN，怎么处理 `FM-003`？**  
可在配置中通过 `disabledRules: ["FM-003"]` 停用该条，或在自定义规则库中调整 `resultField` 与 `factorFields`。

**3. 频度或探测度填成文字导致 RPN 算不出来会崩溃吗？**  
不会。字段在读取层均为可选，无法解析为数字时 `FM-003` 会将原因写入 `skipped` 并附解析 `warnings`。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，可与 `dsh-ppap-check`、`dsh-spc-gbt-adapter`、`dsh-sop-sync-check` 等制造质量与工艺核查插件协同使用。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
