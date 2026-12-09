# Knowledge Intelligence evaluation / 검색 회귀 평가 1.0

이 평가는 공개 스냅샷의 고정 데이터에 대해 설계자가 작성한 합성 검색 질의 24개를 사용한다. 실제 심사 사건, 개인정보, 실제 검색 로그는 사용하지 않는다. 일반적인 검색 정확도, 법률 추론 성능, 사용자 만족도 또는 서비스 가동률을 측정하지 않는다. 평가 질의는 배포 사이트의 파일 목록에 포함하지 않는다.

## Ranking contract

`explorer/intelligence.mjs`는 UI와 평가에서 공유하는 결정적 검색 엔진이다. NFKC, 소문자, Unicode 문자/숫자 토큰으로 입력을 정규화한다. 모든 고유 토큰이 한 레코드의 허용된 필드 또는 문서 한 줄에서 부분문자열로 일치해야 한다. 이름·별칭은 설명·관계보다 높은 가중치를 갖고 정확한 정규화 구문에 보너스를 준다. 동점은 안정적인 ID 순서로 결정한다. 문서마다 가장 높은 일치 점수의 한 줄만 제공하며 동일 점수는 먼저 나온 줄을 선택한다. 점수는 일치도의 내부 순위값일 뿐 확률이나 신뢰도가 아니다.

`matched`는 검색 결과 존재, `unknown`은 현재 범위에서 일치 없음, `invalid`는 형식/길이/옵션 오류를 의미한다. 160 코드 포인트, 16 고유 토큰, 결과 20개 제한. 후보·제안 관계는 기본 제외한다. 공개 문서에서 후보를 언급한 줄은 별도로 숨기지 않는다. 관계는 직접 저장된 방향·predicate·verification·reference를 반환한다. 문서 인용의 줄 번호는 CRLF/LF/CR을 구분자로 해석한 1-based 줄 번호이며 해시가 가리키는 원문에서 정확히 대조할 수 있다. 인용을 재작성하거나 결합하지 않는다.

## Run

```sh
python scripts/build_explorer.py
node --test tests/*.test.mjs
node scripts/evaluate_search.mjs .build/explorer/snapshot.json
python scripts/build_explorer.py --public --output .build/public
node scripts/evaluate_search.mjs .build/public/snapshot.json
```

[`search-queries.json`](search-queries.json)은 20개 긍정 질의(기대 결과 ID와 최대 순위) 및 4개 부정 질의(기대 UNKNOWN)를 포함한다. 각 사례의 합격 기준과 결과에 포함된 모든 문서 인용·관계·후보 범위를 대조한다. 한 사례라도 실패하면 평가 프로세스가 실패한다. CI는 공개용과 검토용 스냅샷 모두 평가한다.

| 지표 | 정의 |
| --- | --- |
| Case pass | 각 기대 결과의 최대 순위 또는 UNKNOWN 일치 |
| Hit@5 | 긍정 질의 중 지정한 기대 결과가 상위 5개에 포함된 비율 |
| MRR@20 | 긍정 질의의 지정 기대 결과 역순위 평균(없으면 0) |
| Correct abstentions | 부정 질의에서 UNKNOWN인 개수 |
| Citation fidelity | 반환된 원문·줄 번호·해시·직접 관계·후보 범위의 원본 대조 |

## Limitations and extension

어절의 의미나 문법, 동의어의 자동 추론, 질문 의도, 다중 문서 종합을 지원하지 않는다. 예컨대 검색어가 서로 다른 줄에 흩어져 있으면 결과가 없을 수 있고 짧은 부분문자열은 부수적 일치를 만들 수 있다. 등록 관계나 문서의 정확한 인용이 사실의 진실성까지 보증하지 않는다. 문서 본문의 선택적 검색은 기존 9개 공개 문서로 제한된다. 더 넓은 평가를 위해 독립적으로 선정한 질의, 관련성 등급, 미등록 표현, 실제 사용자 피드백을 별도 승인 하에 수집·검증한다. 기준선을 변경할 때는 회귀 원인과 새로운 평가 근거를 PR에 기록한다.
