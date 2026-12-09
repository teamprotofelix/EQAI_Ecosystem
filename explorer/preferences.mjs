// Presentation-only localization. Evidence, source text, IDs and query values are never rewritten.
export const THEMES=['light','dark','system'];
export const LANGUAGES=['ko','en','ja'];
export const normalizeTheme=v=>THEMES.includes(v)?v:'system';
export const normalizeLanguage=v=>LANGUAGES.includes(v)?v:'ko';
export const resolveTheme=(v,dark)=>normalizeTheme(v)==='system'?(dark?'dark':'light'):v;
const rows=`본문으로 이동|Skip to content|本文へ移動
EQAI Ecosystem Explorer 홈|EQAI Ecosystem Explorer home|EQAI Ecosystem Explorer ホーム
화면 설정|Display preferences|表示設定
테마|Theme|テーマ
언어|Language|言語
라이트 모드|Light mode|ライトモード
다크 모드|Dark mode|ダークモード
시스템 모드|System mode|システム設定
서비스 허브 ↗|Service hub ↗|サービスハブ ↗
스냅샷 확인 중|Checking snapshot|スナップショット確認中
지식과 지능이|Where knowledge|知識と知能が
연결되는 세계.|meets intelligence.|つながる世界。
EQAI의 서비스, 에이전트, 개념과 연구의 관계를 탐색합니다. 운영 서비스의 실행 공간이 아닌, 생태계의 지식 지도입니다.|Explore relationships among EQAI services, agents, concepts and research. A knowledge atlas, not a service execution environment.|EQAIのサービス、エージェント、概念、研究の関係を探索します。サービス実行環境ではなく、知識の地図です。
스냅샷 로딩 중…|Loading snapshot…|スナップショット読込中…
데이터를 확인하는 중입니다.|Checking data.|データ確認中です。
Explorer를 사용하려면 JavaScript를 활성화해야 합니다.|Enable JavaScript to use Explorer.|Explorerを利用するにはJavaScriptを有効にしてください。
원문과 등록 설명은 원래 언어로 유지됩니다. 검색은 등록된 한글·영문·별칭을 사용하세요.|Source text and registered descriptions stay in their original language. Search using registered Korean, English or aliases.|原文と登録された説明は元の言語のままです。検索には登録済みの韓国語・英語・別名を使用してください。
탐색 모드|Explorer views|探索モード
지식 지도|Knowledge map|知識マップ
지식 인텔리전스|Knowledge Intelligence|知識インテリジェンス
문서 아카이브|Document archive|文書アーカイブ
스냅샷 정보|Snapshot information|スナップショット情報
생태계 영역|Ecosystem domains|エコシステム領域
영역을 선택해 관계를 탐색하세요|Select a domain to explore relationships|領域を選択して関係を探索
노드 탐색|Node directory|ノード検索
통합 검색|Unified search|統合検索
예: 큐리, Evidence, Marie|e.g. Quri, Evidence, Marie|例：Quri、Evidence、Marie
유형|Type|種類
전체|All|すべて
서비스|Service|サービス
개념|Concept|概念
에이전트|Agent|エージェント
영역|Domain|領域
영역 분류|Domain filter|領域分類
표시 관계|Visible relationships|表示する関係
전체 관계|All relationships|すべての関係
설계 분류|Design classification|設計分類
출처 기술|Source-described|出典記載
연계 제안|Proposed|連携提案
제안 관계·후보 서비스 포함|Include proposed links and candidate services|提案関係・候補サービスを含む
기본값은 제안 관계와 후보 서비스를 제외합니다.|Proposals and candidates are excluded by default.|提案関係と候補サービスは既定で除外されます。
초기화|Reset|リセット
검색 결과|Search results|検索結果
선택 노드의 관계도|Selected node relationships|選択ノードの関係図
관계 지도|Relationship map|関係マップ
선택 노드와 직접 연결된 관계를 표시합니다.|Shows directly registered relationships.|直接登録された関係を表示します。
선택 노드 주변의 관계도|Selected node neighborhood|選択ノード周辺の関係図
선택 노드와 직접 연결된 관계도. 상세 관계 목록에서도 탐색할 수 있습니다.|Direct relationships of the selected node. The detail list is also navigable.|選択ノードの直接関係。詳細リストからも探索できます。
관계 경로 찾기|Find a relationship path|関係経路を検索
현재 선택에서 목표까지의 무방향 최단 경로입니다. 실행 흐름이 아닙니다.|Undirected shortest path from selection to target, not an execution flow.|選択ノードから目標までの無向最短経路です。実行フローではありません。
목표 노드|Target node|目標ノード
목표를 선택하세요|Select a target|目標を選択
찾기|Find|検索
노드 상세|Node details|ノード詳細
직접 연결|Direct links|直接関係
근거 기반 지식 검색|Evidence-based knowledge search|根拠に基づく知識検索
서비스, 개념, 문서 원문 및 등록된 관계에서 검색합니다. LLM 답변이나 법적 판단을 생성하지 않습니다. 모든 검색어가 한 레코드 또는 문서 한 줄에서 일치해야 합니다. 후보 제외는 노드·관계에 적용되며 공개 문서의 후보 언급은 검색될 수 있습니다.|Search services, concepts, document lines and registered links. No generated LLM answers or legal judgments. All terms must match one record or line. Candidate mentions in public documents remain searchable.|サービス、概念、文書原文、登録関係を検索します。LLM回答や法的判断は生成しません。すべての語が一つのレコードまたは一行で一致する必要があります。公開文書の候補への言及は検索されます。
검색어 (한글·영문·별칭)|Query (Korean, English, aliases)|検索語（韓国語・英語・別名）
예: PEQ Rule Engine, 근거, 인간 검토|e.g. PEQ Rule Engine, Evidence, HITL|例：PEQ Rule Engine、Evidence、HITL
근거 검색|Search evidence|根拠検索
검색 범위|Search scope|検索範囲
관계|Relationship|関係
문서 원문|Document text|文書原文
연계 제안·후보 포함|Include proposals and candidates|連携提案・候補を含む
검색 예시|Example queries|検索例
검색 근거|Evidence results|検索根拠
검색어를 입력하세요.|Enter a query.|検索語を入力してください。
근거 상세|Evidence details|根拠詳細
선택 근거|Selected evidence|選択した根拠
검색 결과를 선택하면 일치한 원문과 출처를 확인할 수 있습니다.|Select a result to inspect its source and exact match.|結果を選択すると一致した原文と出典を確認できます。
생태계 문서|Ecosystem documents|エコシステム文書
문서 내용 검색|Search document content|文書内容検索
제목·본문 검색|Search title or body|タイトル・本文検索
선택 문서|Selected document|選択文書
검증과 출처|Verification and provenance|検証と出典
현재 관계 범위 JSON 내보내기|Export current graph scope as JSON|現在の関係範囲をJSON出力
현재 관계 표시 범위만 내보냅니다. 문서·서비스 URL·권한 정보는 포함하지 않습니다. 검색어·유형·영역은 목록 필터일 뿐 내보내기 범위를 제한하지 않습니다.|Exports the visible relationship scope, excluding documents, service URLs and permissions. List filters do not limit export scope.|現在の関係表示範囲のみ出力します。文書・サービスURL・権限情報は含みません。リストのフィルターは出力範囲を制限しません。
읽기 전용|Read-only|読み取り専用
실제 가용성 미검증|Live availability unverified|実際の可用性は未検証
공개용|Public|公開用
검토용|Review|レビュー用
공개용 데이터|Public data|公開データ
공개 배포 승인 필요|Publication approval required|公開承認が必要
공개 지식 스냅샷|Public knowledge snapshot|公開知識スナップショット
검토용 스냅샷|Review snapshot|レビュースナップショット
스냅샷 SHA-256 일치|Snapshot SHA-256 matches|スナップショットSHA-256一致
포털 기준|Portal baseline|ポータル基準
서비스·파트너|Services & partners|サービス・パートナー
서비스·파트너·후보|Services, partners & candidates|サービス・パートナー・候補
지식 개념|Knowledge concepts|知識概念
AI 에이전트|AI agents|AIエージェント
검색 조건에 맞는 노드가 없습니다.|No nodes match the filters.|条件に一致するノードがありません。
연계 후보|Candidate|連携候補
선택 가능한 노드가 없습니다.|No selectable nodes.|選択できるノードがありません。
현재 표시 범위에 직접 연결된 관계가 없습니다. 제안 관계 포함 또는 필터 변경을 시도할 수 있습니다.|No direct links in this scope. Try including proposals or changing filters.|現在の範囲に直接関係がありません。提案の追加やフィルター変更をお試しください。
포털 표시|Portal label|ポータル表示
분류|Category|分類
접근 권한|Access|アクセス権限
미확인|Unknown|未確認
실시간 가용성|Live availability|リアルタイム可用性
미검증|Unverified|未検証
구현 버전|Implementation version|実装バージョン
등록된 서비스 주소 ↗|Registered service URL ↗|登録サービスURL ↗
포털 표시 상태는 현재 가용성이나 이용 권한을 보증하지 않습니다.|Portal labels do not guarantee availability or access.|ポータル表示は可用性や利用権限を保証しません。
별칭|Aliases|別名
관련 문서 읽기 →|Read related document →|関連文書を読む →
역할 출처|Role provenance|役割の出典
실행 권한|Execution permission|実行権限
없음|None|なし
개념적 역할만 설명합니다. 이 사이트에서는 에이전트를 실행할 수 없습니다.|Conceptual role only. Agents cannot be executed here.|概念的役割のみ。このサイトからエージェントは実行できません。
생태계의 역할별 분류입니다. 하나의 서비스가 여러 영역에 속할 수 있습니다.|Role-based ecosystem classification. A service can belong to multiple domains.|役割による分類です。サービスは複数の領域に属せます。
표시할 관계 없음|No visible links|表示する関係なし
고정된 출처 ↗|Pinned source ↗|固定された出典 ↗
현재 관계 범위에서 연결 경로가 없습니다.|No path in the current scope.|現在の範囲に経路がありません。
경로는 관계 탐색 결과이며 실제 연동·권한·실행 순서를 뜻하지 않습니다.|Paths do not establish integration, permission or execution order.|経路は探索結果であり、連携・権限・実行順序を示しません。
검색된 문서 없음|No matching documents|一致する文書なし
문서 검색어를 변경하세요.|Change the document query.|文書検索語を変更してください。
이 Explorer는 공개용 읽기 전용 지식 스냅샷입니다. 현재 서비스 상태 및 API 연결을 의미하지 않습니다.|This is a public read-only snapshot, not a live service or API integration.|公開の読み取り専用スナップショットです。実際のサービス状態やAPI連携を示しません。
이 Explorer는 승인 전 검토용 정적 스냅샷입니다. 공개 배포 승인, 현재 서비스 상태 및 API 연결을 의미하지 않습니다.|This is a review snapshot, not publication approval or live service integration.|承認前のレビュースナップショットです。公開承認・サービス状態・API連携を示しません。
공개 모드|Publication mode|公開モード
생태계 버전|Ecosystem version|エコシステム版
데이터 기준일|Snapshot date|データ基準日
포털 기준 커밋|Portal commit|ポータル基準コミット
원본 그래프 SHA-256|Source graph SHA-256|元グラフSHA-256
스냅샷 SHA-256|Snapshot SHA-256|スナップショットSHA-256
브라우저 검증|Browser check|ブラウザー検証
해시·버전 일치|Hash and version match|ハッシュ・版一致
전체 그래프|Full graph|全グラフ
현재 표시 범위|Visible scope|現在の表示範囲
제안 포함|Include proposals|提案を含む
포함|Included|含む
제외|Excluded|除外
관계 필터|Relationship filter|関係フィルター
문서|Documents|文書
후보 제외는 탐색 편의 필터이지 보안 접근 제어가 아닙니다. 전체 스냅샷 파일에는 후보·제안 메타데이터도 포함됩니다.|Candidate filtering is not access control. The full snapshot contains candidate and proposed metadata.|候補除外はアクセス制御ではありません。全スナップショットには候補・提案メタデータが含まれます。
검색 조건이 변경되었습니다. 근거 검색을 실행하세요.|Search conditions changed. Run a new search.|検索条件が変わりました。根拠検索を実行してください。
검색 결과를 선택하세요.|Select a search result.|検索結果を選択してください。
UNKNOWN · 일치하는 근거 없음|UNKNOWN · No matching evidence|UNKNOWN · 一致する根拠なし
검색어 형식 확인|Check query format|検索語の形式を確認
현재 스냅샷과 선택 범위에서 일치하는 근거를 찾지 못했습니다. 존재하지 않는다는 결론은 아닙니다.|No matching evidence in this snapshot and scope. This is not proof of absence.|現在のスナップショットと範囲に一致する根拠がありません。存在しないという結論ではありません。
1~160자, 최대 16개의 서로 다른 검색어를 입력하세요.|Enter 1–160 characters and at most 16 distinct terms.|1～160文字、最大16種類の検索語を入力してください。
표시할 근거가 없습니다.|No evidence to display.|表示する根拠がありません。
등록 관계|Registered link|登録関係
스냅샷 버전|Snapshot version|スナップショット版
출처 경로|Source path|出典パス
레코드 ID|Record ID|レコードID
원문 줄 번호|Source line|原文行番号
문서 SHA-256|Document SHA-256|文書SHA-256
그래프 SHA-256|Graph SHA-256|グラフSHA-256
일치 원문|Matched source text|一致した原文
문서 아카이브에서 읽기 →|Read in document archive →|文書アーカイブで読む →
일치한 등록 정보|Matched registered fields|一致した登録情報
한글 이름|Korean name|韓国語名
영문 이름|English name|英語名
서비스 설명|Service description|サービス説明
개념 정의|Concept definition|概念定義
적용 범위|Scope|適用範囲
에이전트 역할|Agent role|エージェントの役割
출발 노드|Source node|始点ノード
출발 노드 영문|Source node (English)|始点ノード（英語）
도착 노드|Target node|終点ノード
도착 노드 영문|Target node (English)|終点ノード（英語）
출발 ID|Source ID|始点ID
도착 ID|Target ID|終点ID
관계 유형|Predicate|関係種類
관계 설명|Relationship description|関係説明
관계 원본 출처 ↗|Original relationship source ↗|関係の原出典 ↗
지식 지도에서 탐색 →|Explore in knowledge map →|知識マップで探索 →
직접 등록된 관계|Direct registered links|直接登録された関係
현재 범위에 직접 관계가 없습니다.|No direct links in this scope.|現在の範囲に直接関係がありません。
검색 일치도는 근거의 진실성·신뢰도·실제 연동·법적 판단을 보증하지 않습니다. 출처와 원문을 직접 확인하세요.|Search relevance does not guarantee truth, reliability, integration or legal judgment. Check the original source.|検索一致度は真実性・信頼性・連携・法的判断を保証しません。原文と出典を確認してください。
생태계 비전|Vision|エコシステムビジョン
생태계 헌장|Charter|エコシステム憲章
설계 원칙|Principles|設計原則
발전 로드맵|Roadmap|ロードマップ
생태계 아키텍처|Architecture|エコシステム構成
온톨로지|Ontology|オントロジー
지식 그래프 규격|Knowledge graph|知識グラフ仕様
가상 근거 계약|Synthetic evidence contract|合成根拠契約
정보 분류와 보안|Data classification|情報分類とセキュリティ
역할 연결|Role association|役割関連
활용 가능|May use|利用可能
상위 개념|Parent concept|上位概念
참조|References|参照
요구|Requires|要求
결합|Combines|結合
지원|Supports|支援
개념 연결|Illustrates|概念関連
개선 참고|Informs|改善参考
협력 소개|Collaboration description|協力紹介
제공 후보|Proposed provision|提供候補
확장|Extends|拡張
사용 기술|Uses|使用技術
운영 중|Operational label|運用中
신규|New|新規
운영 소개|Service description|運用紹介
베타|Beta|ベータ
일시정지|Paused|一時停止
연구|Research|研究
연구전시|Research exhibition|研究展示
창의 전시|Creative exhibition|創造展示
실험용|Experimental|実験用
파트너|Partner|パートナー
스냅샷을 사용할 수 없습니다.|Snapshot unavailable.|スナップショットを利用できません。`;
const dictionary=new Map(rows.split('\n').map(line=>{const [ko,en,ja]=line.split('|');return [ko,{en,ja}]}));
// Stable display names only. Registry text and all searchable values remain unchanged.
const names=[["바라 / BARA", "BARA", "BARA"], ["Marie", "Marie", "Marie"], ["큐리 / Quri", "Quri", "Quri"], ["에이전틱 AI", "Agentic AI", "エージェント型AI"], ["업무 내재형 AI", "Ambient AI", "業務内在型AI"], ["청구항 분해", "Claim Decomposition", "請求項分解"], ["문맥 추론", "Contextual Reasoning", "文脈推論"], ["데이터 최소화", "Data Minimization", "データ最小化"], ["성능 평가", "Evaluation", "性能評価"], ["근거", "Evidence", "根拠"], ["사실", "Fact", "事実"], ["연합형 아키텍처", "Federated Architecture", "連合型アーキテクチャ"], ["피드백 순환", "Feedback Loop", "フィードバック循環"], ["판단 후보", "Finding", "判断候補"], ["인간 검토", "Human-in-the-loop", "人間による確認"], ["혼합 검색", "Hybrid Retrieval", "ハイブリッド検索"], ["지식 산출물", "Knowledge Artifact", "知識成果物"], ["신경기호 AI", "Neuro-symbolic AI", "ニューラルシンボリックAI"], ["선행기술 검색", "Prior Art Search", "先行技術検索"], ["출처 이력", "Provenance", "来歴"], ["심사품질 진단", "Quality Assessment", "審査品質診断"], ["검수 기록", "Review", "検証記録"], ["규칙", "Rule", "規則"], ["서비스 수명주기", "Service Lifecycle", "サービスライフサイクル"], ["서비스 레지스트리", "Service Registry", "サービスレジストリ"], ["원문 문서", "Source Document", "原文文書"], ["기호 추론", "Symbolic Reasoning", "記号推論"], ["가상 사례", "Synthetic Case", "合成事例"], ["판단 유보", "UNKNOWN", "判断保留"], ["지능", "Intelligence", "知能"], ["지식", "Knowledge", "知識"], ["교육", "Learning", "教育"], ["협력", "Network", "協力"], ["연구", "Research", "研究"], ["실무", "Work", "実務"], ["AI 발명 특허청 (AIO)", "AI Invention Office (AIO)", "AI発明特許庁 (AIO)"], ["AI 품질진단 시스템 설문조사", "AI Quality Assessment System Survey", "AI品質診断システム調査"], ["AI Spacetime Lab", "AI Spacetime Lab", "AI Spacetime Lab"], ["Ambient AI 진단시스템", "Ambient AI Diagnosis System", "Ambient AI診断システム"], ["EQ오락실", "EQ Arcade", "EQアーケード"], ["Cafe-BARA", "Cafe-BARA", "Cafe-BARA"], ["CAIPEX", "CAIPEX", "CAIPEX"], ["심사사례 관리 시스템", "Case Management", "審査事例管理システム"], ["특허청구범위 리뷰 시스템", "Claims Review System", "特許請求範囲レビュー"], ["청구항 분해기", "ClaimsCheck", "請求項分解ツール"], ["아이디어 실험실", "Idea Lab", "アイデア実験室"], ["지식재산처 Continuity Dummy", "MOIP Continuity Dummy", "MOIP Continuity Dummy"], ["진단기준 아카이브", "Assessment Criteria Archive", "診断基準アーカイブ"], ["진단시트", "Assessment Sheet", "診断シート"], ["심사품질의 미래 연구전시", "Future of Examination Quality", "審査品質の未来展示"], ["LOGOS-01 Symbolic AI", "LOGOS-01 Symbolic AI", "LOGOS-01 Symbolic AI"], ["Marie AI Control Center", "Marie AI Control Center", "Marie AI Control Center"], ["Markush 청구항 심사 연구", "Markush Claim Examination Research", "Markush請求項審査研究"], ["NOEMA 포털", "NOEMA Portal", "NOEMAポータル"], ["오늘의 심사품질", "Daily Examination Quality", "今日の審査品質"], ["Open Weights LLM Model", "Open Weights LLM", "Open Weights LLM"], ["PEQ Rule Engine", "PEQ Rule Engine", "PEQ Rule Engine"], ["특실심사-PromptManager", "Patent Exam Prompt Manager", "特許審査プロンプト管理"], ["진단관 지원 AI", "Diagnosis Support AI", "診断官支援AI"], ["큐리의 심사 체크리스트", "Quri’s Examination Checklist", "Quriの審査チェックリスト"], ["AI 심사팀장 큐리", "Quri AI Review Lead", "AI審査チーム長 Quri"], ["특실 검색 에이전트", "Patent Search Agent", "特許検索エージェント"], ["심사품질 진단 Skill 아카이브", "Examination Quality Skill Archive", "審査品質診断スキル保管庫"], ["TeamProtoFelix", "TeamProtoFelix", "TeamProtoFelix"], ["상표·디자인 비교봇", "Trademark & Design Compare", "商標・意匠比較ボット"]];
const nameMap=new Map(names.map(([ko,en,ja])=>[ko,{en,ja}]));
// The SVG truncates Korean names before presentation. Map the same stable prefixes.
for(const [ko,en,ja] of names)for(const length of [15,20])if([...ko].length>length){const prefix=[...ko].slice(0,length-1).join('')+'…';if(!nameMap.has(prefix))nameMap.set(prefix,{en:[...en].length>length?[...en].slice(0,length-1).join('')+'…':en,ja:[...ja].length>length?[...ja].slice(0,length-1).join('')+'…':ja});}
export function translate(value,language){const lang=normalizeLanguage(language);if(lang==='ko'||typeof value!=='string'||!value.trim())return value;const key=value.trim();const exact=dictionary.get(key)?.[lang]??nameMap.get(key)?.[lang];let out=exact;
 if(!out){let m;
  if((m=key.match(/^(\d+)개 (노드|문서|연결 서비스)$/))){const units={노드:['nodes','ノード'],문서:['documents','件の文書'],'연결 서비스':['linked services','件の関連サービス']};out=lang==='en'?`${m[1]} ${units[m[2]][0]}`:`${m[1]}${units[m[2]][1]}`;}
  else if((m=key.match(/^(\d+)개$/)))out=lang==='en'?m[1]:`${m[1]}件`;
  else if((m=key.match(/^(\d+) 노드 \/ (\d+) 관계$/)))out=lang==='en'?`${m[1]} nodes / ${m[2]} links`:`${m[1]}ノード / ${m[2]}関係`;
  else if((m=key.match(/^(\d+)개 일치 · 최대 (\d+)개 표시$/)))out=lang==='en'?`${m[1]} matches · up to ${m[2]} shown`:`${m[1]}件一致・最大${m[2]}件表示`;
  else if((m=key.match(/^(\d+)단계 탐색 경로$/)))out=lang==='en'?`${m[1]}-step exploration path`:`${m[1]}段階の探索経路`;
  else if((m=key.match(/^(\d+)개 이웃 · (\d+)개 관계\. 방향·근거·관계별 상태는 상세 목록에서 확인하세요\.$/)))out=lang==='en'?`${m[1]} neighbors · ${m[2]} links. See details for direction, evidence and status.`:`${m[1]}近傍・${m[2]}関係。方向・根拠・状態は詳細リストで確認できます。`;
  else if((m=key.match(/^(참조 문서|분류 원본): (.*)$/)))out=(lang==='en'?(m[1]==='참조 문서'?'Reference document':'Classification source'):(m[1]==='참조 문서'?'参照文書':'分類元'))+': '+m[2];
  else if((m=key.match(/^([→←]) (.+)$/)))out=m[1]+' '+translate(m[2],lang);
  else if(key.startsWith('Explorer 로딩 실패:'))out=(lang==='en'?'Explorer loading failed: ':'Explorerの読み込みに失敗しました：')+key.slice('Explorer 로딩 실패:'.length).trim();
  else if(key.includes(' · ')||key.includes(' → ')||key.includes(' ← '))out=key.split(/( · | → | ← )/).map(x=>/^( · | → | ← )$/.test(x)?x:translate(x,lang)).join('');
  else if((m=key.match(/^포털 기준 ([0-9a-f]+)$/)))out=(lang==='en'?'Portal baseline ':'ポータル基準 ')+m[1];
 }
 return out?value.replace(key,out):value;
}
export function createPreferences({storage,media,document:doc}){
 let theme='system',lang='ko';try{theme=normalizeTheme(storage?.getItem('eqai.theme'));lang=normalizeLanguage(storage?.getItem('eqai.language'));}catch{}
 const originals=new WeakMap(),attrs=new WeakMap();let observer;
 // Raw document bodies, citations, original registered descriptions, and source field values are immutable.
 function raw(parent){if(['별칭','Aliases','別名'].includes(parent.closest('dd')?.previousElementSibling?.textContent))return true;if(parent.closest('.markdown,.intel-quote,.intel-evidence-entry p,.relation p:not(:first-of-type),#detail > p:not(.hint),#intel-evidence > p:not(.hint),[data-i18n-raw]'))return true;return false;}
 const options={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']};
 function renderLanguage(){observer?.disconnect();try{doc.documentElement.lang=lang;const note=doc.getElementById('source-language-note');if(note)note.hidden=lang==='ko';const walker=doc.createTreeWalker(doc.body,4);let n;while((n=walker.nextNode())){const p=n.parentElement;if(!p||p.closest('script,style,textarea,[data-lang-choice]')||raw(p))continue;let r=originals.get(n);if(!r||n.nodeValue!==r.last)r={original:n.nodeValue};const next=translate(r.original,lang);r.last=next;originals.set(n,r);if(n.nodeValue!==next)n.nodeValue=next;}
 for(const el of doc.querySelectorAll('[aria-label],[placeholder],[title]')){if(raw(el)||el.closest('[data-lang-choice]'))continue;let saved=attrs.get(el);if(!saved){saved={};attrs.set(el,saved);}for(const k of ['aria-label','placeholder','title']){if(!el.hasAttribute(k))continue;const value=el.getAttribute(k);let r=saved[k];if(!r||r.last!==value)r={original:value};r.last=translate(r.original,lang);saved[k]=r;if(value!==r.last)el.setAttribute(k,r.last);}}
 for(const b of doc.querySelectorAll('[data-lang-choice]'))b.setAttribute('aria-pressed',String(b.dataset.langChoice===lang));
 }finally{observer?.observe(doc.body,options);}}
 function renderTheme(){doc.documentElement.dataset.theme=resolveTheme(theme,media.matches);doc.documentElement.dataset.themePreference=theme;for(const b of doc.querySelectorAll('[data-theme-choice]'))b.setAttribute('aria-pressed',String(b.dataset.themeChoice===theme));}
 function save(k,v){try{storage?.setItem(k,v);}catch{}}
 function setTheme(v){theme=normalizeTheme(v);save('eqai.theme',theme);renderTheme();}
 function setLanguage(v){lang=normalizeLanguage(v);save('eqai.language',lang);renderLanguage();}
 for(const b of doc.querySelectorAll('[data-theme-choice]'))b.addEventListener('click',()=>setTheme(b.dataset.themeChoice));
 for(const b of doc.querySelectorAll('[data-lang-choice]'))b.addEventListener('click',()=>setLanguage(b.dataset.langChoice));
 const listener=()=>{if(theme==='system')renderTheme();};if(media.addEventListener)media.addEventListener('change',listener);else media.addListener?.(listener);
 observer=new doc.defaultView.MutationObserver(renderLanguage);renderTheme();renderLanguage();return {setTheme,setLanguage,dispose(){observer.disconnect();if(media.removeEventListener)media.removeEventListener('change',listener);else media.removeListener?.(listener);}};
}
if(typeof document!=='undefined'){let storage;try{storage=window.localStorage;}catch{}createPreferences({storage,media:window.matchMedia('(prefers-color-scheme: dark)'),document});}
