# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन स्थानीय रीड-ओनली प्लगइन

## परिचय

`dsh-fmea-table-check` गुणवत्ता और प्रक्रिया इंजीनियरों के लिए DeepSeek Harness (DSH) का ऑफ़लाइन, स्थानीय रीड-ओनली FMEA तालिका जांच प्लगइन है। यह चीनी और अंग्रेज़ी हेडर वाले JSON/YAML FMEA वर्कशीट पढ़ता है और `rules/fmea-table-check.yaml` (`FM-001`–`FM-008`) के अनुसार विफलता श्रृंखला, गंभीरता मान, RPN गुणनफल (`severity × occurrence × detection`), उच्च-जोखिम कार्रवाई, उत्तरदायी व समयसीमा, स्थिति शब्दावली, हेडर विषय और प्लेसहोल्डर की पंक्ति-दर-पंक्ति जांच करता है।

![dsh-fmea-table-check टूल कार्ड](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. ऑफ़लाइन त्वरित सत्यापन

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

अपेक्षित सारांश: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`)।

![त्वरित शुरुआत स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **8 डेटा-चालित FMEA नियम (`FM-001`–`FM-008`)**: विफलता श्रृंखला पूर्णता, धनात्मक गंभीरता, RPN गुणन (`tolerance: 0`), उच्च-जोखिम कार्रवाई (`FM-004`), स्वामी व नियत तिथि (`FM-005`), स्थिति अनुमति सूची (`FM-006`), हेडर घोषणा और प्लेसहोल्डर जांच।
- **द्विभाषी हेडर समर्थन**: चीनी और अंग्रेज़ी कॉलम नामों का केस-इनसेंसिटिव मिलान करते हुए मूल कॉलम नाम सुरक्षित रखता है।
- **स्पष्ट `skipped` लेखांकन**: अनकॉन्फ़िगर संगठन नीतियां (`FM-004` `threshold: 0`, `FM-006` `values: []`) चुपचाप पास होने के बजाय `skipped[]` में दर्ज होती हैं।
- **AIAG-VDA AP अनुकूलन**: RPN के बजाय Action Priority (AP) उपयोग करने पर `FM-003` को समायोजित या अक्षम किया जा सकता है।

## कार्यप्रणाली

![dsh-fmea-table-check कार्यप्रवाह आरेख](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. `file` या `material` से JSON/YAML FMEA तालिका को रीड-ओनली लोड करता है।
2. हेडर, विफलता श्रृंखला, रेटिंग और कार्रवाई — चार समानांतर सतहों पर कॉलम सामान्यीकृत करता है।
3. `rules/fmea-table-check.yaml` के सक्रिय नियम चलाकर अंतर `issues[]` में और अपूर्ण/अनकॉन्फ़िगर जांच `skipped[]` में लिखता है।
4. `markdown`, `reportJson`, `issueCount` और `skippedCount` लौटाता है।

## कमांड, टूल और UI

| टूल | अनुमति स्तर | मुख्य उद्देश्य |
| --- | --- | --- |
| `fmea_table_check` | `R0` (रीड-ओनली) | स्थानीय JSON/YAML FMEA तालिका पढ़कर पंक्ति-स्तरीय अंतर रिपोर्ट देता है |

विस्तृत पैरामीटर और सभी 8 नियम [docs/configuration.md](docs/configuration.md) में देखें।

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | पैकेज रूट के सापेक्ष YAML नियम फ़ाइल पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए गए नियम ID (`skipped` में दर्ज) |
| `onlyRules` | `string[]` | `[]` | केवल चलाने योग्य नियम ID (खाली होने पर सभी नियम) |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण के साथ संलग्न संगठन टिप्पणी |
| `timeoutMs` | `number` | `120000` | सहकारी टाइमआउट बजट (मिलीसेकंड) |

नियम-स्तरीय विकल्प [docs/configuration.md](docs/configuration.md) में देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **पूर्ण रीड-ओनली व ऑफ़लाइन**: केवल दी गई FMEA तालिका पढ़ता है; मूल फ़ाइल नहीं बदलता, डिस्क पर नहीं लिखता और नेटवर्क/मॉडल कॉल नहीं करता।
- **इंजीनियरिंग निर्णय का विकल्प नहीं**: विफलता मोड की पूर्णता, स्कोर औचित्य या अवशिष्ट जोखिम स्वीकार्यता का निर्णय नहीं करता।
- **संगठन-परिभाषित मानदंड**: `FM-004` (`threshold: 0`) और `FM-006` (`values: []`) कॉन्फ़िगर होने तक `skipped[]` में रहते हैं।
- **AIAG-VDA AP अनुकूलन**: `FM-003` डिफ़ॉल्ट रूप से S×O×D गुणन जांचता है; AP तालिकाओं के लिए इसे अक्षम या अनुकूलित करें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (शुद्ध ESM)
- **संदर्भ मानक**: GB/T 7826, IEC 60812, AIAG-VDA FMEA हैंडबुक

## विस्तार और उन्नत उपयोग

- **उच्च-जोखिम सीमा सेट करें**: `rules/fmea-table-check.yaml` की प्रति बनाएं, `FM-004` के लिए `triggerField`/`threshold` सेट करें और `rulesFile` से लोड करें।
- **हेडर फ़ील्ड विस्तार**: आवश्यकतानुसार `FM-007` के `fields` में `method` जोड़ें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-fmea-table-check`।

## FAQ

**1. `FM-004` और `FM-006` डिफ़ॉल्ट रूप से `skipped` में क्यों दिखते हैं?**
उच्च-जोखिम सीमा और स्थिति शब्दावली संगठन-विशिष्ट नीतियां हैं; कॉन्फ़िगर होने तक दोनों `skipped[]` में रहते हैं।

**2. AIAG-VDA AP उपयोग करने पर `FM-003` को कैसे संभालें?**
`disabledRules: ["FM-003"]` जोड़ें या कस्टम नियम फ़ाइल में `resultField` व `factorFields` बदलें।

**3. क्या गैर-संख्यात्मक मान होने पर प्लगइन क्रैश होगा?**
नहीं। पार्सर सुरक्षित रहता है और `FM-003` कारण को `skipped` व `warnings` में दर्ज करता है।

## इकोसिस्टम और अंतरसंचालनीयता

यह PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-ppap-check`, `dsh-spc-gbt-adapter` व `dsh-sop-sync-check` के साथ काम करता है। पूरा कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` क्रमशः `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। [Apache-2.0](LICENSE) लाइसेंस।
