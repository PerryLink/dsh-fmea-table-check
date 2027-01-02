# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión y de solo lectura

## Descripción general

`dsh-fmea-table-check` es un complemento local, sin conexión y de solo lectura de DeepSeek Harness (DSH) para ingenieros de calidad y procesos. Lee una hoja FMEA en formato JSON o YAML (con encabezados en chino o inglés) y ejecuta 8 reglas basadas en datos (`FM-001` a `FM-008` en `rules/fmea-table-check.yaml`) para revisar cadenas de modo/efecto/causa de fallo, severidad numérica, aritmética RPN (`severity × occurrence × detection`), acciones para alto riesgo, responsables y fechas límite, estados de acción, declaración del objeto en encabezado y marcadores residuales.

![Tarjeta de herramienta de dsh-fmea-table-check](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. Ejecutar la verificación rápida sin conexión

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Resumen esperado: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **8 reglas FMEA basadas en datos (`FM-001`–`FM-008`)**: Comprueba integridad de la cadena de fallos, severidad positiva, multiplicación RPN (`tolerance: 0`), acciones de alto riesgo (`FM-004`), responsable y fecha límite (`FM-005`), lista de estados permitidos (`FM-006`), encabezado del objeto y marcadores de plantilla.
- **Encabezados bilingües conservando nombres originales**: Empareja columnas en chino e inglés sin distinguir mayúsculas ni signos y mantiene el encabezado original en cada hallazgo.
- **Registro explícito en `skipped`**: Las políticas no configuradas (`FM-004` con `threshold: 0`, `FM-006` con `values: []`) se registran en `skipped[]` en lugar de aprobarse en silencio.
- **Adaptable a AIAG-VDA AP**: Permite ajustar o desactivar `FM-003` en hojas que usan Prioridad de Acción (AP) en lugar de RPN.

## Cómo funciona

![Diagrama de flujo de dsh-fmea-table-check](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. Carga en modo solo lectura la tabla FMEA JSON/YAML desde `file` o `material`.
2. Normaliza columnas en cuatro planos (encabezado, cadena de fallo, puntuaciones y acciones) preservando los nombres originales.
3. Evalúa las reglas activas de `rules/fmea-table-check.yaml`, enviando hallazgos a `issues[]` y comprobaciones omitidas a `skipped[]`.
4. Devuelve `markdown`, `reportJson`, `issueCount` y `skippedCount`.

## Comandos, herramientas e interfaz

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `fmea_table_check` | `R0` (solo lectura) | Lee una hoja FMEA local JSON/YAML y devuelve discrepancias por fila y conteos |

Consulta [docs/configuration.md](docs/configuration.md) para los parámetros completos y la definición de las 8 reglas.

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas desactivadas (registradas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de reglas a ejecutar (vacío ejecuta todas) |
| `skipNotes` | `string` | `""` | Nota institucional opcional añadida a cada motivo `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo cooperativo en milisegundos |

Opciones por regla detalladas en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Lee únicamente la hoja FMEA indicada; nunca modifica archivos originales, no escribe en disco, no usa red ni invoca modelos.
- **No sustituye el criterio de ingeniería**: No juzga si se identificaron todos los modos de fallo ni si las puntuaciones o el riesgo residual son aceptables.
- **Criterios definidos por la organización**: `FM-004` (`threshold: 0`) y `FM-006` (`values: []`) permanecen en `skipped[]` hasta configurarse.
- **RPN frente a AIAG-VDA AP**: `FM-003` comprueba S×O×D por defecto; ajústala o desactívala para tablas basadas en AP.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Referencias metodológicas**: GB/T 7826, IEC 60812 y Manual FMEA AIAG-VDA

## Extensiones y uso avanzado

- **Definir umbrales de alto riesgo**: Copia `rules/fmea-table-check.yaml`, configura `triggerField` y `threshold` en `FM-004` y apúntalo con `rulesFile`.
- **Ampliar campos del encabezado**: Añade `method` a `fields` de `FM-007` si tu organización registra el método FMEA.
- **Desinstalar**: `dsh plugin --profile <name> remove dsh-fmea-table-check`.

## Preguntas frecuentes

**1. ¿Por qué `FM-004` y `FM-006` aparecen en `skipped` por defecto?**
Los umbrales de alto riesgo y estados de acción dependen de cada organización; ambos permanecen en `skipped[]` hasta configurarse.

**2. ¿Cómo adaptarlo a AIAG-VDA AP en lugar de RPN?**
Añade `"FM-003"` a `disabledRules` o ajusta `resultField` y `factorFields` en un archivo de reglas propio.

**3. ¿Falla si Ocurrencia o Detección contiene texto no numérico?**
No. `FM-003` registra el motivo en `skipped` y emite `warnings` no fatales sin interrumpir la ejecución.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos PerryLink para DSH y se integra con `dsh-ppap-check`, `dsh-spc-gbt-adapter` y `dsh-sop-sync-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Licencia [Apache-2.0](LICENSE).
