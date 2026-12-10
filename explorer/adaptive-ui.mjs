import {checkSnapshot} from './model.mjs';
import {translate} from './preferences.mjs';
import {recommendContext,EVENTS} from './context.mjs';
import {emptyFeedback,addFeedback,analyzeFeedback,parseFeedback,createAdaptiveReview,MAX_BYTES} from './adaptive.mjs';
const $=id=>document.getElementById(id);
const words=`back|← 지식 지도|← Knowledge map|← 知識マップ
title|피드백 기반 정책 개선|Feedback-based policy improvement|フィードバックによる方針改善
intro|추천 순위를 평가하고 개선 후보를 비교합니다. 운영 정책은 변경되지 않습니다.|Evaluate rankings and compare a proposed adjustment. The active policy remains unchanged.|推薦順位を評価し改善案を比較します。運用方針は変更されません。
loading|스냅샷 검증 중…|Verifying snapshot…|スナップショット検証中…
ready|스냅샷 SHA-256 일치|Snapshot SHA-256 matches|スナップショットSHA-256一致
error|스냅샷 검증 실패|Snapshot verification failed|スナップショット検証失敗
boundary|가상 업무 선택과 서비스 ID만 사용합니다. 실제 사건, 개인 정보, 사용자 신원 및 자동 실행은 수집하거나 제공하지 않습니다.|Only illustrative work choices and service IDs are used. No case data, personal data, identity or automatic execution.|例示的な業務選択とサービスIDのみ使用します。事例・個人情報・身元・自動実行は扱いません。
feedback|피드백 기록|Record feedback|フィードバック記録
event|업무 이벤트|Work event|業務イベント
focus|관심 대상 (선택)|Focus (optional)|注目対象（任意）
preferred|더 적합한 서비스|Preferred service|より適切なサービス
other|비교 대상 서비스|Other service|比較対象サービス
split|데이터 분리|Data split|データ分割
train|학습용|Training|学習用
holdout|검증용|Holdout|検証用
add|비교 피드백 추가|Add preference pair|比較評価を追加
demo|합성 예제 불러오기|Load synthetic demo|合成例を読み込む
clear|전체 초기화|Clear all|全消去
guidance|동일한 업무 이벤트·관심 대상은 한 번만 평가합니다. 학습용과 검증용은 분리하며 각각 최소 2건이 필요합니다.|One pair per event and focus. Keep training and holdout separate; at least two pairs each.|イベントと注目対象の組合せにつき一件。学習用と検証用を分け、各二件以上が必要です。
import|피드백 JSON 가져오기 (16 KiB 이하)|Import feedback JSON (up to 16 KiB)|評価JSONを読み込む（16 KiB以下）
export|피드백 JSON 저장|Save feedback JSON|評価JSONを保存
dataset|피드백 데이터|Feedback dataset|評価データ
run|개선 후보 분석|Analyze proposal|改善案を分析
comparison|기존·개선 정책 비교|Baseline vs proposal|現行・改善案の比較
report|분석 보고서 JSON 저장|Save analysis JSON|分析JSONを保存
review|인간 검토 의견 (미인증)|Human review note (unauthenticated)|人間の確認意見（未認証）
none|선택 안 함|None|選択なし
request_policy_pr|정책 변경 PR 검토 요청|Request policy PR review|方針変更PRの確認を依頼
request_more_evidence|추가 근거 요청|Request more evidence|追加根拠を依頼
reject_proposal|개선안 거부|Reject proposal|改善案を却下
save_review|검토 의견 JSON 저장|Save review note JSON|確認意見JSONを保存
noapproval|검토 의견은 정식 승인이나 정책 활성화가 아닙니다. 별도 PR 및 독립 평가가 필요합니다.|Review notes are not approval or activation. A separate PR and independent evaluation are required.|確認意見は承認・有効化ではありません。別途PRと独立評価が必要です。
user_selected|사용자 선택 평가 (미인증)|User-selected feedback (unverified)|利用者選択の評価（未認証）
synthetic|합성 예제 · 실제 평가 아님|Synthetic demo · not real feedback|合成例・実際の評価ではない
review_candidate|검토 후보 · 자동 적용 없음|Review candidate · not activated|確認候補・自動適用なし
insufficient_feedback|평가 자료 부족|Insufficient feedback|評価資料不足
regression|검증용 평가에서 퇴행 발생|Holdout regression|検証用評価で退行あり
no_improvement|검증용 개선 없음|No holdout improvement|検証用改善なし
baseline|기존 순위 일치|Baseline pair agreement|現行順位一致
candidate|개선 순위 일치|Proposed pair agreement|改善順位一致
remove|삭제|Remove|削除
pending|분석을 실행하세요.|Run analysis.|分析を実行してください。
full|상세 점수·가중치·검증 근거|Detailed scores, offsets and evaluation|詳細スコア・重み・検証根拠
invalid|잘못된 피드백 또는 스냅샷 불일치|Invalid feedback or snapshot mismatch|無効な評価またはスナップショット不一致
claim_review|청구범위 검토|Claim review|請求範囲レビュー
prior_art_search|선행기술 검색|Prior art search|先行技術検索
evidence_check|근거 점검|Evidence check|根拠確認
quality_review|심사품질 검토|Examination quality review|審査品質レビュー
learning_session|학습 및 교육|Learning session|学習・教育
research_exploration|연구 탐색|Research exploration|研究探索`;
const dict=new Map(words.split('\n').map(row=>{const [k,...v]=row.split('|');return[k,v]}));const lang=()=>['ko','en','ja'].includes(document.documentElement.lang)?document.documentElement.lang:'ko';const t=k=>dict.get(k)?.[['ko','en','ja'].indexOf(lang())]??k;const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
let ctx,batch,report=null,failed=false,message='',serial=0;
const name=n=>lang()==='ko'?n.label_ko:lang()==='en'?n.label:translate(n.label_ko,'ja');const nameId=id=>{const n=ctx.snapshot.nodes.find(n=>n.id===id);return n?name(n):id;};
function fill(id,items){const s=$(id),prev=s.value;s.replaceChildren(...items.map(([v,label])=>{const o=el('option',label);o.value=v;return o;}));if(items.some(([v])=>v===prev))s.value=prev;}
const current=()=>({schema_version:'1.0',event:$('adaptive-event').value,focus_id:$('adaptive-focus').value||null});
function choices(){const r=recommendContext(ctx,current());const items=r.services.map(n=>[n.id,`${name(n)} (${n.score})`]);fill('adaptive-preferred',items);fill('adaptive-other',items);if($('adaptive-preferred').value===$('adaptive-other').value&&items.length>1)$('adaptive-other').value=items.find(([id])=>id!==$('adaptive-preferred').value)[0];$('adaptive-add').disabled=items.length<2||batch.origin==='synthetic';}
function resetReport(){report=null;$('adaptive-decision').value='';}
function changed(){serial++;resetReport();message='';render();choices();}
function render(){if(!batch)return;$('adaptive-message').textContent=message?t('invalid')+': '+message:'';$('adaptive-count').textContent=`${t(batch.origin)} · ${t('train')}: ${batch.pairs.filter(p=>p.split==='train').length} · ${t('holdout')}: ${batch.pairs.filter(p=>p.split==='holdout').length}`;const list=$('adaptive-pairs');list.replaceChildren();batch.pairs.forEach((p,i)=>{const row=el('div',undefined,'adaptive-row');const b=el('button',t('remove'));b.type='button';b.addEventListener('click',()=>{batch={...batch,pairs:batch.pairs.filter((_,j)=>i!==j)};changed();});row.append(el('span',`${t(p.split)} · ${t(p.context.event)} / ${p.context.focus_id?nameId(p.context.focus_id):t('none')} · ${nameId(p.preferred_id)} > ${nameId(p.other_id)}`),b);list.append(row);});const root=$('adaptive-result');root.replaceChildren();$('adaptive-report').disabled=!report||report.status==='invalid';$('adaptive-decision').disabled=$('adaptive-report').disabled;$('adaptive-decision').querySelector('[value="request_policy_pr"]').disabled=report?.status!=='review_candidate'||batch.origin!=='user_selected';$('adaptive-review').disabled=$('adaptive-decision').disabled||!$('adaptive-decision').value;if(!report){root.append(el('p',t('pending'),'hint'));return;}const state=el('p',t(report.status),'context-state');state.dataset.status=report.status;root.append(state);if(report.status==='invalid'){root.append(el('p',report.reason));return;}for(const k of ['training','holdout']){const m=report[k];root.append(el('h3',t(k==='training'?'train':k)));const grid=el('div',undefined,'adaptive-metrics');for(const [label,n] of [['baseline',m.baseline_correct],['candidate',m.candidate_correct]]){const box=el('div',undefined,'adaptive-metric');box.append(el('span',t(label)),el('strong',`${n}/${m.pairs}`));grid.append(box);}root.append(grid);}const detail=el('details',undefined,'adaptive-details');detail.append(el('summary',t('full')),el('pre',JSON.stringify(report,null,2)));root.append(detail);}
function localize(){for(const x of document.querySelectorAll('[data-msg]'))x.textContent=t(x.dataset.msg);if(failed){$('adaptive-status').textContent=t('error');return;}if(!ctx)return;fill('adaptive-event',EVENTS.map(e=>[e,t(e)]));fill('adaptive-focus',[['',t('none')],...ctx.snapshot.nodes.filter(n=>!n.candidate&&['service','concept'].includes(n.kind)).map(n=>[n.id,name(n)])]);$('adaptive-status').textContent=`${t('ready')} · v${ctx.snapshot.ecosystem_version} · ${ctx.snapshot.publication}`;choices();render();}
function download(file,value){const u=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'})),a=el('a');a.href=u;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function demo(){let b=emptyFeedback(ctx,'synthetic');for(const [i,focus] of [null,'concept:evidence','concept:fact','concept:rule'].entries())b=addFeedback(ctx,b,{context:{schema_version:'1.0',event:'research_exploration',focus_id:focus},preferred_id:'service:markush-research',other_id:'service:ai-spacetime-lab',split:i<2?'train':'holdout'});batch=b;changed();}
async function read(file){const n=++serial;if(!file)return;try{if(file.size>MAX_BYTES)throw Error('feedback_size_limit');const b=parseFeedback(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));if(n!==serial)return;const r=analyzeFeedback(ctx,b);if(r.status==='invalid')throw Error(r.reason);batch=r.feedback;changed();}catch(e){if(n===serial){message=e.message;render();}}}
async function get(p){const r=await fetch(p,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('fetch');return r;}
async function init(){try{const [m,s]=await Promise.all([get('manifest.json'),get('snapshot.json')]);const manifest=await m.json(),raw=await s.arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==manifest.snapshot_sha256)throw Error('hash');const snapshot=checkSnapshot(manifest,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));if(snapshot.ecosystem_version!=='0.9.0')throw Error('version');ctx={snapshot,hash};batch=emptyFeedback(ctx);$('version').textContent='v'+snapshot.ecosystem_version;for(const id of ['adaptive-event','adaptive-focus'])$(id).addEventListener('change',choices);$('adaptive-add').addEventListener('click',()=>{try{batch=addFeedback(ctx,batch,{context:current(),preferred_id:$('adaptive-preferred').value,other_id:$('adaptive-other').value,split:$('adaptive-split').value});changed();}catch(e){message=e.message;render();}});$('adaptive-demo').addEventListener('click',()=>{try{demo();}catch(e){message=e.message;render();}});$('adaptive-clear').addEventListener('click',()=>{batch=emptyFeedback(ctx);changed();});$('adaptive-file').addEventListener('change',e=>{read(e.target.files[0]);e.target.value='';});$('adaptive-export').addEventListener('click',()=>download('eqai-feedback.json',batch));$('adaptive-run').addEventListener('click',()=>{report=analyzeFeedback(ctx,batch);$('adaptive-decision').value='';message='';render();});$('adaptive-report').addEventListener('click',()=>{if(report&&report.status!=='invalid')download('eqai-adaptive-analysis.json',report);});$('adaptive-decision').addEventListener('change',()=>{$('adaptive-review').disabled=!$('adaptive-decision').value;});$('adaptive-review').addEventListener('click',()=>{try{download('eqai-adaptive-review.json',createAdaptiveReview(ctx,batch,$('adaptive-decision').value));}catch(e){message=e.message;render();}});localize();$('adaptive-workspace').hidden=false;}catch{failed=true;ctx=null;$('adaptive-status').classList.add('error');localize();}}
let previous=lang();new MutationObserver(()=>{if(lang()!==previous){previous=lang();localize();}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});init();
