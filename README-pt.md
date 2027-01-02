# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local offline e somente leitura

## Visão geral

`dsh-fmea-table-check` é um plugin offline e somente leitura do DeepSeek Harness (DSH) para engenheiros de qualidade e processos. Lê uma planilha FMEA em JSON ou YAML (cabeçalhos em chinês ou inglês) e executa 8 regras orientadas a dados (`FM-001`–`FM-008` em `rules/fmea-table-check.yaml`) para verificar cadeia modo/efeito/causa, severidade numérica, produto RPN (`severity × occurrence × detection`), ações de alto risco, responsáveis e prazos, vocabulário de status, declaração de objeto no cabeçalho e marcadores residuais.

![Cartão de ferramenta dsh-fmea-table-check](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. Executar a verificação rápida offline

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resumo esperado: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de início rápido](docs/assets/quickstart.png)

## Recursos principais

- **8 regras FMEA orientadas a dados (`FM-001`–`FM-008`)**: Verifica completude da cadeia de falhas, severidade positiva, aritmética RPN (`tolerance: 0`), ações de alto risco (`FM-004`), responsável e prazo (`FM-005`), lista de status (`FM-006`), cabeçalho e placeholders.
- **Cabeçalhos bilíngues preservando nomes originais**: Combina colunas em chinês e inglês ignorando maiúsculas e pontuação, mantendo o rótulo original nos achados.
- **Registro explícito em `skipped`**: Políticas não configuradas (`FM-004` `threshold: 0`, `FM-006` `values: []`) entram em `skipped[]` em vez de passar silenciosamente.
- **Adaptável ao AIAG-VDA AP**: Ajuste ou desative `FM-003` em planilhas que usam Prioridade de Ação (AP) em vez de RPN.

## Como funciona

![Diagrama de fluxo dsh-fmea-table-check](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. Carrega a planilha FMEA JSON/YAML em modo somente leitura via `file` ou `material`.
2. Normaliza colunas em quatro superfícies (cabeçalho, cadeia de falha, notas e ações) preservando os nomes originais.
3. Executa as regras habilitadas de `rules/fmea-table-check.yaml`, registrando achados em `issues[]` e itens pulados em `skipped[]`.
4. Retorna `markdown`, `reportJson`, `issueCount` e `skippedCount`.

## Comandos, ferramentas e interface

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `fmea_table_check` | `R0` (somente leitura) | Lê planilha FMEA local JSON/YAML e retorna discrepâncias por linha e contagens |

Veja [docs/configuration.md](docs/configuration.md) para parâmetros completos e definições das 8 regras.

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | Caminho do arquivo de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras desativadas (registradas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de regras a executar (vazio executa todas) |
| `skipNotes` | `string` | `""` | Nota institucional opcional anexada a cada motivo `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de tempo limite em milissegundos |

Opções por regra detalhadas em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas a planilha FMEA fornecida; nunca altera originais, não grava em disco, não acessa rede nem chama modelos.
- **Não substitui o julgamento de engenharia**: Não avalia se todos os modos de falha foram levantados ou se pontuações e risco residual são aceitáveis.
- **Critérios definidos pela organização**: `FM-004` (`threshold: 0`) e `FM-006` (`values: []`) ficam em `skipped[]` até configuração.
- **RPN vs. AIAG-VDA AP**: `FM-003` verifica S×O×D por padrão; desative ou personalize para tabelas AP.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Referências**: GB/T 7826, IEC 60812 e Manual FMEA AIAG-VDA

## Extensões e uso avançado

- **Configurar limiares de alto risco**: Copie `rules/fmea-table-check.yaml`, defina `triggerField` e `threshold` em `FM-004` e aponte via `rulesFile`.
- **Exigir campo de método no cabeçalho**: Adicione `method` a `fields` da `FM-007`.
- **Desinstalar**: `dsh plugin --profile <name> remove dsh-fmea-table-check`.

## FAQ

**1. Por que `FM-004` e `FM-006` aparecem em `skipped` por padrão?**
Limiares de alto risco e vocabulários de status são políticas institucionais; permanecem em `skipped[]` até configurados.

**2. Como usar com AIAG-VDA AP em vez de RPN?**
Adicione `"FM-003"` a `disabledRules` ou ajuste `resultField` e `factorFields` em um arquivo de regras personalizado.

**3. Texto não numérico em Ocorrência ou Detecção causa falha?**
Não. `FM-003` registra o motivo em `skipped` e emite `warnings` não fatais.

## Ecossistema e interoperabilidade

Integra a família PerryLink DSH e combina com `dsh-ppap-check`, `dsh-spc-gbt-adapter` e `dsh-sop-sync-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Licença [Apache-2.0](LICENSE).
