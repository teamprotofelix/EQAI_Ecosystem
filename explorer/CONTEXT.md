# Context Explorer / 업무 맥락 탐색 (v0.8)

Explorer 상단의 업무 맥락 / Context Explorer / 業務コンテキスト 링크에서 독립적인 읽기 전용 화면을 연다. 업무 이벤트 6개 중 하나와 선택적인 관심 서비스·개념을 지정하고 관련 지식 추천 버튼을 누른다. 결과에는 서비스, 관련 개념, 에이전트의 개념적 역할, 적용 가능한 제한 추론 규칙 후보가 표시된다. 점수와 정책 신호, 등록 관계 원문, 규칙 적용 미리보기를 펼쳐 확인할 수 있다. 관심 항목이 바뀌면 이전 결과와 다운로드 버튼을 초기화한다. 추천 보고서를 내려받거나 지식 추론 화면에서 별도로 질의를 검토할 수 있다. 자동 실행하지 않는다.

Light/Dark/System과 한국어/English/日本語는 기존 설정을 공유한다. UI 문구와 표시 명칭만 현지화하며 원본 전제·ID·정책 신호·다운로드 내용은 변경하지 않는다. 기존 사전에 없는 명칭은 원문으로 남을 수 있다. 개인 정보나 실제 심사 사건은 입력할 수 없다. 업무 이벤트를 외부에서 감시하거나 추적하지 않는다. 브라우저에서 맥락 정보는 메모리만 사용한다.

[맥락 계약과 점수 규칙](../standards/work-context.md) · [Context JSON Schema](../standards/work-context.schema.json) · [합성 평가 질의](../evaluation/context-queries.json) · [MCP](../mcp/README.md)

## Verify

```sh
python scripts/build_explorer.py
python scripts/validate_context_schema.py
node --test tests/context.test.mjs
node scripts/evaluate_context.mjs .build/explorer
python scripts/smoke_context.py --site .build/explorer
```

Playwright 1.57.0과 Chromium이 필요하다. CI는 실제 원본 전체로 생성한 검토용과 공개용 사이트에서 같은 검사를 실행한다. 점수는 큐레이션된 정책의 결과이며 실제 업무 성능·법적 판단 정확도를 평가하지 않는다.
