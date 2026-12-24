# dsh-fmea-table-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,391** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-fmea-table-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-fmea-table-check` es un complemento verificador de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a ingenieros de calidad y procesos. Lee una hoja FMEA en JSON o YAML (admite encabezados en chino e inglés) y ejecuta 8 reglas basadas en datos (`FM-001` a `FM-008`) que verifican cadenas modo de fallo/efecto/causa, severidades numéricas, multiplicación RPN (`severity × occurrence × detection`), cobertura de acciones para alto riesgo, responsables y fechas límite, vocabularios de estado, declaraciones de encabezado y marcadores de plantilla.

![dsh-fmea-table-check tool card screenshot](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

O instálelo desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-fmea-table-check
```

### 2. Ejecutar la verificación rápida sin conexión

Compile el paquete y ejecute el ejemplo incluido (`samples/quickstart/input/FM-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida esperada: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `fmea_table_check` en su hoja FMEA:

```text
Run fmea_table_check on samples/quickstart/input/FM-001-unsafe.json.
```

## Capacidades principales

- **8 reglas FMEA basadas en datos (`FM-001`–`FM-008`)**: Verifica cadena de fallo, severidad numérica positiva, aritmética RPN (`tolerance: 0`), acciones recomendadas de alto riesgo (`FM-004`), responsable y fecha en filas de acción (`FM-005`), listas de estados (`FM-006`), declaraciones de encabezado y marcadores de posición.
- **Compatibilidad bilingüe de encabezados**: Reconoce columnas chinas e inglesas sin distinguir mayúsculas ni puntuación, preservando las etiquetas originales.
- **Contabilidad explícita de omitidos**: Las reglas específicas de la organización sin configurar (`FM-004` con `threshold: 0`, `FM-006` con `values` vacío) se informan en `skipped[]`.
- **Adaptabilidad AIAG-VDA**: Personalice los campos de `FM-003` o desactívelo al trabajar con tablas Action Priority (AP) en lugar de RPN.

## Cómo funciona

![dsh-fmea-table-check workflow diagram](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. Carga la hoja FMEA JSON o YAML desde `file` o `material` en línea sin modificar los archivos de origen.
2. Normaliza columnas en cuatro superficies paralelas (encabezado, cadena de fallo, calificaciones y acciones).
3. Evalúa las reglas habilitadas de `rules/fmea-table-check.yaml`, separando `issues[]` y `skipped[]`.
4. Devuelve un informe `markdown` estructurado, `reportJson`, `issueCount` y `skippedCount`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `fmea_table_check` | `R0` (solo lectura) | Lee una hoja FMEA local JSON/YAML y devuelve hallazgos por fila y recuentos |

Para parámetros completos, las 8 reglas y opciones por regla, consulte [docs/configuration.md](docs/configuration.md).

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (incluidas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; vacía ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opciones por regla (`min`/`max`, `resultField`/`factorFields`, `triggerField`/`threshold`, `values`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee hojas proporcionadas; nunca modifica originales, escribe en disco, accede a la red ni invoca modelos externos.
- **No sustituye el criterio de ingeniería de riesgos**: No evalúa si todos los modos de fallo fueron identificados ni si el riesgo residual es aceptable.
- **Criterios de riesgo definidos por la organización**: `FM-004` (`threshold: 0`) y `FM-006` (`values: []`) permanecen en `skipped[]` hasta configurarse.
- **RPN frente a AIAG-VDA AP**: `FM-003` asume multiplicación S×O×D por defecto; desactívelo o reconfigúrelo para tablas AP.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Referencias metodológicas**: GB/T 7826, IEC 60812 y Manual FMEA AIAG-VDA

## Extensiones y uso avanzado

- **Configurar umbrales de alto riesgo**: Copie `rules/fmea-table-check.yaml`, ajuste `triggerField: severity` con `threshold: 9` (o `rpn` con `100`) en `FM-004` y apunte `rulesFile`.
- **Exigir campo de método en el encabezado**: Añada `method` a `FM-007` `fields`.
- **Desinstalación**: Ejecute `dsh plugin --profile <name> remove dsh-fmea-table-check`.

## Preguntas frecuentes

**1. ¿Por qué `FM-004` y `FM-006` aparecen en `skipped` de forma predeterminada?**  
Los umbrales de alto riesgo y los vocabularios de estado dependen de la política interna de cada organización.

**2. ¿Cómo usar esto con AIAG-VDA Action Priority (AP) en lugar de RPN?**  
Agregue `"FM-003"` a `disabledRules` o personalice `resultField` y `factorFields` en un paquete de reglas propio.

**3. ¿Qué pasa si Occurrence o Detection contienen texto no numérico?**  
El analizador nunca falla; `FM-003` registra un motivo en `skipped` y emite advertencias `warnings`.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se combina con `dsh-ppap-check`, `dsh-spc-gbt-adapter` y `dsh-sop-sync-check`. Explore los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
