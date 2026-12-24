# dsh-fmea-table-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,391** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-fmea-table-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-fmea-table-check` गुणवत्ता और प्रक्रिया इंजीनियरों के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन, केवल-पढ़ने वाला चेकिंग प्लगइन है। यह JSON या YAML FMEA वर्कशीट पढ़ता है और 8 डेटा-संचालित नियम (`FM-001` से `FM-008`) चलाता है।

![dsh-fmea-table-check tool card screenshot](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-fmea-table-check
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

पैकेज बनाएँ और बंडल किया गया नमूना (`samples/quickstart/input/FM-001-unsafe.json`) चलाएँ:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

अपेक्षित सारांश आउटपुट: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपनी FMEA वर्कशीट पर `fmea_table_check` चलाने के लिए DeepSeek Harness से कहें:

```text
Run fmea_table_check on samples/quickstart/input/FM-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **8 डेटा-संचालित FMEA नियम (`FM-001`–`FM-008`)**: विफलता श्रृंखला, सकारात्मक संख्यात्मक गंभीरता, RPN अंकगणित (`tolerance: 0`), उच्च-जोखिम अनुशंसित कार्रवाई (`FM-004`), स्वामी और देय तिथि (`FM-005`), स्थिति सूचियाँ (`FM-006`), हेडर घोषणाएँ और प्लेसहोल्डर जांचता है।
- **द्विभाषी हेडर संगतता**: मूल हेडर सुरक्षित रखते हुए चीनी और अंग्रेज़ी कॉलम नामों का मिलान करता है।
- **स्पष्ट `skipped` रिपोर्टिंग**: अनकॉन्फ़िगर नियम (`FM-004` `threshold: 0`, `FM-006` खाली `values`) चुपचाप पास होने के बजाय `skipped[]` में रिपोर्ट होते हैं।
- **AIAG-VDA अनुकूलनशीलता**: RPN के बजाय AP वर्कशीट के लिए `FM-003` फ़ील्ड अनुकूलित करें या अक्षम करें।

## यह कैसे काम करता है

![dsh-fmea-table-check workflow diagram](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. स्रोत फ़ाइलों को बदले बिना `file` या इनलाइन `material` से FMEA वर्कशीट लोड करता है।
2. चार समानांतर सतहों पर कॉलम सामान्यीकृत करता है।
3. `rules/fmea-table-check.yaml` के सक्षम नियमों का मूल्यांकन करता है और `issues[]` व `skipped[]` अलग करता है।
4. संरचित `markdown` रिपोर्ट, `reportJson`, `issueCount` और `skippedCount` लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `fmea_table_check` | `R0` (केवल-पढ़ने के लिए) | स्थानीय JSON/YAML FMEA वर्कशीट पढ़ता है और पंक्ति-स्तरीय निष्कर्ष लौटाता है |

पूर्ण पैरामीटर और सभी 8 नियम परिभाषाओं के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली होने पर सभी चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा गया वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में सहयोगी टाइमआउट बजट |

नियम-स्तरीय विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: मूल फ़ाइलों को नहीं बदलता, डिस्क पर नहीं लिखता, नेटवर्क कॉल नहीं करता।
- **इंजीनियरिंग जोखिम निर्णय का विकल्प नहीं**: अवशिष्ट जोखिम की स्वीकार्यता का आकलन नहीं करता।
- **संगठन-परिभाषित जोखिम मानदंड**: कॉन्फ़िगर होने तक `FM-004` और `FM-006` `skipped[]` में रहते हैं।
- **RPN बनाम AIAG-VDA AP**: `FM-003` डिफ़ॉल्ट रूप से S×O×D मानता है; AP तालिकाओं के लिए अक्षम या पुन: कॉन्फ़िगर करें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **विधि संदर्भ**: GB/T 7826, IEC 60812 और AIAG-VDA FMEA हैंडबुक

## विस्तार और उन्नत उपयोग

- **उच्च-जोखिम सीमाएँ कॉन्फ़िगर करें**: `rules/fmea-table-check.yaml` कॉपी करें और `FM-004` में `threshold` सेट करें।
- **हेडर विधि फ़ील्ड आवश्यक करें**: `FM-007` `fields` में `method` जोड़ें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-fmea-table-check` चलाएँ।

## सामान्य प्रश्न

**1. `FM-004` और `FM-006` डिफ़ॉल्ट रूप से `skipped` में क्यों हैं?**  
उच्च-जोखिम सीमाएँ और कार्रवाई स्थिति शब्दावली संगठन-विशिष्ट नीतियाँ हैं।

**2. RPN के बजाय AIAG-VDA AP के साथ इसका उपयोग कैसे करें?**  
`"FM-003"` को `disabledRules` में जोड़ें या कस्टम नियम पैक में `resultField` और `factorFields` अनुकूलित करें।

**3. यदि Occurrence या Detection में गैर-संख्यात्मक पाठ हो तो क्या होता है?**  
पार्सर क्रैश नहीं होता; `FM-003` `skipped` कारण दर्ज करता है और `warnings` उत्सर्जित करता है।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-ppap-check`, `dsh-spc-gbt-adapter` और `dsh-sop-sync-check` के साथ जुड़ता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->
