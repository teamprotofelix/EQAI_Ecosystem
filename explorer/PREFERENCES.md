# Explorer display preferences (v0.5)

상단 오른쪽에 두 개의 세그먼트 버튼을 제공한다.

| Setting | Default | Behavior |
| --- | --- | --- |
| Light / Dark / System | System | Light/Dark는 명시적 선택, System은 `prefers-color-scheme` 변경에 즉시 반응 |
| KO / EN / 日本語 | KO | UI 언어 및 `html.lang`, 현재 등록 노드 명칭과 주요 화면 상태/버튼 표시 전환 |

`eqai.theme`과 `eqai.language`만 localStorage에 저장한다. 브라우저 저장소를 쓸 수 없거나 잘못된 값이면 안전한 기본값으로 작동한다. 새로고침 없이 전환하며 검색어·선택 노드·필터·경로는 유지한다. 각 선택은 실제 버튼 및 `aria-pressed` 상태로 표현되고 모바일에서 헤더가 줄바꿈된다.

현지화는 표시 전용이다. `preferences.mjs`는 현재 UI의 한국어 원본 텍스트를 기록하고 UI 사전 및 현재 그래프 노드의 표시 이름을 사용한다. 원문 Markdown, 정확한 인용, 등록 설명, 검색어, ID와 해시는 변경하지 않는다. 일본어로 번역된 표시 이름은 검색 색인에 추가되지 않으며 검색은 원본 한글·영문·별칭을 사용한다. 새 노드·UI 문구가 추가되면 사전을 함께 갱신해야 하며, 미등록 표현은 원본으로 표시된다. 외부 번역이나 LLM을 사용하지 않는다.

기존 다크 CSS를 보존하고 `preferences.css`에서 라이트 색상, 카드, 입력, 지도, 배지, 코드 블록 등을 재정의한다. 기본 정적 자산에 두 파일을 허용하고 공개 해시 목록에 포함한다. 별도의 API, 쿠키, CDN, 외부 전송이 없다.

CI에서 기존 검증 외 `python scripts/smoke_preferences.py --site .build/public`을 실행한다. OS 모드 변경, 3개 언어, 동적 노드 이름, 원문 보존, 새로고침 저장, 모바일 너비와 외부 요청 부재를 확인한다. 실제 모바일, 스크린리더 및 모든 색 대비에 대한 독립 감사는 별도 검증한다.
