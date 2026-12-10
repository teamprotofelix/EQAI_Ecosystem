# EQAI Ecosystem

**Knowledge · Intelligence · Evidence · Human Judgment**

> From AI tools to AI services. From AI services to an AI ecosystem. From an AI ecosystem to ambient intelligence.

**v1.0.0 — Ambient AI Ecosystem | 2026-12-10 | PR proposal**

EQAI Ecosystem is the central knowledge repository and architectural blueprint of the Examination Quality AI (EQAI) initiative. It connects independently operated tools, research, knowledge and human oversight without consolidating their implementations into a single application.

This repository is a documentation and metadata foundation, not a live assessment engine or an official decision-making authority. Portal labels describe a source snapshot, not measured uptime, accuracy or authorization. Proposed connections are not deployed integrations.

[EQAI Portal](https://eqai.moip.ai.kr/) · [Portal source](https://github.com/teamprotofelix/eqai) · [Ecosystem repository](https://github.com/teamprotofelix/EQAI_Ecosystem)

## 한국어 소개

EQAI 생태계는 심사품질을 중심으로 인간의 전문 지식, AI 추론, 근거 검증, 연구·교육을 연결하는 연합형 지식 체계이다. 각 서비스는 독립적으로 발전하고, 공통의 철학과 정보 규격을 통해 성과를 공유한다. 이 저장소는 서비스 자체를 운영하는 서버가 아니라 생태계의 설계도이자 지속적으로 갱신하는 장기 기억이다.

### 여섯 영역

| Domain | 역할 |
| --- | --- |
| Work | 심사·품질진단 및 일상 업무 지원 |
| Knowledge | 진단기준·규칙·스킬·개념의 구조화 |
| Intelligence | AI 모델·에이전트·기호 및 문맥 추론 |
| Research | 독립적 연구·실험·미래 기술 탐색 |
| Learning | 교육·게임·사전점검·AI 활용 문화 |
| Network | 파트너 및 외부 연구 협력 |

한 서비스는 여러 영역에 속할 수 있다. 분류는 이 저장소의 제안이며 운영 사이트 메뉴를 변경하지 않는다.

### Start here / 주요 문서

| 문서 | 내용 |
| --- | --- |
| [VISION.md](VISION.md) | 2030 비전 및 성공 조건 |
| [CHARTER.md](CHARTER.md) | 생태계 헌장, 권한과 책임 |
| [PRINCIPLES.md](PRINCIPLES.md) | 설계 및 AI 운영 원칙 |
| [ROADMAP.md](ROADMAP.md) | 단계별 개발 목표·종료 기준 |
| [registry/README.md](registry/README.md) | 레지스트리 해석 및 갱신 방법 |
| [services/CATALOG.md](services/CATALOG.md) | 서비스 목록 (자동 생성) |
| [architecture/ecosystem-overview.md](architecture/ecosystem-overview.md) | 전체 구성과 데이터 경계 |
| [governance/data-classification.md](governance/data-classification.md) | 정보 공개 및 보안 |
| [evaluation/README.md](evaluation/README.md) | 평가 방법과 합격 기준 설계 |
| [AGENTS.md](AGENTS.md) | AI 개발 에이전트 지침 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 기여 및 PR 절차 |
| [UPLOAD.md](UPLOAD.md) | PR 파일 업로드 및 로컬 검증 |

## v1.0.0 Ambient AI Ecosystem

통합 업무 지원 화면은 명시적으로 선택한 업무 이벤트와 선택적 관심 노드를 기반으로 기존 Context 추천, 관련 개념의 근거 검색, 우선 적용 가능 규칙의 증명 생성 및 재실행, 선택적 피드백 분석을 한 흐름으로 연결한다. 모든 결과는 동일한 검증된 공개/검토 스냅샷에 고정되며, 추천 관계 원본은 중복 제거한 배열에 보존하고 증명은 교환 패킷으로 보존한다. 버전과 해시가 일치하는 처리 기록만 정확하게 재현된다. 기록과 인간 검토 의견은 로컬 JSON으로 다운로드할 수 있으나 인증된 승인·감사 원장·실행 권한이 아니다. 기존 추천 정책은 변경되지 않는다. 로컬 MCP에 통합 실행 및 기록 재현 도구 2개를 추가한다(총 16개 읽기 전용 도구).

v1.0.0은 **공개 메타데이터 기반의 통합 지원 프로토타입**의 정식 릴리스 목표이지 실제 업무의 자율 감시·자동 처리·공식 심사 판단을 인증한 릴리스가 아니다. 인증·권한·운영 감사·독립 성능 평가·실제 서비스 계약은 후속 별도 검토 사항이다.

[Ambient Workspace](explorer/AMBIENT.md) · [처리 기록 계약](standards/ambient-receipt.md) · [v1.0.0 PR 안내](releases/v1.0.0.md)

## v0.9.0 Adaptive Intelligence

적응 지능 화면에서 두 추천 서비스 중 더 적합한 서비스를 명시적으로 선택하여 비교 피드백을 만든다. 업무 이벤트·관심 대상 조합을 학습용과 검증용으로 분리하고, 학습 데이터에만 기반하여 최대 ±4점의 서비스별·이벤트별 순위 보정 후보를 생성한다. 검증용 비교에서 개선이 있고 퇴행이 없을 때만 검토 후보가 된다. 실제 추천 정책은 변경되지 않으며, 기존 후보 범위와 근거는 그대로 유지한다. 피드백·분석·미인증 검토 의견을 로컬 JSON으로 저장할 수 있다. 합성 예제는 실제 평가가 아니며 정책 PR 요청 의견을 생성할 수 없다. 로컬 MCP에 두 읽기 전용 분석 도구를 추가한다. 실제 심사자료, 개인정보, 자동 수집, 승인·정책 적용 및 외부 학습은 제공하지 않는다.

[Adaptive Explorer](explorer/ADAPTIVE.md) · [피드백 계약](standards/feedback.md) · [v0.9.0 PR 안내](releases/v0.9.0.md)

## v0.8.0 Contextual Intelligence

업무 맥락 화면에서 6개 가상 업무 이벤트와 선택적인 등록 서비스·개념을 지정해 관련 서비스, 지식 개념, 에이전트 역할 및 적용 가능한 추론 규칙을 추천한다. 명시적인 정책 점수와 원본 등록 관계를 구분하며, 후보 및 제안 관계는 제외한다. 규칙 후보는 기존 추론 엔진으로 재현 가능한 경우에만 표시한다. 추천 결과는 버전·스냅샷 해시·정책·근거와 함께 JSON으로 내보낼 수 있다. 추천은 실제 서비스 실행, 가용성 또는 심사판정을 보증하지 않으며 인간 검토가 필요하다. 로컬 MCP에 `list_context_options`, `recommend_context`를 추가해 총 12개의 읽기 전용 도구를 제공한다. 실제 사건 정보, 이벤트 감시, 원격 서비스 실행 및 자동 승인 기능은 제공하지 않는다.

[Context Explorer](explorer/CONTEXT.md) · [맥락 계약](standards/work-context.md) · [v0.8.0 PR 안내](releases/v0.8.0.md)

## v0.7.0 Collaborative Intelligence

Explorer의 지식 협력 화면에서 버전·규칙·스냅샷 해시로 고정된 JSON 교환 패킷을 생성·가져오기·재검증·비교한다. 동일 질의의 결론과 원본 전제를 다시 계산하고, 변조 또는 재현 불일치와 비교 조건 불일치를 구분한다. UNKNOWN은 부정이 아니며 발신자 이름은 미인증 표시이다. 검증된 패킷에 대해 사용자가 로컬 검토 의견을 다운로드할 수 있지만, 인증된 승인이나 실행 권한을 부여하지 않는다. MCP의 기존 6개 조회 도구에 4개 읽기 전용 추론/교환 도구를 추가했다. 실제 에이전트 통신, 원격 호스팅, 공유 저장 및 자동 판단은 포함하지 않는다.

[협력 화면](explorer/COLLABORATION.md) · [교환 계약](standards/reasoning-exchange.md) · [MCP 안내](mcp/README.md) · [v0.7.0 PR 안내](releases/v0.7.0.md)

## v0.6.0 Knowledge Reasoning

Explorer의 지식 추론 링크에서 네 가지 제한 추론 규칙을 실행한다. 공통 등록 영역, 기술 경유 개념 연관, 상위 개념, 에이전트 역할 영역을 원본 그래프의 방향·유형·검증 상태에 따라 도출한다. 각 결론은 규칙 버전, 원본 전제 관계, 그래프 및 스냅샷 SHA-256과 함께 확인 및 JSON 내보내기가 가능하다. 제안 전제는 명시적으로 포함해도 가설로 표시한다. UNKNOWN은 증명 부족이고 INVALID는 잘못된 입력이다. 원본 그래프에는 추론 결과를 추가하지 않는다. 인간 검토와 실행 불가 상태를 유지하며 법적 판단이나 서비스 연동을 보증하지 않는다.

[추론 계약 및 사용법](explorer/REASONING.md) · [회귀 질의](evaluation/reasoning-queries.json) · [v0.6.0 PR 안내](releases/v0.6.0.md)

## v0.5.0 Connected Intelligence

공개용 스냅샷을 읽는 로컬 MCP stdio 서버를 추가한다. AI 에이전트는 서비스 목록, 노드 상세, 직접 관계, 근거 검색, 문서 줄 단위 조회 및 스냅샷 정보를 사용할 수 있다. v0.4 검색 엔진과 공개 스냅샷을 재사용하며, 쓰기·서비스 실행·HTTP 서버·원격 API 호출은 제공하지 않는다. MCP 2025-11-25 초기화 방식만 지원하는 로컬 프로토타입이다. GitHub Pages는 정적 파일 호스팅만 수행하므로 MCP 서버가 사이트 주소에서 자동으로 작동하는 것은 아니다.

Explorer 상단에서 Light / Dark / System 테마와 한국어 / English / 日本語 화면 표시를 즉시 변경할 수 있다. 시스템 테마 변경을 따르며, 선택값은 지원되는 브라우저에서 로컬에 저장한다. 메뉴, 상태, 현재 등록된 노드·문서 명칭을 현지화하고 원문 인용·등록 설명·검색어·ID는 그대로 보존한다. 검색 데이터는 기존 등록 한글·영문·별칭을 사용한다.

[MCP 설치 및 호출 계약](mcp/README.md) · [화면 설정 안내](explorer/PREFERENCES.md) · [v0.5.0 PR 안내](releases/v0.5.0.md)

## v0.4.0 Knowledge Intelligence

Explorer의 **지식 인텔리전스** 탭에서 서비스·개념·에이전트·영역·등록 관계·문서 원문을 통합 검색한다. 검색어를 정규화하고 한 레코드 내 모든 검색어가 일치하는 결과만 결정적으로 순위화한다. 원문 줄 번호·정확한 인용·문서 SHA-256, 레코드 ID 및 등록 관계의 방향·상태·참조를 제공한다. 결과 없음은 UNKNOWN이며 새로운 사실의 추론이나 법적 판단을 생성하지 않는다. 후보/제안 관계는 명시적 포함 선택이 없으면 결과에서 제외한다(공개 문서의 언급은 계속 검색 가능).

[Explorer](https://ecosystem.moip.ai.kr/) · [검색 평가 안내](evaluation/search-evaluation.md) · [v0.4.0 PR 안내](releases/v0.4.0.md)

## v0.3.1 Explorer Deployment

목표 주소: [ecosystem.moip.ai.kr](https://ecosystem.moip.ai.kr/). GitHub Pages의 Source는 **GitHub Actions**로 설정한다. `main`에서 모든 검증을 통과한 공개용 정적 빌드만 배포한다. PR 및 기타 브랜치는 검증만 수행하며, 이번 변경안 자체는 실제 배포 성공을 의미하지 않는다.

[배포 및 롤백 안내](releases/v0.3.1.md) · [공개 입력 해시 정책](explorer/publication.json)

## v0.3.0 Ecosystem Explorer

읽기 전용 지식 지도, 6개 영역 탐색, 한·영 검색, 관계 상태 필터, 무방향 최단 경로, 문서 아카이브 및 범위별 JSON 내보내기를 제공한다. 기존 원본 서비스 목록과 온톨로지를 수정하지 않고, 버전 고정 그래프에서 별도 검토용 사이트를 생성한다. 후보·제안 관계는 기본 표시에서 제외된다. 이는 보안 접근 제어가 아니다.

```sh
python scripts/build_explorer.py
python -m http.server 8080 --bind 127.0.0.1 --directory .build/explorer
```

브라우저에서 `http://localhost:8080/`을 열면 된다. Python 3.10+ 및 현대 브라우저를 사용한다. 브라우저가 SHA-256 검증을 수행하려면 localhost 또는 HTTPS가 필요하다. 소스 디렉터리나 전체 레포를 웹에 게시하지 않는다. 공개 배포는 v0.3.1의 관리자 승인 PR 및 Pages 설정을 통해 진행한다.

[Explorer 개발·검토 가이드](explorer/README.md) · [v0.3.0 PR 안내](releases/v0.3.0.md)

## v0.2.0 Structured Knowledge

- [온톨로지와 의미 관계](ontology/README.md): 안정적인 개념 ID, 한·영 이름, 정의, 범위, 관계 유형.
- [지식 그래프](graph/README.md): 서비스·에이전트·개념·영역을 연결하는 자동 생성 데이터와 검색/탐색 도구.
- [가상 Fact–Rule–Evidence 계약](standards/fact-rule-evidence.md): 원문 위치와 해시, 사실·규칙·근거·판단 후보 검증. 법률 판단 엔진이 아님.
- [v0.2.0 변경 및 검토 안내](releases/v0.2.0.md): PR 범위, 호환성, 테스트 및 미검증 사항.

## Baseline / 초기 기준

- EQAI portal source: [`e8cfa52`](https://github.com/teamprotofelix/eqai/commit/e8cfa52d1c2abeddd592f2ff8f0573716c59f74d) (2026-12-07 UTC).
- Inventory: 20 service cards, 6 research cards, 3 partner entries. One additional candidate (LOGOS-01) is tracked separately by `catalog_section: candidate`.
- Snapshot inspected 2026-12-09 (KST). Live access, API contracts, permissions, and service availability are not independently tested.
- This package contains public-source metadata and proposed standards, no actual case data or credentials. The repository is public as of 2026-12-09; each public Explorer release still requires maintainer review.

## Validate locally

Python 3.10+ and Node.js 22+:

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
node --check explorer/app.mjs
node --check explorer/model.mjs
node --check explorer/intelligence.mjs
node --test tests/*.test.mjs
python scripts/build_explorer.py
python scripts/build_explorer.py --public --output .build/public
node scripts/smoke_mcp.mjs .build/public
node scripts/evaluate_reasoning.mjs .build/public/snapshot.json
node scripts/evaluate_collaboration.mjs .build/public
python scripts/validate_exchange_schema.py .build/public
```

To refresh the generated catalog after a registry change, run `python scripts/render_catalog.py`. After a version or graph source change, run `python scripts/build_graph.py`. CI repeats these checks, builds review and public snapshots in separate temporary directories, and smoke-tests both without contacting service endpoints. Update the candidate publication policy using `python scripts/build_explorer.py --refresh-public-policy` only after reviewing changed public inputs; commit it in the same PR. CI never refreshes the policy itself. See [UPLOAD.md](UPLOAD.md) for upload details.

## Scope & rights

The ecosystem repository governs its own metadata, conventions and proposals. Individual services retain their own owners, code, permissions and licenses. This is not an official patent office, legal advice, or a grant of rights over partner work. No project-wide license is selected in this founding draft; see [RIGHTS.md](RIGHTS.md).
