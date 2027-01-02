# dsh-fmea-table-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-fmea-table-check`는 품질 및 공정 엔지니어를 위한 DeepSeek Harness(DSH) 오프라인 로컬 읽기 전용 FMEA 표 점검 플러그인입니다. 중·영문 헤더를 지원하는 JSON/YAML FMEA 분석표를 읽어 `rules/fmea-table-check.yaml`(`FM-001`–`FM-008`)에 따라 고장모드/영향/원인 사슬, 심각도 수치 유효성, RPN 곱셈(`severity × occurrence × detection`), 고위험 조치 여부, 담당자·기한, 조치 상태 어휘, 헤더 대상 선언 및 템플릿 플레이스홀더 잔존을 행·열 단위로 점검합니다.

![dsh-fmea-table-check 도구 카드](docs/assets/dsh-fmea-table-check-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-fmea-table-check
```

### 2. 오프라인 빠른 검증

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

예상 요약: `fmea_table_check: 1 issue(s) — error 0, warn 1, info 0`(`skipped: 2`).

![빠른 시작 실행 화면](docs/assets/quickstart.png)

## 핵심 기능

- **8개 데이터 기반 FMEA 규칙(`FM-001`–`FM-008`)**: 고장 사슬 완전성, 양수 심각도 검증, RPN 곱셈 일치(오차 `0`), 고위험 조치 트리거(`FM-004`), 담당자·기한 완결(`FM-005`), 상태 허용 목록(`FM-006`), 헤더 분석 대상 선언 및 플레이스홀더 검출을 지원합니다.
- **한·중·영 헤더 호환 및 원본 열 이름 보존**: 대소문자·공백·하이픈을 무시하고 매칭하며 결과에 원래 열 이름을 그대로 표시합니다.
- **미설정 규칙의 명시적 `skipped` 기록**: `FM-004`(`threshold: 0`)와 `FM-006`(`values: []`)은 조직 기준을 설정하기 전까지 묵시적 통과 대신 `skipped[]`에 기록됩니다.
- **AIAG-VDA AP 체계 대응**: RPN 대신 조치 우선순위(AP)를 사용하는 표는 `FM-003`을 조정하거나 비활성화할 수 있습니다.

## 작동 방식

![dsh-fmea-table-check 검증 흐름도](docs/assets/dsh-fmea-table-check-flow-v5-light.svg)

1. `file` 경로 또는 `material` 인라인 텍스트에서 JSON/YAML FMEA 표를 읽기 전용으로 로드합니다.
2. 헤더·분석 사슬·평점·조치 4개 영역의 열을 정규화하되 원본 열 이름을 보존합니다.
3. `rules/fmea-table-check.yaml`의 활성 규칙을 실행해 차이는 `issues[]`, 미설정·파싱 불가 항목은 `skipped[]`에 기록합니다.
4. `markdown` 보고서, `reportJson`, `issueCount`, `skippedCount`를 반환합니다.

## 명령, 도구 및 UI

| 도구 | 권한 수준 | 주요 역할 |
| --- | --- | --- |
| `fmea_table_check` | `R0`(읽기 전용) | 로컬 JSON/YAML FMEA 분석표를 읽어 행 단위 차이 보고서와 요약 건수 출력 |

전체 도구 매개변수, 8개 규칙 정의 및 규칙별 옵션은 [docs/configuration.md](docs/configuration.md)를 참조하세요.

## 구성

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/fmea-table-check.yaml` | 패키지 루트 기준 YAML 규칙 파일 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped`에 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비우면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유 뒤에 붙일 조직 메모 |
| `timeoutMs` | `number` | `120000` | 협력적 타임아웃 예산(밀리초) |

규칙별 세부 옵션은 [docs/configuration.md](docs/configuration.md)를 참조하세요.

## 보안 경계, 권한 및 알려진 제한

- **순수 읽기 전용·외부 통신 없음**: 전달받은 FMEA 표만 읽으며 원본 수정, 디스크 쓰기, 네트워크 접근, 모델 호출을 하지 않습니다.
- **엔지니어링 위험 평가 대체 불가**: 고장모드 누락 여부, 평점 타당성, 잔여 위험 수용 여부는 판단하지 않습니다.
- **기관별 기준 설정 필요**: `FM-004`(`threshold: 0`)와 `FM-006`(`values: []`)은 설정 전까지 `skipped[]`에 남습니다.
- **AIAG-VDA AP 적응**: `FM-003`은 기본적으로 S×O×D 곱셈을 검사하므로 AP 기반 표에서는 조정하거나 비활성화하세요.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`(순수 ESM)
- **참조 방법론**: GB/T 7826, IEC 60812, AIAG-VDA FMEA 핸드북

## 확장 및 고급 사용

- **고위험 기준 설정**: `rules/fmea-table-check.yaml`을 복사해 `FM-004`의 `triggerField`와 `threshold`를 지정한 뒤 `rulesFile`로 연결합니다.
- **헤더 필수 항목 확장**: 필요 시 `FM-007`의 `fields`에 `method`를 추가합니다.
- **제거**: `dsh plugin --profile <name> remove dsh-fmea-table-check` 실행.

## FAQ

**1. `FM-004`와 `FM-006`이 기본으로 `skipped`에 나타나는 이유는 무엇인가요?**
고위험 임계값과 상태 어휘는 기관별 품질 기준이므로 출고 시 비워 두고 `skipped`로 기록하며, 설정 후 자동 실행됩니다.

**2. AIAG-VDA의 AP를 사용할 때 `FM-003`은 어떻게 처리하나요?**
`disabledRules: ["FM-003"]`으로 끄거나 사용자 지정 규칙에서 `resultField`와 `factorFields`를 수정합니다.

**3. 발생도나 검출도에 문자열이 들어 있어도 오류가 나지 않나요?**
네. 숫자로 파싱할 수 없으면 `FM-003`이 사유를 `skipped`와 `warnings`에 기록하고 안전하게 진행합니다.

## 생태계 및 상호운용성

PerryLink DSH 플러그인 제품군 구성원으로 `dsh-ppap-check`, `dsh-spc-gbt-adapter`, `dsh-sop-sync-check`와 함께 활용할 수 있습니다. 전체 카탈로그는 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다. [Apache-2.0](LICENSE) 라이선스.
