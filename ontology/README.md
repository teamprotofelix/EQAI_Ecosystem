# EQAI Ontology 1.1

온톨로지는 EQAI의 통제 어휘와 관계를 표현하는 **제안된 개념 모델**이다. 법률 온톨로지 또는 공식 진단규정이 아니다. 기존 11개 ID를 그대로 유지하며 15개 개념을 추가했다. 한·영 이름, 별칭, 유형, 정의, 적용 범위, 로컬 참조 문서를 기록한다.

## 관계와 방향

| Predicate | Source → Target | 의미 |
| --- | --- | --- |
| is_a | concept → concept | 좁은 개념에서 상위 개념으로 (순환 금지) |
| combines | concept → concept | 방법의 구성 요소 |
| may_use | concept → concept | 선택적인 활용 가능성 |
| requires | concept → concept | 제안된 요구사항 (실제 실행 강제 아님) |
| references | concept → concept | 참조 관계 |
| supports | concept → concept | 지원 관계 |
| illustrates | service → concept | 포털 설명 또는 연구 후보의 개념 연결 |

`source_described`는 고정된 공개 포털의 표현을 참조할 때만 사용한다. `proposed`는 설계적 해석 또는 후보이며 실행된 연동이 아니다. `is_a`의 순환은 금지하고 그 외 관계는 피드백 등 순환을 허용한다. 모든 개념에 참조 문서가 있어야 한다.

## 변경·마이그레이션

`concepts.json`은 스키마 1.0 → 1.1로 확장했다. 기존 `id`, `label`, `definition_ko`는 유지되지만 추가 필드가 필수이므로 엄격한 1.0 소비자는 업데이트해야 한다. `registry/services.json` 등 기존 레지스트리의 1.0 스키마는 변경하지 않았다. 개념 ID 삭제·변경 시 관계의 마이그레이션을 먼저 승인한다. 새 관계를 추가한 후 `python scripts/build_graph.py`를 실행한다.

참조: [지식 그래프](../graph/README.md), [근거 계약](../standards/fact-rule-evidence.md), [데이터 분류](../governance/data-classification.md).
