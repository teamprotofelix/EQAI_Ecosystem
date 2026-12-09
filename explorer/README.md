# EQAI Ecosystem Explorer v0.3

서비스 이용 관문인 EQAI Portal과 분리된 읽기 전용 지식 탐색 UI. 실제 심사판정, 서비스 실행, MCP, API 연동, 운영 헬스체크는 제공하지 않는다. `source_described`는 포털 설명의 존재, `classification`은 설계 분류, `proposed`는 미확정 연계 제안을 의미한다.

## Public deployment (v0.3.1)

[배포 설정과 롤백](../releases/v0.3.1.md). `--public`은 `publication.json`에 고정된 모든 공개 입력의 Git blob SHA-256과 정확히 일치해야 한다. 이 목록에는 4개 웹 자산, VERSION, 그래프, 3개 레지스트리/온톨로지 원본, 9개 문서가 포함된다. 해시는 콘텐츠 변경 탐지용이며 개인정보 자동 탐지나 서명은 아니다. 목록을 갱신하는 명령은 승인 자체가 아니며, 관리자가 PR의 공개 범위를 확인하고 병합한다. CI에서는 목록을 자동 갱신하지 않는다.

```sh
python scripts/build_explorer.py --public --output .build/public
python -m http.server 8080 --bind 127.0.0.1 --directory .build/public
```

`main` push 또는 `main`에서 수동 실행 시 기존 CI와 공개 모드 스모크 테스트를 모두 통과한 6개 웹 파일만 GitHub Pages로 배포한다. PR에서는 배포하지 않는다. 제안/후보는 public JSON에도 포함되므로 비공개 자료를 절대 넣지 않는다. 도메인/HTTPS 설정은 Pages 설정에서 별도로 확인한다.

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

`scripts/build_explorer.py`가 정해진 4개 웹 자산과 필드 선택된 노드·관계·9개 문서로 `snapshot.json` 및 `manifest.json`을 생성한다. 원본 레포·스키마·워크플로·합성 사례 원문 JSON·임의 파일·서비스의 repository 필드는 복사하지 않는다. 문서의 내용 자체는 운영자가 검토해야 한다. 해시 일치는 전송/버전 혼입 검사이지 서명 또는 진위 보증이 아니다. 같은 서버에서 manifest와 payload를 함께 조작하는 공격을 막는 인증 장치가 아니다.

브라우저는 같은 출처의 정적 JSON만 불러오며 CDN, 추적 스크립트, API 키, 외부 실행 요청이 없다. 등록된 HTTPS 링크는 사용자가 직접 클릭하는 경우에만 열린다. 자격증명 포함 URL을 차단한다. 이 사이트는 접근 제어를 구현하지 않으므로 **검토용 빌드를 공개 배포하지 않는다**. 공개 모드는 별도의 해시 정책 및 관리자 PR 승인으로만 배포한다. 특히 후보 데이터는 JSON에 포함되어 있어 UI에서 숨기는 것만으로 비공개가 되지 않는다.

## Test

```sh
python -m unittest discover -s tests -v
node --test tests/explorer.test.mjs
```

선택적인 실제 Chromium 브라우저 스모크 테스트: `python -m pip install playwright`, `python -m playwright install chromium` 후 빌드한 상태에서 `python scripts/smoke_explorer.py --site .build/explorer`를 실행한다. 이미 설치한 Chromium의 경로는 `--browser /path/to/chromium`으로 지정할 수 있다. CI는 기존 검증 및 신규 Python/Node 테스트·정적 빌드와 Playwright 1.57.0 브라우저 스모크 테스트를 실행한다. 호스팅 러너의 Google Chrome을 우선 사용하고, 없으면 Chromium을 설치한다. 실제 기기 및 스크린리더 검증은 별도이다.

## Next / v0.4

검색 평가 데이터, 근거 기반 질의, 버전 비교 등은 별도 PR에서 개발한다. 실제 서비스 상태 측정 및 연동은 별도 승인 사항이다.
