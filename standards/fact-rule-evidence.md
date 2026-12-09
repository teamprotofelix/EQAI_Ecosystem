# Fact–Rule–Evidence contract 1.0 (synthetic only)

이 계약은 구조적 추적성의 시험 모델이다. 실제 특허 사건, 법령 적용이나 심사품질 진단 규칙을 포함하지 않는다. [기존 근거 규격](evidence-standard.md)의 부분집합이며, production API가 아니다. 예시: [demo-01.json](../evaluation/synthetic-cases/demo-01.json), [스키마](../schemas/synthetic-case.schema.json).

| 레코드 | 필수 내용 및 검사 |
| --- | --- |
| Document | synthetic ID, text, UTF-8 SHA-256 |
| Evidence | document_id, start/end, quote; 원문 슬라이스와 정확히 일치 |
| Fact | 관찰 문장, observed/unknown, 근거 ID; observed는 최소 1개 근거 필요 |
| Rule | synthetic ID, 버전, 설명, 필수 Fact ID |
| Finding | Rule ID/버전, 모든 필수 Fact, 연결된 Evidence의 합집합, supported/unknown, 이유, not_reviewed |

문자 범위는 0부터 시작하는 Unicode 코드 포인트의 반개방 구간 `[start,end)`이다. byte offset이나 JavaScript UTF-16 index가 아니다. 해시는 UTF-8 인코딩한 `text` 자체에 적용하며 정규화, 공백 삭제, 줄바꿈 치환을 하지 않는다. 해당 인용과 원문이 일치하더라도 사실의 의미가 옳다는 보증은 아니다.

`supported`는 모든 필수 Fact가 observed이고 근거가 존재하는 구조적 후보 상태다. `unknown`에는 구체적인 이유를 남긴다. 이 버전은 진리값 추론, 규칙 실행, 실제 승인 또는 결론 확정을 하지 않는다. `not_supported`/`not_applicable`, 실제 review 레코드, 전자서명, 접근 통제는 이후 별도 설계 대상이다. 모든 ID는 synthetic 접두사를 사용하고 실제 식별자는 넣지 않는다. 이 접두사만으로 데이터가 가상임을 기술적으로 보증할 수 없으므로 사람의 공개 검토가 필수다.

변경 후 `python scripts/validate.py`로 해시·범위·ID·참조·버전·후보 상태를 검사한다. 실제 업무 시스템 연동 전에는 데이터 책임자 승인, 도메인 검증, 권한·보안·회귀 테스트가 필요하다.
