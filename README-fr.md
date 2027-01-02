# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-fmea-table-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule pour ingénieurs qualité et procédés. Il lit une feuille AMDEC/FMEA JSON ou YAML (en-têtes chinois ou anglais) et applique 8 règles pilotées par données (`FM-001` à `FM-008` dans `rules/fmea-table-check.yaml`) : chaîne mode/effet/cause de défaillance, gravité numérique positive, produit IPR/RPN (`severity × occurrence × detection`), actions pour risques élevés, responsables et échéances, vocabulaire de statuts, déclaration d'objet d'en-tête et résidus de modèles.

![Carte outil dsh-fmea-table-check](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. Lancer la vérification rapide hors ligne

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Résumé attendu : `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Capture de démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités principales

- **8 règles FMEA pilotées par données (`FM-001`–`FM-008`)** : Chaîne de défaillance, gravité numérique, arithmétique RPN (`tolerance: 0`), actions à haut risque (`FM-004`), responsable et échéance (`FM-005`), liste de statuts (`FM-006`), en-tête et marqueurs de modèle.
- **En-têtes bilingues avec conservation des noms d'origine** : Associe colonnes chinoises et anglaises sans sensibilité à la casse et conserve les libellés d'origine dans les constats.
- **Suivi explicite des règles `skipped`** : Les règles d'entreprise non configurées (`FM-004` `threshold: 0`, `FM-006` `values: []`) apparaissent dans `skipped[]` au lieu de passer silencieusement.
- **Adaptation AIAG-VDA AP** : Adaptez ou désactivez `FM-003` pour les tableaux utilisant la Priorité d'Action (AP) au lieu du RPN.

## Fonctionnement

![Diagramme de flux dsh-fmea-table-check](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. Charge en lecture seule la feuille FMEA JSON/YAML via `file` ou `material`.
2. Normalise les colonnes sur quatre surfaces (en-tête, chaîne de défaillance, cotations, actions) en gardant les noms d'origine.
3. Exécute les règles actives de `rules/fmea-table-check.yaml`, orientant les écarts vers `issues[]` et les contrôles ignorés vers `skipped[]`.
4. Retourne `markdown`, `reportJson`, `issueCount` et `skippedCount`.

## Commandes, outils et interface

| Outil | Niveau de permission | Rôle |
| --- | --- | --- |
| `fmea_table_check` | `R0` (lecture seule) | Lit une feuille FMEA locale JSON/YAML et renvoie les écarts ligne par ligne |

Consultez [docs/configuration.md](docs/configuration.md) pour tous les paramètres et les 8 règles.

## Configuration

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | Chemin du fichier de règles YAML relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs des règles désactivées (consignées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche des règles à exécuter (vide = toutes) |
| `skipNotes` | `string` | `""` | Note d'entreprise facultative ajoutée à chaque motif `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Options par règle détaillées dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Lit uniquement la feuille fournie ; ne modifie pas les originaux, n'écrit rien sur disque, n'accède pas au réseau et n'appelle aucun modèle.
- **Ne remplace pas le jugement d'ingénierie** : N'évalue ni l'exhaustivité des modes de défaillance ni la pertinence des cotations ou du risque résiduel.
- **Critères définis par l'organisation** : `FM-004` (`threshold: 0`) et `FM-006` (`values: []`) restent dans `skipped[]` tant qu'ils ne sont pas configurés.
- **RPN vs AIAG-VDA AP** : `FM-003` vérifie S×O×D par défaut ; adaptez ou désactivez-la pour les tableaux AP.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Références** : GB/T 7826, IEC 60812 et manuel FMEA AIAG-VDA

## Extensions et usage avancé

- **Configurer les seuils de haut risque** : Copiez `rules/fmea-table-check.yaml`, définissez `triggerField` et `threshold` sur `FM-004`, puis référencez-le via `rulesFile`.
- **Exiger le champ méthode en en-tête** : Ajoutez `method` à `fields` de `FM-007`.
- **Désinstaller** : `dsh plugin --profile <name> remove dsh-fmea-table-check`.

## FAQ

**1. Pourquoi `FM-004` et `FM-006` figurent-elles par défaut dans `skipped` ?**
Les seuils de haut risque et statuts d'action sont propres à chaque organisation ; elles restent dans `skipped[]` jusqu'à configuration.

**2. Comment gérer `FM-003` avec AIAG-VDA AP au lieu du RPN ?**
Ajoutez `"FM-003"` à `disabledRules` ou adaptez `resultField` et `factorFields` dans un fichier de règles personnalisé.

**3. Un texte non numérique dans Occurrence ou Détection provoque-t-il un plantage ?**
Non. `FM-003` consigne la raison dans `skipped` et émet des `warnings` non fatals.

## Écosystème et interopérabilité

Membre de la famille PerryLink DSH, compatible avec `dsh-ppap-check`, `dsh-spc-gbt-adapter` et `dsh-sop-sync-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Licence [Apache-2.0](LICENSE).
