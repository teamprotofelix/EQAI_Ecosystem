# EQAI Ecosystem

**Knowledge · Intelligence · Evidence · Human Judgment**

> From AI tools to AI services. From AI services to an AI ecosystem. From an AI ecosystem to ambient intelligence.

**v0.2.0 — Structured Knowledge | 2026-12-09 | Proposed release, review pending**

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
| [UPLOAD.md](UPLOAD.md) | 초기 파일 업로드 및 로컬 검증 |

## v0.2.0 Structured Knowledge

- [온톨로지와 의미 관계](ontology/README.md): 안정적인 개념 ID, 한·영 이름, 정의, 범위, 관계 유형.
- [지식 그래프](graph/README.md): 서비스·에이전트·개념·영역을 연결하는 자동 생성 데이터와 검색/탐색 도구.
- [가상 Fact–Rule–Evidence 계약](standards/fact-rule-evidence.md): 원문 위치와 해시, 사실·규칙·근거·판단 후보 검증. 법률 판단 엔진이 아님.
- [v0.2.0 변경 및 검토 안내](releases/v0.2.0.md): PR 범위, 호환성, 테스트 및 미검증 사항.

## Baseline / 초기 기준

- EQAI portal source: [`e8cfa52`](https://github.com/teamprotofelix/eqai/commit/e8cfa52d1c2abeddd592f2ff8f0573716c59f74d) (2026-12-07 UTC).
- Inventory: 20 service cards, 6 research cards, 3 partner entries. One additional candidate (LOGOS-01) is tracked separately by `catalog_section: candidate`.
- Snapshot inspected 2026-12-09 (KST). Live access, API contracts, permissions, and service availability are not independently tested.
- This package contains public-source metadata and proposed standards, no actual case data or credentials. The destination repository was private at preparation time; publication requires maintainer review.

## Validate locally

Python 3.10+:

```sh
python -m pip install -r requirements-dev.txt
python scripts/validate.py
python scripts/render_catalog.py --check
python scripts/build_graph.py --check
python -m unittest discover -s tests -v
```

To refresh the generated catalog after a registry change, run `python scripts/render_catalog.py`. CI repeats these checks without contacting service endpoints. See [UPLOAD.md](UPLOAD.md) for upload details.

## Scope & rights

The ecosystem repository governs its own metadata, conventions and proposals. Individual services retain their own owners, code, permissions and licenses. This is not an official patent office, legal advice, or a grant of rights over partner work. No project-wide license is selected in this founding draft; see [RIGHTS.md](RIGHTS.md).
