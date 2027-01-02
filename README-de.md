# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin

## Überblick

`dsh-fmea-table-check` ist ein lokales, offline-fähiges Nur-Lese-Plugin für DeepSeek Harness (DSH) für Qualitäts- und Prozessingenieure. Es liest JSON- oder YAML-FMEA-Tabellen (chinesische und englische Spaltenköpfe) und prüft mit 8 datengesteuerten Regeln (`FM-001`–`FM-008` in `rules/fmea-table-check.yaml`) Fehlerketten, numerische Bedeutungswerte, RPZ/RPN-Produkte (`severity × occurrence × detection`), Maßnahmen bei hohem Risiko, Verantwortliche & Termine, Maßnahmenstatus-Listen, Kopfzeilen-Objektangaben und Vorlagen-Platzhalter.

![dsh-fmea-table-check Tool-Karte](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. Offline-Schnellprüfung ausführen

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **8 datengesteuerte FMEA-Regeln (`FM-001`–`FM-008`)**: Prüft Fehlerketten, positive Bedeutungswerte, RPN-Multiplikation (`tolerance: 0`), Hochrisiko-Maßnahmen (`FM-004`), Verantwortliche & Termine (`FM-005`), Status-Allowlist (`FM-006`), Kopfzeile und Platzhalter.
- **Zweisprachige Spaltenerkennung mit Originalnamen**: Ordnet chinesische und englische Spalten unabhängig von Groß-/Kleinschreibung zu und behält die Originalnamen in den Befunden bei.
- **Explizite `skipped`-Ausweisung**: Unkonfigurierte Unternehmensregeln (`FM-004` `threshold: 0`, `FM-006` `values: []`) werden in `skipped[]` dokumentiert statt still zu bestehen.
- **AIAG-VDA-AP-Anpassung**: Für Tabellen mit Aufgabenpriorität (AP) statt RPN lässt sich `FM-003` anpassen oder deaktivieren.

## Funktionsweise

![dsh-fmea-table-check Ablaufdiagramm](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. Lädt die JSON/YAML-FMEA-Tabelle schreibgeschützt über `file` oder `material`.
2. Normalisiert Spalten auf vier Ebenen (Kopfzeile, Fehlerkette, Bewertungen, Maßnahmen) unter Beibehaltung der Originalbezeichnungen.
3. Führt aktive Regeln aus `rules/fmea-table-check.yaml` aus und liefert `issues[]` sowie `skipped[]`.
4. Gibt `markdown`, `reportJson`, `issueCount` und `skippedCount` zurück.

## Befehle, Werkzeuge & Oberfläche

| Werkzeug | Berechtigung | Zweck |
| --- | --- | --- |
| `fmea_table_check` | `R0` (Nur-Lesen) | Liest lokale JSON/YAML-FMEA-Tabellen und liefert zeilenweise Abweichungsberichte |

Alle Parameter und Regeldefinitionen stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | Pfad zur YAML-Regeldatei relativ zum Plugin-Wurzelverzeichnis |
| `disabledRules` | `string[]` | `[]` | Deaktivierte Regel-IDs (werden unter `skipped` gelistet) |
| `onlyRules` | `string[]` | `[]` | Erlaubte Regel-IDs (leer führt alle Regeln aus) |
| `skipNotes` | `string` | `""` | Optionale Organisationsnotiz an jedem `skipped`-Grund |
| `timeoutMs` | `number` | `120000` | Kooperatives Zeitbudget in Millisekunden |

Regelspezifische Optionen siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur-Lesen & Offline**: Liest nur die übergebene FMEA-Tabelle; ändert keine Originale, schreibt nicht auf Datenträger, nutzt kein Netzwerk und ruft keine Modelle auf.
- **Kein Ersatz für Ingenieururteil**: Bewertet weder Vollständigkeit der Fehlerarten noch Plausibilität der Bewertungen oder Akzeptanz des Restrisikos.
- **Unternehmensspezifische Schwellen**: `FM-004` (`threshold: 0`) und `FM-006` (`values: []`) bleiben bis zur Konfiguration in `skipped[]`.
- **RPN vs. AIAG-VDA AP**: `FM-003` prüft standardmäßig S×O×D; für AP-Tabellen anpassen oder deaktivieren.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Methodenreferenzen**: GB/T 7826, IEC 60812, AIAG-VDA-FMEA-Handbuch

## Erweiterungen & fortgeschrittene Nutzung

- **Hochrisiko-Schwellen setzen**: `rules/fmea-table-check.yaml` kopieren, `triggerField` und `threshold` in `FM-004` konfigurieren und per `rulesFile` einbinden.
- **Kopfzeilen-Pflichtfelder erweitern**: Bei Bedarf `method` zu `fields` von `FM-007` hinzufügen.
- **Deinstallieren**: `dsh plugin --profile <name> remove dsh-fmea-table-check`.

## FAQ

**1. Warum erscheinen `FM-004` und `FM-006` standardmäßig unter `skipped`?**
Hochrisiko-Schwellen und Statuswerte sind unternehmensspezifisch; beide bleiben bis zur Konfiguration in `skipped[]`.

**2. Wie gehe ich bei AIAG-VDA AP statt RPN mit `FM-003` um?**
`"FM-003"` in `disabledRules` eintragen oder `resultField` und `factorFields` in einer eigenen Regeldatei anpassen.

**3. Führt Text statt Zahlen bei Auftreten/Entdeckung zum Absturz?**
Nein. `FM-003` vermerkt den Grund in `skipped` und gibt nicht-fatale `warnings` aus.

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Plugin-Familie, kombinierbar mit `dsh-ppap-check`, `dsh-spc-gbt-adapter` und `dsh-sop-sync-check`. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Lizenz [Apache-2.0](LICENSE).
