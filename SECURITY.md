# Security / 보안 정책

Never include API keys, tokens, private case files, unpublished patent material, personal data or internal access instructions in this repository, its history, issues, pull requests, CI logs or release artifacts.

보안 문제를 발견하면 공개 이슈에 취약점 세부사항이나 민감 자료를 첨부하지 말고 관리자가 승인한 비공개 연락 경로로 보고한다. 구체적 신고 채널은 아직 확정되지 않았다. 유출이 의심되면 접근을 제한하고 관련 자격증명을 폐기·교체하며, 관리자가 승인한 이력 정리와 사고 대응 절차를 따른다. 삭제 커밋만으로 과거 Git 이력에서 자료가 사라지지 않는다.

초기 저장소에는 실행 서비스, 자격증명, 실사용 API 호출이 없다. CI는 읽기 권한 및 로컬 메타데이터 검증을 사용한다. 외부 연동은 별도 위협 모델 및 권한 검토를 요구한다.

[정보 분류](governance/data-classification.md) · [인간 검토](governance/human-oversight.md)
