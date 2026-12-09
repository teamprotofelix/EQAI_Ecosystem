# Design Principles / 설계 원칙

| 원칙 | 구체적 구현 방향 | 금지 또는 주의 |
| --- | --- | --- |
| Evidence first | 원문 위치, 출처, 규칙 버전과 결과의 연결 | 근거 없는 확정 |
| Fact–Rule–Evidence | 관찰 사실과 판단 규칙, 인용 근거 분리 | 모델의 추측을 사실로 기록 |
| Neuro-symbolic | 명시적 규칙과 문맥 추론의 상호 검증 | 모델 출력을 규칙 원본으로 자동 승격 |
| Ambient AI | 승인된 업무 이벤트에서 선행 지원 | 무지시형을 무감독형으로 해석 |
| Agentic orchestration | 역할·도구·권한·실패 조건 명시 | 암묵적 권한 확대 |
| Human-in-the-loop | 검수·수정·보류·확정 이력 관리 | AI 단독 최종 처분 |
| Responsible uncertainty | 누락·상충·검증 실패를 구별 | UNKNOWN을 PASS로 치환 |
| Federated architecture | 개별 서비스 독립 배포, 계약 기반 연계 | 중앙 장애의 전 서비스 전파 |
| Privacy by design | 공개 가능한 합성 사례, 최소화 | 비공개 업무자료의 Git 업로드 |
| Measurable improvement | 기준선, 독립 검증, 회귀 평가 | 미측정 정확도·시간 절감 홍보 |
| Accessibility | 다국어, 반응형, 키보드 및 모션 감소 | 3D 필수 사용 강제 |

우선순위: 법령 및 승인된 업무·보안 규정 > 인간 안전 및 권한 > 근거 신뢰성 > 기능 편의 > 시각적 효과. 구현 상세와 검증 규격은 후속 PR에서 결정한다.
