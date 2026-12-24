# dsh-fmea-table-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,391** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-fmea-table-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-fmea-table-check` é um plugin verificador offline e somente leitura para o DeepSeek Harness (DSH) voltado a engenheiros de qualidade e processos. Ele lê uma planilha FMEA em JSON ou YAML (suportando cabeçalhos em chinês e inglês) e executa 8 regras orientadas a dados (`FM-001` a `FM-008`) cobrindo cadeias modo de falha/efeito/causa, severidade numérica, multiplicação RPN (`severity × occurrence × detection`), cobertura de ações para alto risco, responsáveis e prazos, vocabulários de status, cabeçalhos e marcadores de modelo.

![dsh-fmea-table-check tool card screenshot](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

Ou instale pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-fmea-table-check
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/FM-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída esperada: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `fmea_table_check` na sua planilha FMEA:

```text
Run fmea_table_check on samples/quickstart/input/FM-001-unsafe.json.
```

## Principais recursos

- **8 regras FMEA orientadas a dados (`FM-001`–`FM-008`)**: Verifica cadeia de falha, severidade numérica positiva, aritmética RPN (`tolerance: 0`), ações recomendadas de alto risco (`FM-004`), responsável e prazo nas linhas de ação (`FM-005`), listas de status (`FM-006`), cabeçalhos e marcadores de posição.
- **Compatibilidade bilíngue de cabeçalhos**: Corresponde colunas chinesas e inglesas sem diferenciar maiúsculas ou pontuação, preservando os rótulos originais.
- **Registro explícito de ignorados**: Regras específicas não configuradas (`FM-004` com `threshold: 0`, `FM-006` com `values` vazio) aparecem em `skipped[]`.
- **Adaptabilidade AIAG-VDA**: Personalize os campos de `FM-003` ou desative-o ao usar tabelas Action Priority (AP) em vez de RPN.

## Como funciona

![dsh-fmea-table-check workflow diagram](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. Carrega a planilha FMEA JSON ou YAML de `file` ou `material` inline sem modificar arquivos de origem.
2. Normaliza colunas em quatro superfícies paralelas (cabeçalho, cadeia de falha, classificações e ações).
3. Avalia regras habilitadas de `rules/fmea-table-check.yaml`, separando `issues[]` e `skipped[]`.
4. Retorna relatório `markdown` estruturado, `reportJson`, `issueCount` e `skippedCount`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `fmea_table_check` | `R0` (somente leitura) | Lê uma planilha FMEA local JSON/YAML e retorna achados por linha e contagens |

Para parâmetros completos, todas as 8 regras e opções por regra, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazia executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opções por regra (`min`/`max`, `resultField`/`factorFields`, `triggerField`/`threshold`, `values`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas planilhas fornecidas; nunca modifica originais, grava em disco, acessa a rede ou invoca modelos externos.
- **Não substitui o julgamento de risco de engenharia**: Não avalia se todos os modos de falha foram identificados nem se o risco residual é aceitável.
- **Critérios de risco definidos pela organização**: `FM-004` (`threshold: 0`) e `FM-006` (`values: []`) permanecem em `skipped[]` até serem configurados.
- **RPN vs. AIAG-VDA AP**: `FM-003` assume multiplicação S×O×D por padrão; desative ou reconfigure para tabelas AP.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Referências metodológicas**: GB/T 7826, IEC 60812 e Manual FMEA AIAG-VDA

## Extensões e uso avançado

- **Configurar limiares de alto risco**: Copie `rules/fmea-table-check.yaml`, defina `triggerField: severity` com `threshold: 9` (ou `rpn` com `100`) em `FM-004` e aponte `rulesFile`.
- **Exigir campo de método no cabeçalho**: Adicione `method` a `FM-007` `fields`.
- **Desinstalação**: Execute `dsh plugin --profile <name> remove dsh-fmea-table-check`.

## Perguntas frequentes

**1. Por que `FM-004` e `FM-006` aparecem em `skipped` por padrão?**  
Limiares de alto risco e vocabulários de status dependem da política interna de cada organização.

**2. Como usar com AIAG-VDA Action Priority (AP) em vez de RPN?**  
Adicione `"FM-003"` a `disabledRules` ou personalize `resultField` e `factorFields`.

**3. O que acontece se Occurrence ou Detection contiverem texto não numérico?**  
O analisador nunca trava; `FM-003` registra um motivo em `skipped` e emite `warnings`.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-ppap-check`, `dsh-spc-gbt-adapter` e `dsh-sop-sync-check`. Navegue pelos 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
