# EQAI Ecosystem Explorer v1.0

서비스 이용 관문인 EQAI Portal과 분리된 읽기 전용 지식 탐색 UI. 실제 심사판정, 서비스 실행, 원격 MCP, API 연동, 운영 헬스체크는 제공하지 않는다. `source_described`는 포털 설명의 존재, `classification`은 설계 분류, `proposed`는 미확정 연계 제안을 의미한다.

## Public deployment (v0.3.1)

[배포 설정과 롤백](../releases/v0.3.1.md). `--public`은 `publication.json`에 고정된 모든 공개 입력의 Git blob SHA-256과 정확히 일치해야 한다. 이 목록에는 27개 웹 자산, VERSION, 그래프, 3개 레지스트리/온톨로지 원본, 9개 문서가 포함된다. 해시는 콘텐츠 변경 탐지용이며 개인정보 자동 탐지나 서명은 아니다. 목록을 갱신하는 명령은 승인 자체가 아니며, 관리자가 PR의 공개 범위를 확인하고 병합한다. CI에서는 목록을 자동 갱신하지 않는다.

```sh
python scripts/build_explorer.py --public --output .build/public
python -m http.server 8080 --bind 127.0.0.1 --directory .build/public
```

`main` push 또는 `main`에서 수동 실행 시 기존 CI와 공개 모드 스모크 테스트를 모두 통과한 29개 웹 파일만 GitHub Pages로 배포한다. PR에서는 배포하지 않는다. 제안/후보는 public JSON에도 포함되므로 비공개 자료를 절대 넣지 않는다. 도메인/HTTPS 설정은 Pages 설정에서 별도로 확인한다.

## Review build

레포 루트에서 Python 3.10+로 실행한다.

```sh
python scripts/validate.py
python scripts/build_graph.py --check
python scripts/build_explorer.py
python -m http.server 8080 --bind 127.0.0.1 --directory .build/explorer
```

브라우저에서 `http://localhost:8080/`을 연다. `explorer/index.html`을 파일로 직접 열거나 소스 레포를 웹 서버 루트에 배치하지 않는다. HTTPS 또는 localhost에서 Web Crypto SHA-256 검증을 수행하며 실패 시 화면을 잠근다. 별도 출력 폴더가 필요하면 `python scripts/build_explorer.py --output .build/preview`를 사용한다. 전용 외부 출력 디렉터리도 지정할 수 있으나 관련 없는 기존 파일이 있으면 빌드는 중단된다.

## 기능

- 6개 영역 카드, 4개 노드 유형, 한·영·별칭·요약 검색, 영역 및 관계 상태 필터.
- 선택 노드 중심 SVG 이웃 지도, 키보드 조작, 전체 관계 목록, 상세 정보와 출처. 관계 방향은 목록 및 경로에서 명시한다.
- 무방향 최단 경로 (실행이나 인과 관계로 해석하지 않음). 표시 범위에 경로가 없으면 명시적으로 안내한다.
- 기본 범위는 64개 노드·73개 관계, 제안 포함 시 65개 노드·120개 관계 (현재 데이터 기준). 검색·유형·영역은 목록 필터이며 지도/경로 범위는 관계 상태와 제안 포함 여부에 따른다. 후보와 제안은 기본 제외하되 접근제어는 아니다.
- 9개 선정 문서의 본문 검색, 간단한 Markdown 문서 열람. 표, 제목, 목록, 코드 블록, 강조, HTTPS 링크를 안전하게 표시한다. 모든 Markdown 확장 및 Mermaid 렌더링은 지원하지 않는다. 선택되지 않은 상대 링크는 문자로 남긴다.
- 원본 그래프 SHA-256, 포털 기준 커밋, 데이터 기준일, 스냅샷 SHA-256, 버전 표시. 현재 관계 범위 JSON 다운로드에는 문서 원문이나 서비스 URL·상세 권한 정보가 들어가지 않는다.

## Data boundary

`scripts/build_explorer.py`가 정해진 27개 웹 자산과 필드 선택된 노드·관계·9개 문서로 `snapshot.json` 및 `manifest.json`을 생성한다. 원본 레포·스키마·워크플로·합성 사례 원문 JSON·임의 파일·서비스의 repository 필드는 복사하지 않는다. 문서의 내용 자체는 운영자가 검토해야 한다. 해시 일치는 전송/버전 혼입 검사이지 서명 또는 진위 보증이 아니다. 같은 서버에서 manifest와 payload를 함께 조작하는 공격을 막는 인증 장치가 아니다.

브라우저는 같은 출처의 정적 JSON만 불러오며 CDN, 추적 스크립트, API 키, 외부 실행 요청이 없다. 등록된 HTTPS 링크는 사용자가 직접 클릭하는 경우에만 열린다. 자격증명 포함 URL을 차단한다. 이 사이트는 접근 제어를 구현하지 않으므로 **검토용 빌드를 공개 배포하지 않는다**. 공개 모드는 별도의 해시 정책 및 관리자 PR 승인으로만 배포한다. 특히 후보 데이터는 JSON에 포함되어 있어 UI에서 숨기는 것만으로 비공개가 되지 않는다.

## Test

```sh
python -m unittest discover -s tests -v
node --test tests/*.test.mjs
node scripts/evaluate_search.mjs .build/explorer/snapshot.json
```

