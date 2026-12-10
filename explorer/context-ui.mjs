import {checkSnapshot} from './model.mjs';
import {translate} from './preferences.mjs';
import {recommendContext,EVENTS} from './context.mjs';
const $=id=>document.getElementById(id);
const words=`back|← 지식 지도|← Knowledge map|← 知識マップ
title|업무 맥락 탐색|Context Explorer|業務コンテキスト探索
intro|업무 이벤트를 선택하면 등록 지식과 관계를 기반으로 참고할 서비스를 제안합니다.|Choose a work event to discover relevant registered knowledge and services.|業務イベントを選択し、登録された知識・サービスを探索します。
loading|스냅샷 검증 중…|Verifying snapshot…|スナップショット検証中…
ready|스냅샷 SHA-256 일치|Snapshot SHA-256 matches|スナップショットSHA-256一致
error|스냅샷 검증 실패|Snapshot verification failed|スナップショット検証失敗
boundary|사용자가 명시한 가상 업무 유형만 처리합니다. 실제 사건 정보, 개인 정보, 업무 모니터링, 서비스 자동 실행은 사용하지 않습니다.|Only explicitly selected illustrative work events are processed. No case data, personal data, monitoring or automatic service execution.|明示的に選択した例示的な業務イベントのみ処理します。事例データ、個人情報、監視、自動実行は使用しません。
input|업무 상황 선택|Choose work context|業務状況の選択
event|업무 이벤트|Work event|業務イベント
focus|관심 서비스·개념 (선택)|Focus service or concept (optional)|注目サービス・概念（任意）
none|선택 안 함|None|選択なし
run|관련 지식 추천|Recommend relevant knowledge|関連知識を推薦
reset|초기화|Reset|リセット
policy|점수는 명시적인 추천 정책의 관련성 가중치입니다. 정확도, 가용성, 심사판정 또는 실행 허가가 아닙니다.|Scores are explicit editorial relevance weights, not accuracy, availability, examination decisions or execution permission.|スコアは明示的な推薦方針の関連度であり、精度・可用性・審査判断・実行許可ではありません。
review|인간 검토 필요|Human review required|人間の確認が必要
reviewnote|추천은 참고 후보입니다. 실제 이용 가능성과 권한을 사람이 확인해야 합니다. 자동 실행 기능은 없습니다.|Suggestions are references only. A human must verify availability and authorization. No automatic execution is provided.|推薦は参考候補です。実際の可用性と権限は人間が確認してください。自動実行はありません。
results|맥락 기반 추천|Context recommendations|コンテキスト推薦
export|추천 보고서 JSON 다운로드|Download context report JSON|推薦レポートJSONをダウンロード
pending|업무 이벤트를 선택하고 추천을 실행하세요.|Choose an event and run recommendations.|イベントを選択し、推薦を実行してください。
matched|MATCHED · 등록 지식 추천|MATCHED · Registered metadata suggestions|MATCHED · 登録知識の推薦
unknown|UNKNOWN · 서비스 추천 근거 없음|UNKNOWN · No service recommendation|UNKNOWN · サービス推薦の根拠なし
invalid|INVALID · 입력 또는 스냅샷 오류|INVALID · Input or snapshot error|INVALID · 入力またはスナップショットエラー
claim_review|청구범위 검토|Claim review|請求範囲レビュー
prior_art_search|선행기술 검색|Prior art search|先行技術検索
evidence_check|근거 점검|Evidence check|根拠確認
quality_review|심사품질 검토|Examination quality review|審査品質レビュー
learning_session|학습 및 교육|Learning session|学習・教育
research_exploration|연구 탐색|Research exploration|研究探索
services|추천 서비스|Suggested services|推薦サービス
concepts|관련 지식 개념|Relevant concepts|関連知識概念
agents|관련 에이전트 역할|Related agent roles|関連エージェントの役割
rules|적용 가능한 추론 규칙 후보|Applicable inference rule candidates|適用可能な推論規則候補
noitems|현재 범위에서 추천 항목 없음|No suggestions in this scope|現在の範囲に推薦項目なし
score|관련성 점수|Relevance score|関連度スコア
signals|추천 정책 신호|Recommendation policy signals|推薦方針のシグナル
evidence|등록 관계 원문|Original registered links|登録関係の原文
seedonly|직접 관계 없음 · 명시적 정책 주제 또는 선택 항목|No direct links · explicit policy topic or selection|直接関係なし・明示的な方針主題または選択項目
profile|선택한 추천 정책|Selected recommendation profile|選択した推薦方針
portal|포털 표시 (실시간 미검증)|Portal label (live status unverified)|ポータル表示（リアルタイム未検証）
proof|규칙 적용 미리보기 및 원본 전제|Rule applicability preview and original premises|規則適用プレビューと原前提
reasonlink|지식 추론에서 별도로 검토 →|Review separately in Knowledge Reasoning →|知識推論で別途確認 →
shared_domain|공통 등록 영역|Shared registered domain|共通登録領域
technology_concept|기술 경유 개념 연관|Concept association via technology|技術経由の概念関連
concept_ancestor|온톨로지 상위 개념|Ontology ancestor|オントロジー上位概念
agent_domain|에이전트 역할 영역|Agent role domain|エージェント役割領域`;
const dict=new Map(words.split('\n').map(row=>{const [key,...v]=row.split('|');return [key,v]}));
const locale=()=>['ko','en','ja'].includes(document.documentElement.lang)?document.documentElement.lang:'ko';const t=k=>dict.get(k)?.[['ko','en','ja'].indexOf(locale())]??k;
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
let ctx=null,report=null,failed=false;
const name=n=>locale()==='ko'?n.label_ko:locale()==='en'?n.label:translate(n.label_ko,'ja');
function fill(select,items){const prev=select.value;select.replaceChildren(...items.map(([v,label])=>{const o=el('option',label);o.value=v;return o}));if(items.some(([v])=>v===prev))select.value=prev;}
function details(label,value){const d=el('details');d.append(el('summary',label),el('pre',JSON.stringify(value,null,2)));return d;}
function rows(root,key,items){root.append(el('h3',t(key)));if(!items.length){root.append(el('p',t('noitems'),'hint'));return;}for(const n of items){const card=el('div',undefined,'context-card');card.dataset.id=n.id;const head=el('div',undefined,'context-card-head');head.append(el('strong',name(n)),el('span',`${t('score')}: ${n.score}`,'context-score'));card.append(head,el('p',n.id,'hint'));if(n.portal_display)card.append(el('p',`${t('portal')}: ${n.portal_display}`,'hint'));if(n.signals)card.append(details(t('signals'),n.signals));if(n.evidence.length)card.append(details(t('evidence'),n.evidence));else card.append(el('p',t('seedonly'),'hint'));root.append(card);}}
function render(){const root=$('context-result');root.replaceChildren();$('context-export').disabled=!report||report.status==='invalid';if(!report){root.append(el('p',t('pending'),'hint'));return;}const badge=el('div',t(report.status),'context-state');badge.dataset.status=report.status;root.append(badge);if(report.status==='invalid'){root.append(el('p',report.reason));return;}root.append(el('p',`${t('review')} · ${t(report.context.event)}`,'hint'),el('p',`Policy v${report.policy_version} · ${report.binding.snapshot_sha256}`,'context-binding'),details(t('profile'),report.profile));rows(root,'services',report.services);rows(root,'concepts',report.concepts);rows(root,'agents',report.agents);root.append(el('h3',t('rules')));if(!report.rules.length)root.append(el('p',t('noitems'),'hint'));for(const r of report.rules){const card=el('div',undefined,'context-card');card.dataset.rule=r.rule;card.append(el('strong',t(r.rule)),el('p',`${r.query.subject} → ${r.query.object}`,'hint'),details(t('proof'),r.preview));root.append(card);}const a=el('a',t('reasonlink'));a.href='reasoning.html';root.append(a);}
function localize(){for(const e of document.querySelectorAll('[data-msg]'))e.textContent=t(e.dataset.msg);if(failed){$('context-status').textContent=t('error');return;}if(!ctx)return;fill($('context-event'),EVENTS.map(x=>[x,t(x)]));fill($('context-focus'),[['',t('none')],...ctx.snapshot.nodes.filter(n=>!n.candidate&&['service','concept'].includes(n.kind)).map(n=>[n.id,`${name(n)} (${n.id})`])]);$('context-status').textContent=`${t('ready')} · v${ctx.snapshot.ecosystem_version} · ${ctx.snapshot.publication}`;render();}
function clear(){report=null;render();}
function run(){report=recommendContext(ctx,{schema_version:'1.0',event:$('context-event').value,focus_id:$('context-focus').value||null});render();}
function download(){if(!report||report.status==='invalid')return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'})),a=el('a');a.href=url;a.download='eqai-context-report.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function get(path){const r=await fetch(path,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('fetch');return r;}
async function init(){try{const [m,s]=await Promise.all([get('manifest.json'),get('snapshot.json')]);const manifest=await m.json(),raw=await s.arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==manifest.snapshot_sha256)throw Error('hash');const snapshot=checkSnapshot(manifest,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));if(snapshot.ecosystem_version!=='0.8.0')throw Error('version');ctx={snapshot,hash};$('version').textContent='v'+snapshot.ecosystem_version;for(const key of ['context-event','context-focus'])$(key).addEventListener('change',clear);$('context-run').addEventListener('click',run);$('context-reset').addEventListener('click',()=>{$('context-event').value=EVENTS[0];$('context-focus').value='';clear();});$('context-export').addEventListener('click',download);localize();$('context-workspace').hidden=false;}catch{ctx=null;failed=true;$('context-status').classList.add('error');localize();}}
let previous=locale();new MutationObserver(()=>{if(locale()!==previous){previous=locale();localize();}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});init();
