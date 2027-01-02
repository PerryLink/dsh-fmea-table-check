# dsh-fmea-table-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,391** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-fmea-table-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-fmea-table-check` is an offline, read-only DeepSeek Harness (DSH) checking plugin for quality and process engineers. It reads a JSON or YAML FMEA worksheet (supporting Chinese and English headers) and runs 8 data-driven rules (`FM-001` through `FM-008`) checking failure-mode/effect/cause chains, numeric severity ratings, RPN multiplication (`severity × occurrence × detection`), high-risk action coverage, action owners and due dates, action status vocabularies, header item declarations, and template placeholders.

![dsh-fmea-table-check tool card screenshot](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/FM-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-fmea-table-check
```

### 2. Run the Offline Quickstart Check

Build the package and run the bundled fixture (`samples/quickstart/input/FM-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Expected summary output: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `fmea_table_check` on your FMEA worksheet:

```text
Run fmea_table_check on samples/quickstart/input/FM-001-unsafe.json.
```

## Core Capabilities

- **8 Data-Driven FMEA Rules (`FM-001`–`FM-008`)**: Checks failure chain presence, positive numeric severity, RPN arithmetic (`tolerance: 0`), high-risk recommended actions (`FM-004`), owner and due-date closure on action rows (`FM-005`), status allowlists (`FM-006`), header subject declarations, and placeholder tokens.
- **Bilingual Header Compatibility**: Matches Chinese and English column names case- and punctuation-insensitively while preserving original headers in findings.
- **Explicit Skip Accounting**: Unconfigured organization-specific rules (`FM-004` with `threshold: 0`, `FM-006` with empty `values`) report themselves in `skipped[]` instead of passing silently.
- **AIAG-VDA Adaptability**: Customize `FM-003` fields or disable it when working with AIAG-VDA Action Priority (AP) worksheets instead of RPN.

## How It Works

![dsh-fmea-table-check workflow diagram](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. Loads the JSON or YAML FMEA worksheet from `file` or inline `material` without modifying source files.
2. Normalizes columns across four parallel surfaces (header, failure chain, ratings, and actions) while keeping original column labels.
3. Evaluates enabled rules from `rules/fmea-table-check.yaml`, routing findings to `issues[]` and unconfigured or unparseable checks to `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, `issueCount`, and `skippedCount`.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `fmea_table_check` | `R0` (read-only) | Reads a local JSON/YAML FMEA worksheet and returns row-level discrepancy findings and summary counts |

For full tool parameters, all 8 rule definitions, and rule-level options, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level options (`min`/`max`, `resultField`/`factorFields`, `triggerField`/`threshold`, `values`).

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided FMEA worksheets; never modifies originals, writes to disk, accesses the network, or invokes external models.
- **Not a Substitute for Engineering Risk Judgment**: Does not assess whether all failure modes were identified, effects were analyzed thoroughly, ratings are justified, or residual risk is acceptable.
- **Organization-Defined Risk Criteria**: `FM-004` (`threshold: 0`) and `FM-006` (`values: []`) remain in `skipped[]` until configured.
- **RPN vs. AIAG-VDA AP**: `FM-003` assumes S×O×D multiplication by default; disable or reconfigure it for AP-based tables.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (pure ESM)
- **Method References**: GB/T 7826, IEC 60812, and AIAG-VDA FMEA Handbook

## Extensions & Advanced Usage

- **Configure High-Risk Thresholds**: Copy `rules/fmea-table-check.yaml`, set `triggerField: severity` with `threshold: 9` (or `rpn` with `100`) on `FM-004`, and set `rulesFile`.
- **Require Header Method Field**: Add `method` to `FM-007` `fields` when your organization tracks FMEA type in the header.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-fmea-table-check` or remove the entry from your profile patch.

## FAQ

**1. Why are `FM-004` and `FM-006` listed in `skipped` by default?**  
High-risk thresholds (`FM-004`) and action-status vocabularies (`FM-006`) are organization-specific policies; both stay in `skipped[]` until configured.

**2. How do I use this with AIAG-VDA Action Priority (AP) instead of RPN?**  
Add `"FM-003"` to `disabledRules` or customize `resultField` and `factorFields` in a custom rule pack.

**3. What happens if Occurrence or Detection contains non-numeric text?**  
The parser never crashes; `FM-003` records a `skipped` reason and emits non-fatal parser `warnings`.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-ppap-check`, `dsh-spc-gbt-adapter`, and `dsh-sop-sync-check`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
