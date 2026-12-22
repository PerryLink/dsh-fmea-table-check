# dsh-fmea-table-check 配置与规则参考

本文档列出 `dsh-fmea-table-check` 的插件配置项、工具输入参数、表格字段及 8 条内置规则（`FM-001`–`FM-008`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-fmea-table-check
      name: dsh-fmea-table-check
      config:
        onlyRules: [FM-001, FM-002, FM-003, FM-005, FM-007, FM-008]
        timeoutMs: 60000
```

## 工具参数（`fmea_table_check`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML FMEA 分析表路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 分析表文本（与 `file` 二选一） |
| `rulesFile` | `string` | 单次调用覆盖规则库文件路径 |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 规则一览（`rules/fmea-table-check.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `FM-001` | 失效模式、后果或原因至少记录一项 | `warn` | `derived-from-principle` | — |
| `FM-002` | 严重度 `severity` 为可运算正数 | `warn` | `derived-from-principle` | `min` / `max`（可选评分范围） |
| `FM-003` | `rpn` 等于 `severity × occurrence × detection`（容差 `0`） | `warn` | `derived-from-principle` | `resultField` / `factorFields` / `tolerance`（AIAG-VDA AP 体系可改配或停用） |
| `FM-004` | 高风险条目带有建议措施（`threshold: 0` 默认未启用，写入 `skipped`） | `info` | `institutional-configuration` | `triggerField` / `threshold` / `requiredField` |
| `FM-005` | 填写建议措施的行同时具备责任人 `owner` 与完成期限 `dueAt` | `warn` | `derived-from-principle` | `conditionField` / `requiredFields` |
| `FM-006` | 措施状态取自本机构取值口径（出厂为空，默认 `skipped`） | `info` | `institutional-configuration` | `values` |
| `FM-007` | 表头写明分析对象 `item` | `warn` | `derived-from-principle` | `fields`（可扩展加入 `method`） |
| `FM-008` | 失效模式栏无未替换的模板占位符 | `warn` | `derived-from-principle` | `terms`（如 `【`、`】`、`{{`、`}}`、`XXX`、`待填`、`TBD`、`示例`） |

## 参考依据

- GB/T 7826《系统可靠性分析技术 失效模式和影响分析（FMEA）程序》
- IEC 60812 及 AIAG-VDA FMEA 手册方法框架
