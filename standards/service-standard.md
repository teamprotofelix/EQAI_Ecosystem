# Service metadata & interoperability standard

서비스 기본 메타데이터는 [service schema](../schemas/services.schema.json) 및 [registry guide](../registry/README.md)를 따른다. 포털 소스의 상태와 실제 가용성을 구분한다. 공통 ID를 유지하고 삭제·이름 변경 시 이전 참조의 마이그레이션을 제공한다.

향후 API 계약은 버전, 입력·출력 스키마, 권한 스코프, 데이터 등급, 오류 코드, timeout, retry 정책, idempotency, 감사 범위, 호환성 및 폐기 정책을 포함한다. 공개 레지스트리와 API 실행 권한은 별개다. 기계 판독 스키마가 있는 것만으로 서비스 호출이 허가되지 않는다.
