# Registry / 레지스트리

`services.json`은 이 생태계 문서의 초기 인벤토리다. 현재 운영 포털의 원본은 `eqai`이며, 향후 승인된 레지스트리 버전을 소비하도록 전환하기 전까지 카드 표시의 기준은 포털 소스다. 데이터는 [고정된 index.html](https://github.com/teamprotofelix/eqai/blob/e8cfa52d1c2abeddd592f2ff8f0573716c59f74d/index.html) 및 [README](https://github.com/teamprotofelix/eqai/blob/e8cfa52d1c2abeddd592f2ff8f0573716c59f74d/README.md)를 참고했다. 포털에 없는 LOGOS-01은 별도 후보이며 목록 수에는 포함하지 않는다.

- `id`: 포털 ID를 가능한 한 그대로 유지. 파트너 및 후보 ID는 신규 제안.
- `catalog_section`: service / research / partner / candidate. 조직이나 서비스의 법적 소속을 증명하지 않는다.
- `domains`: 생태계 내 역할 분류(설계 제안, 복수 허용).
- `status`와 `display_label`: 포털 배지·연구 분류를 반영. Ambient AI의 배지는 new이지만 실제 표시 문구는 운영 소개다. `live`는 실시간 헬스체크 결과가 아니다.
- `access`, `runtime_health`, `implementation_version`: 검증 전에는 unknown, not_checked, null. URL이 있다는 이유로 누구나 접속 가능하다고 간주하지 않는다.
- `repository`: 공개 포털에 명시된 링크 또는 공개 후보 레포. 미확인은 null. private 레포 링크는 포함하지 않는다.
- `provenance`: 원문 및 기준 커밋. 날짜는 조회일(KST), 서비스 자체의 최신 갱신일과 다르다.

`relationships.json`은 문서에 소개된 관계(source_described) 또는 설계 제안(proposed)만 기록한다. 실제 API 동작·연계 검증을 뜻하지 않는다. `agents.json`은 역할 모델이며 실행 가능한 도구 등록부가 아니다.

갱신할 때 원문·커밋을 확인하고, 신규/변경 정보는 담당자 확인을 거쳐 PR로 관리한다. 스키마를 변경할 경우 호환성과 마이그레이션을 문서화하고 생성 카탈로그를 재생성한다. [검증 방법](../UPLOAD.md).

## v0.2 knowledge graph

서비스 ID, 기존 레지스트리 스키마 1.0, 서비스 URL·상태와 기존 관계 10개를 그대로 유지한다. 새 의미 관계는 [ontology/semantic-links.json](../ontology/semantic-links.json)에 기록하고 [graph/graph.json](../graph/graph.json)을 생성한다. 포털 소스 기준선이 동일하여 LOGOS-01은 후보 상태를 유지한다. 서비스와 개념 간 로컬 ID가 같은 경우에도 네임스페이스로 분리한다.