선택적인 실제 Chromium 브라우저 스모크 테스트: `python -m pip install playwright`, `python -m playwright install chromium` 후 빌드한 상태에서 `python scripts/smoke_explorer.py --site .build/explorer`를 실행한다. 이미 설치한 Chromium의 경로는 `--browser /path/to/chromium`으로 지정할 수 있다. CI는 기존 검증 및 신규 Python/Node 테스트·정적 빌드와 Playwright 1.57.0 브라우저 스모크 테스트를 실행한다. 호스팅 러너의 Google Chrome을 우선 사용하고, 없으면 Chromium을 설치한다. 실제 기기 및 스크린리더 검증은 별도이다.

## Knowledge Intelligence / v0.4

- 지식 인텔리전스 탭에서 검색 범위 선택, 명시적 후보 포함, 한·영/별칭 검색을 제공한다. 순위는 동일한 입력과 스냅샷에서 결정적이다. 검색은 NFKC, 소문자, Unicode 문자/숫자 토큰 기반의 부분문자열 일치이며, 형태소 분석·임베딩·LLM은 사용하지 않는다.
- 노드/관계 레코드 또는 문서 한 줄 안에서 모든 검색어가 일치해야 한다. 문서는 가장 높은 점수의 일치 줄 한 개를 원문 그대로 인용하고 줄 번호와 해시를 표시한다. 선택한 노드는 직접 등록된 관계만 추가 설명한다. 관계가 경로를 이룬다고 해서 실행 가능성이나 인과 관계를 증명하지 않는다.
- `UNKNOWN`은 현재 선택 범위에서 검색 일치 없음이며, 대상이 존재하지 않는다는 뜻이 아니다. 빈 입력·과도한 길이·토큰 수는 별도의 입력 오류로 처리한다. 공개 문서는 후보를 언급할 수 있다. 이 옵션은 공개 데이터 접근제어가 아니다.
- 검색은 최대 160 Unicode 코드 포인트와 16개 고유 토큰, 결과 20개 표시로 제한한다. 사용자 질의는 메모리에서만 처리하며 외부 호출이나 저장 기능은 없다. 원본 및 관계 메타데이터는 기존의 안전한 정적 스냅샷을 사용한다.
- [검색 평가와 실행 방법](../evaluation/search-evaluation.md), [v0.4.0 릴리스](../releases/v0.4.0.md).

## Connected Intelligence / v0.5

상단의 Light/Dark/System, KO/EN/日本語 선택 기능은 [표시 설정 안내](PREFERENCES.md)를 참고한다. 원문, ID, 실제 검색 값은 그대로 보존한다. 테마와 언어는 브라우저 로컬에만 저장된다. 외부 번역 API를 호출하지 않는다.

[MCP 로컬 stdio 서버](../mcp/README.md)는 웹사이트와 동일한 공개 스냅샷을 조회하지만 Pages에서는 실행되지 않는다. 원격 호스팅, 서비스 실행 및 쓰기 권한은 후속 별도 설계 사항이다.

## Knowledge Reasoning / v0.6

별도 [지식 추론 화면 및 규칙 계약](REASONING.md)은 같은 스냅샷과 기존 테마·언어 설정을 사용한다. 네 가지 고정 규칙의 결론 및 원본 전제를 검사하고 JSON 증명을 다운로드할 수 있다. 이 결과는 원본 그래프에 쓰지 않는다. 기존 무방향 관계 경로와 논리 규칙 추론은 서로 다른 기능이다. 등록 메타데이터에서 도출한 후보 결론이며 실제 실행·법적 판단은 아니다.

## Collaborative Intelligence / v0.7

[지식 협력 화면](COLLABORATION.md)에서 교환 패킷의 원본 증명을 재현하고 비교하며 검증된 패킷의 로컬 검토 기록을 다운로드한다. [교환 계약](../standards/reasoning-exchange.md)과 JSON Schema를 참고한다. MCP는 기존 6개 조회 도구와 4개 신규 추론·교환 도구를 제공한다. 파일 데이터는 브라우저에만 남고, 공유 저장·실제 에이전트 통신·실행 권한은 제공하지 않는다.

## Contextual Intelligence / v0.8

[업무 맥락 탐색](CONTEXT.md)에서 명시적 업무 이벤트에 따른 추천과 원본 관계, 정책 신호, 기존 추론 규칙 적용 가능성을 확인한다. 모든 결과는 검토 전 상태이며 실행 권한을 부여하지 않는다. 27개 웹 자산과 두 JSON 생성물만 배포하고 공개 입력 41개 해시를 고정한다. 외부 이벤트 수집·서비스 자동 호출은 포함하지 않는다.

## Adaptive Intelligence / v0.9

[적응 지능 탐색](ADAPTIVE.md)에서 추천된 두 서비스에 대한 선호를 기록하고 학습용·검증용 맥락을 분리해 순위 개선 후보를 평가한다. 실제 정책과 그래프는 바뀌지 않는다. 합성 예제는 사용자 평가가 아니며 검토 의견은 미인증 기록이다. 피드백 및 분석은 로컬 메모리와 사용자가 다운로드한 파일에만 존재한다.

## Ambient Workspace / v1.0

[통합 업무 지원](AMBIENT.md)에서 명시적 업무 상황에 대해 기존 추천, 개념 검색, 첫 지원 규칙 증명 및 재현, 선택적 피드백 비교를 연결한다. 검증된 동일 스냅샷에서 재실행하여 정확한 처리 기록을 대조할 수 있다. 기록은 서명 또는 영구 감사 원장이 아니며 검토 의견은 승인이나 실행 권한을 부여하지 않는다. 27개 정적 자산 및 두 JSON 생성물만 Pages로 게시한다. [계약 및 경계](../standards/ambient-receipt.md).
