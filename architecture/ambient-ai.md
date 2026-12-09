# Ambient AI & Agentic AI

Ambient AI는 사용자가 매번 프롬프트를 입력하지 않아도 기존 업무 흐름에서 적절한 지원이 제공되는 방식이다. Agentic AI는 검색, 자료 검증, 추론, 결과 작성 같은 실행 단계를 조율하는 기술이다. Zero-prompt는 zero-oversight가 아니다.

포털의 공개 소개에서는 진단대상 배정, 선행진단, 결과 탑재, 진단관 검수를 설명한다. 아래는 이를 발전시키기 위한 목표 계약 흐름이며 현재 내부 구현을 검증한 것이 아니다.

```mermaid
flowchart TD
  A[Approved case assignment event] --> B[Authorization and deduplication]
  B --> C[Retrieve permitted evidence and pinned rules]
  C --> D{Evidence sufficient?}
  D -->|No| U[UNKNOWN / defer]
  D -->|Yes| E[Rule and LLM assisted draft]
  E --> V[Evidence and version verification]
  V --> H[Human review]
  U --> H
  H --> I[Confirm / revise / defer]
  I --> F[Approved result and audit trail]
```

필수 설계 조건: 사건 식별과 중복 방지, 업무 권한 확인, 원문 및 규칙 버전 고정, 재시도 및 실패 격리, 승인된 결과만 탑재, 원문 확인 가능, 수정·보류·확정 이력. 사람의 확인 전 실제 판단으로 표시하지 않는다. 사건 자료는 이 중앙 레포에 보내지 않는다.
