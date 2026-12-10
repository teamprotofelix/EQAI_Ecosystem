import {checkSnapshot} from './model.mjs';
import {translate} from './preferences.mjs';
import {EVENTS,runAmbient,replayAmbient,createAmbientReview,parseAmbient,MAX_RECEIPT_BYTES} from './ambient.mjs';
import {parseFeedback,analyzeFeedback,MAX_BYTES} from './adaptive.mjs';
const $=id=>document.getElementById(id);
const words=`back|← 지식 지도|← Knowledge map|← 知識マップ
title|통합 업무 지원|Ambient Workspace|統合業務支援
intro|업무 맥락에서 추천, 근거 검색, 증명, 재검증과 피드백 분석까지 연결합니다.|Connect work context, recommendations, evidence, proof replay and feedback analysis.|業務コンテキスト、推薦、根拠、証明の再検証、評価分析をつなぎます。
loading|스냅샷 검증 중…|Verifying snapshot…|スナップショット検証中…
ready|스냅샷 SHA-256 일치|Snapshot SHA-256 matches|スナップショットSHA-256一致
error|스냅샷 검증 실패|Snapshot verification failed|スナップショット検証失敗
boundary|명시적 가상 업무 선택만 사용합니다. 실제 업무 감시·서비스 실행·정책 변경·공식 승인은 하지 않습니다.|Explicit illustrative work choices only. No monitoring, service execution, policy activation or official approval.|明示的な例示業務選択のみ。監視、サービス実行、方針適用、正式承認は行いません。
input|업무 설정|Work setup|業務設定
event|업무 이벤트|Work event|業務イベント
focus|관심 대상 (선택)|Focus (optional)|注目対象（任意）
feedback|선택적 피드백 JSON (동일 스냅샷)|Optional feedback JSON (same snapshot)|任意の評価JSON（同一スナップショット）
clear|피드백 제거|Remove feedback|評価を削除
run|통합 분석 실행|Run integrated analysis|統合分析を実行
replay|처리 기록 재현|Replay a receipt|処理記録を再現
import|기록 JSON 가져오기 (24 KiB 이하)|Import receipt JSON (up to 24 KiB)|記録JSONを読み込む（24 KiB以下）
results|통합 처리 결과|Integrated results|統合処理結果
export|재현 기록 JSON 저장|Save replay receipt JSON|再現記録JSONを保存
review|인간 검토 의견 (미인증)|Human review note (unauthenticated)|人間の確認意見（未認証）
none|선택 안 함|None|選択なし
acknowledge_metadata|등록 정보 확인|Acknowledge registered metadata|登録情報を確認
request_more_evidence|추가 근거 요청|Request more evidence|追加根拠を依頼
reject_suggestion|추천 거부|Reject suggestion|推薦を拒否
save_review|검토 기록 JSON 저장|Save review note JSON|確認記録JSONを保存
noapproval|기록은 인증된 승인이나 실행 권한이 아닙니다.|A note is not authenticated approval or execution authority.|記録は認証された承認や実行権限ではありません。
claim_review|청구범위 검토|Claim review|請求範囲レビュー
prior_art_search|선행기술 검색|Prior art search|先行技術検索
evidence_check|근거 점검|Evidence check|根拠確認
quality_review|심사품질 검토|Examination quality review|審査品質レビュー
learning_session|학습 및 교육|Learning session|学習・教育
research_exploration|연구 탐색|Research exploration|研究探索
pending|통합 분석을 실행하세요.|Run integrated analysis.|統合分析を実行してください。
services|추천 서비스|Recommended services|推薦サービス
concepts|관련 지식 개념|Related concepts|関連概念
agents|개념적 에이전트 역할|Conceptual agent roles|概念的エージェントの役割
evidence|근거 검색|Evidence retrieval|根拠検索
proof|규칙 증명 및 재검증|Rule proof and replay|規則証明と再検証
adaptation|피드백 분석 (미적용)|Feedback analysis (not applied)|評価分析（未適用）
detail|원본 관계·증명·출처 상세|Original links, proof and sources|元の関係・証明・出典
verified|재현 일치|Replay verified|再現一致
mismatch|재현 불일치|Replay mismatch|再現不一致
incompatible|스냅샷 또는 버전 불일치|Incompatible snapshot or version|スナップショット・版不一致
invalid|입력 또는 기록 오류|Invalid input or receipt|入力・記録エラー
matched|추천 있음|Recommendations found|推薦あり
unknown|일치하는 정보 없음|No match in scope|範囲内に一致なし
skipped|건너뜀|Skipped|スキップ
review_candidate|개선 검토 후보|Review candidate|改善確認候補
regression|퇴행 발생|Regression|退行あり
insufficient_feedback|평가 자료 부족|Insufficient feedback|評価資料不足
no_improvement|개선 없음|No improvement|改善なし
synthetic|합성 평가|Synthetic feedback|合成評価
user_selected|사용자 선택 평가 (미인증)|User-selected feedback (unverified)|利用者選択評価（未認証）
not_reviewed|인간 검토 필요|Human review required|人間の確認が必要`;
const dict=new Map(words.split('\n').map(row=>{const [k,...v]=row.split('|');return[k,v]}));const lang=()=>['ko','en','ja'].includes(document.documentElement.lang)?document.documentElement.lang:'ko';const t=k=>dict.get(k)?.[['ko','en','ja'].indexOf(lang())]??k;const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
let ctx=null,feedback=null,receipt=null,replay=null,failed=false,message='',serial=0;
const name=n=>lang()==='ko'?n.label_ko:lang()==='en'?n.label:translate(n.label_ko,'ja');
function fill(id,items){const s=$(id),prev=s.value;s.replaceChildren(...items.map(([v,label])=>{const o=el('option',label);o.value=v;return o;}));if(items.some(([v])=>v===prev))s.value=prev;}
const input=()=>({context:{schema_version:'1.0',event:$('ambient-event').value,focus_id:$('ambient-focus').value||null},feedback});
function stage(root,title,status,items=[],data){const section=el('section',undefined,'ambient-stage');section.append(el('h3',t(title)));if(status)section.append(el('p',t(status),'hint'));if(items.length){const ul=el('ul');for(const item of items)ul.append(el('li',item));section.append(ul);}if(data!==undefined){const d=el('details');d.append(el('summary',t('detail')),el('pre',JSON.stringify(data,null,2)));section.append(d);}root.append(section);}
function render(){if(!ctx)return;$('ambient-message').textContent=message;$('ambient-feedback-state').textContent=feedback?`${t(feedback.origin)} · ${feedback.pairs.length}`:t('none');const out=$('ambient-result');out.replaceChildren();const replayBox=$('ambient-replay');replayBox.replaceChildren();if(replay){const p=el('p',t(replay.status)+(replay.reason?' · '+replay.reason:''),'context-state');p.dataset.status=replay.status;replayBox.append(p);}const good=receipt&&receipt.status!=='invalid';$('ambient-export').disabled=!good;$('ambient-decision').disabled=!good;$('ambient-review').disabled=!good||!$('ambient-decision').value;if(!receipt){out.append(el('p',t('pending'),'hint'));return;}const state=el('p',t(receipt.status),'context-state');state.dataset.status=receipt.status;out.append(state);if(!good){out.append(el('p',receipt.reason));return;}const s=receipt.stages,rank=rows=>rows.map(n=>`${name(n)} · ${n.score}`);stage(out,'services',null,rank(s.context.services),{services:s.context.services,edges:s.context.edges});stage(out,'concepts',null,rank(s.context.concepts),s.context.concepts);stage(out,'agents',null,rank(s.context.agents),s.context.agents);stage(out,'evidence',s.evidence.result?.status??s.evidence.status,s.evidence.result?.results.map(r=>r.title)??[],s.evidence);stage(out,'proof',s.proof.status,s.proof.packet?[s.proof.packet.query.rule]:[],s.proof);stage(out,'adaptation',s.adaptation.status,s.adaptation.holdout?[`${s.adaptation.holdout.baseline_correct}/${s.adaptation.holdout.pairs} → ${s.adaptation.holdout.candidate_correct}/${s.adaptation.holdout.pairs}`]:[],s.adaptation);out.append(el('p',t('not_reviewed'),'hint'));}
function reset(){serial++;receipt=null;replay=null;message='';$('ambient-decision').value='';render();}
function localize(){for(const x of document.querySelectorAll('[data-msg]'))x.textContent=t(x.dataset.msg);if(failed){$('ambient-status').textContent=t('error');return;}if(!ctx)return;fill('ambient-event',EVENTS.map(e=>[e,t(e)]));fill('ambient-focus',[['',t('none')],...ctx.snapshot.nodes.filter(n=>!n.candidate&&['service','concept'].includes(n.kind)).map(n=>[n.id,name(n)])]);$('ambient-status').textContent=`${t('ready')} · v${ctx.snapshot.ecosystem_version} · ${ctx.snapshot.publication}`;render();}
function download(file,value){const u=URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'})),a=el('a');a.href=u;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
async function read(file,kind){if(!file)return;if(kind==='feedback')feedback=null;reset();const n=serial;try{if(file.size>(kind==='feedback'?MAX_BYTES:MAX_RECEIPT_BYTES))throw Error('size_limit');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(n!==serial)return;if(kind==='feedback'){const b=parseFeedback(raw),r=analyzeFeedback(ctx,b);if(r.status==='invalid')throw Error(r.reason);feedback=r.feedback;}else{const candidate=parseAmbient(raw);replay=replayAmbient(ctx,candidate);if(replay.status==='verified'){receipt=runAmbient(ctx,candidate.input);feedback=receipt.input.feedback;$('ambient-event').value=receipt.input.context.event;$('ambient-focus').value=receipt.input.context.focus_id??'';}}render();}catch(e){if(n===serial){message=t('invalid')+' · '+e.message;render();}}}
async function get(p){const r=await fetch(p,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('fetch');return r;}
async function init(){try{const [m,s]=await Promise.all([get('manifest.json'),get('snapshot.json')]);const manifest=await m.json(),raw=await s.arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==manifest.snapshot_sha256)throw Error('hash');const snapshot=checkSnapshot(manifest,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));if(snapshot.ecosystem_version!=='1.0.0')throw Error('version');ctx={snapshot,hash};$('version').textContent='v'+snapshot.ecosystem_version;for(const id of ['ambient-event','ambient-focus'])$(id).addEventListener('change',reset);$('ambient-clear').addEventListener('click',()=>{feedback=null;reset();});for(const [id,k] of [['ambient-feedback','feedback'],['ambient-import','receipt']])$(id).addEventListener('change',e=>{read(e.target.files[0],k);e.target.value='';});$('ambient-run').addEventListener('click',()=>{reset();receipt=runAmbient(ctx,input());render();});$('ambient-export').addEventListener('click',()=>{if(receipt&&receipt.status!=='invalid')download('eqai-ambient-receipt.json',receipt);});$('ambient-decision').addEventListener('change',render);$('ambient-review').addEventListener('click',()=>{try{download('eqai-ambient-review.json',createAmbientReview(ctx,receipt,$('ambient-decision').value));}catch(e){message=e.message;render();}});localize();$('ambient-workspace').hidden=false;}catch{failed=true;ctx=null;$('ambient-status').classList.add('error');localize();}}
let previous=lang();new MutationObserver(()=>{if(lang()!==previous){previous=lang();localize();}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});init();
