# FMEA Table Check (`dsh-fmea-table-check`)

An offline, read-only DeepSeek Harness (DSH) checking plugin for quality and process engineers. Reads a JSON or YAML FMEA worksheet (Chinese or English headers) and runs 8 data-driven rules (`FM-001`–`FM-008` in `rules/fmea-table-check.yaml`) to produce a row-and-column reviewable discrepancy list.

![dsh-fmea-table-check tool card screenshot](assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Core Capabilities

- **8 data-driven FMEA rules (`FM-001`–`FM-008`)**: Checks failure-mode/effect/cause chain completeness, positive numeric severity, RPN arithmetic (`severity × occurrence × detection`, `tolerance: 0`), high-risk recommended actions (`FM-004`), action owners and due dates (`FM-005`), action status allowlists (`FM-006`), header subject declarations, and placeholder tokens.
- **Bilingual header matching**: Matches Chinese and English column labels case- and punctuation-insensitively while preserving original headers in findings.
- **Explicit skip accounting**: Unconfigured organization policies (`FM-004` with `threshold: 0`, `FM-006` with `values: []`) report in `skipped[]` instead of passing silently.
- **AIAG-VDA AP adaptability**: Customize or disable `FM-003` when working with AIAG-VDA Action Priority (AP) worksheets instead of RPN.

## Try This First After Install

> Run `fmea_table_check` on the bundled sample and tell me how many issues were found and their severity levels.

The bundled sample `samples/quickstart/input/FM-001-unsafe.json` produces `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](assets/quickstart.png)

## Security Boundaries & Permissions

- **Read-only & offline (`R0`)**: Reads caller-provided JSON/YAML worksheets only; never modifies originals, writes to disk, accesses the network, or calls external models.
- **Engineering scope**: Checks structural completeness and arithmetic consistency only — does not replace engineering risk judgment. Pairs with `dsh-ppap-check`, `dsh-spc-gbt-adapter`, and `dsh-sop-sync-check`.
