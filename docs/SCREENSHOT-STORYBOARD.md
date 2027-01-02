# Screenshot Storyboard — `dsh-fmea-table-check`

## Existing Visual Assets (Preserved)

1. **`docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png`**
   - **Role**: Primary hero visual in `README*.md` and `docs/MARKET-{zh,en}.md`.
   - **Focus**: DSH tool card showing `fmea_table_check` row-and-column discrepancy findings and `skipped[]` accounting.
2. **`docs/assets/quickstart.png`**
   - **Role**: Quickstart verification output for `samples/quickstart/input/FM-001-unsafe.json` (`1 issue(s) — error 0, warn 1, info 0`, `skipped: 2`).
3. **`docs/assets/dsh-fmea-table-check-flow-v5-light.svg`** (and dark/v1/demo/hero `.webp`/`.png`/`.gif` assets)
   - **Role**: Four-surface FMEA verification pipeline diagram (header, failure chain, ratings, actions).

## Planned Capture / Refresh Guidelines

- **Viewport**: 1440×900 desktop window, light theme, sanitized synthetic FMEA table data (`samples/quickstart/input/FM-001-unsafe.json`).
- **Shot A (Tool Card)**: Prompt `"用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。"` showing `FM-001`–`FM-008` output and explicit `skipped` items (`FM-004`, `FM-006`).
- **Shot B (AIAG-VDA / Custom Threshold)**: Highlight `rules/fmea-table-check.yaml` `FM-004` `threshold` and `disabledRules: ["FM-003"]` configuration.
