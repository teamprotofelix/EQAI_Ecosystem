# Ecosystem Architecture / 생태계 아키텍처

## 현재 기준선과 목표

현재: EQAI 포털은 HTML/CSS/JS 기반 카드와 연구·파트너 링크, 일부 자체 페이지 및 PWA를 제공한다. 외부 서비스는 별도로 운영되며 링크만으로 API 연동을 의미하지 않는다. 신규 생태계 저장소는 메타데이터·지식·설계 중심이다.

목표: 중앙 정보 규격을 채택하고, 독립 서비스의 승인된 인터페이스를 통해 단계적으로 상호운용한다. 아래 다이어그램은 목표 구성이다. 실제 운영 데이터 경로나 권한을 표현하지 않는다.

```mermaid
flowchart TD
  E[EQAI Ecosystem knowledge repository] --> R[Versioned service and relation registry]
  E --> S[Standards and governance]
  R --> P[EQAI Portal approved snapshot]
  R --> X[Future ecosystem explorer]
  R --> M[Future read-only metadata MCP]
  S --> W[Independent work services]
  S --> K[Knowledge and intelligence]
  S --> L[Research and learning]
  S --> N[Partner network]
  W --> H[Human review]
  H --> F[Approved sanitized feedback]
  F --> K
```

## 경계 및 기준 원본

| 구성 | 기준 원본 | 책임 |
| --- | --- | --- |
| 운영 포털 | eqai main | 카드·검색·다국어·PWA 및 배포 |
| 포털 검토 | EQAI_PR main | 승인 전 사용자 검토 |
| 생태계 지식 | EQAI_Ecosystem 승인 버전 | 공통 메타데이터·설계·로드맵 |
| 개별 기능 | 개별 서비스 소유 저장소 | 기능·보안·권한·릴리스 |
| 전문 진단 규칙 | 승인된 전문가 관리 원본 | 규칙 유효성 및 버전 |

포털은 중앙 레포의 실시간 원격 JSON에 직접 의존하지 않고, 향후 승인된 커밋/릴리스의 공개 가능 데이터를 복사·검증 후 배포한다. 동기화 실패 시 마지막 승인 스냅샷을 유지한다. 중앙 레포가 private인 상태에서는 브라우저 직접 호출이나 토큰 노출을 금지한다.

## 인터페이스의 발전

1. 읽기 전용 JSON/Markdown metadata, stable IDs, versioned schema.
2. 공개 가능 정보의 탐색 및 지식 그래프. 존재 여부와 가용성을 구분.
3. 읽기 전용 MCP 후보: list_services, get_service, find_capability, get_relationships, get_standard. 서비스 실행은 범위 밖.
4. 제한적 계약 기반 서비스 연계: 인증, 목적, 최소 데이터, timeout, 재시도, idempotency, 감사, 인간 승인, 롤백 검증.

전 단계에서 실제 연계는 소유자 승인 및 테스트 후에만 구현 상태로 승격한다. 자세한 흐름: [Ambient AI](ambient-ai.md), [추론 모델](neuro-symbolic-ai.md).

## v0.2 — 지식 그래프 계층

서비스·개념·에이전트·영역의 메타데이터를 [그래프](../graph/README.md)로 생성한다. 이는 중앙 관리 문서의 파생 산출물이며 업무 데이터 버스가 아니다. 설계 관계와 출처 기술 관계를 분리하며 탐색 경로는 실행 가능한 워크플로가 아니다. v0.3 탐색 UI는 승인된 스냅샷을 읽는 방식으로 시작한다.
