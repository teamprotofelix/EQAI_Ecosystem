import {checkSnapshot} from './model.mjs';
import {createExchange,parseExchange,verifyExchange,compareExchanges,createReviewRecord,MAX_PACKET_BYTES} from './collaboration.mjs';
const $=id=>document.getElementById(id);
const labels=`back|← 지식 지도|← Knowledge map|← 知識マップ
title|지식 협력 및 증명 재검증|Collaboration and proof replay|知識協力と証明の再検証
intro|교환 패킷을 불러와 동일한 지식 스냅샷으로 재검증하고 비교합니다.|Import exchange packets, replay against the same knowledge snapshot, and compare.|交換パケットを読み込み、同じ知識スナップショットで再検証して比較します。
loading|스냅샷 검증 중…|Verifying snapshot…|スナップショット検証中…
ready|스냅샷 SHA-256 일치|Snapshot SHA-256 matches|スナップショットSHA-256一致
error|스냅샷 검증 실패|Snapshot verification failed|スナップショット検証失敗
boundary|로컬 파일만 사용합니다. 발신자·검토자는 인증되지 않으며, 실제 에이전트 간 통신이나 실행 권한을 제공하지 않습니다. 실제 사건·개인정보를 넣지 마세요.|Local files only. Sender and reviewer labels are unauthenticated. No live agent communication or execution authority. Do not include private cases or personal data.|ローカルファイルのみ。送信者・レビュー者は未認証です。実際のエージェント通信・実行権限は提供しません。個人情報や非公開事例を入力しないでください。
create|지식 추론에서 패킷 만들기 →|Create a packet in Knowledge Reasoning →|知識推論でパケットを作成 →
demo|동일 질의 예제 두 개 불러오기|Load two example packets for the same query|同じクエリの例を二つ読み込む
left|교환 패킷 A|Exchange packet A|交換パケットA
right|교환 패킷 B|Exchange packet B|交換パケットB
file|JSON 파일 선택 (최대 16 KiB)|Choose JSON file (max 16 KiB)|JSONファイル選択（最大16 KiB）
clear|지우기|Clear|クリア
proof|재현된 원본 증명|Replayed source proof|再現した原証明
download|검증된 패킷 다운로드|Download verified packet|検証済みパケットをダウンロード
comparison|교차 검증 결과|Cross-check result|相互検証結果
notnegation|UNKNOWN은 부정이 아닙니다. 동일 스냅샷·규칙·질의·범위에서만 비교합니다. 동일한 결과는 독립적인 에이전트의 합의를 입증하지 않습니다.|UNKNOWN is not negation. Compare only identical snapshot, rule, query and scope. Matching results do not prove independent agent consensus.|UNKNOWNは否定ではありません。同じスナップショット・規則・クエリ・範囲のみ比較します。一致は独立エージェントの合意を証明しません。
review|인간 검토 기록 (로컬)|Human review record (local)|人間レビュー記録（ローカル）
reviewnote|재검증된 패킷만 검토 기록에 포함할 수 있습니다. 이 기록은 본인이 표시한 의견이며, 인증된 승인이나 실행 허가는 아닙니다.|Only verified packets can be included. This is a self-reported opinion, not authenticated approval or execution permission.|再検証済みパケットのみ記録できます。自己申告の意見であり、認証済み承認や実行許可ではありません。
reviewpacket|검토할 패킷|Packet to review|レビューするパケット
decision|검토 의견|Review decision|レビュー意見
choose|선택하세요|Choose a decision|選択してください
accept|재현 결과 수용|Accept replayed result|再現結果を受容
revise|재검토 요청|Request revision|再検討を要求
reject|재현 결과 거부|Reject replayed result|再現結果を拒否
reviewexport|검토 기록 JSON 다운로드|Download review record JSON|レビュー記録JSONをダウンロード
empty|파일을 선택하세요.|Choose a file.|ファイルを選択してください。
reading|읽는 중…|Reading…|読み込み中…
invalid_file|JSON 형식 또는 크기 제한 오류|Invalid JSON or size limit|JSON形式またはサイズ制限エラー
verified|VERIFIED · 증명 재현 일치|VERIFIED · Replay matches|VERIFIED · 再現一致
mismatch|MISMATCH · 재현 결과 불일치|MISMATCH · Replay differs|MISMATCH · 再現不一致
incompatible|INCOMPATIBLE · 버전·해시·공개 범위 불일치|INCOMPATIBLE · Binding mismatch|INCOMPATIBLE · 版・ハッシュ・公開範囲不一致
invalid|INVALID · 교환 규격 또는 질의 오류|INVALID · Packet or query invalid|INVALID · パケットまたはクエリ無効
agreement|AGREEMENT · 동일한 재현 결과|AGREEMENT · Same replay|AGREEMENT · 同一の再現結果
discrepancy|DISCREPANCY · 동일 질의에서 하나 이상 재현 불일치|DISCREPANCY · At least one replay differs for the same query|DISCREPANCY · 同一クエリで再現不一致あり
incomparable|INCOMPARABLE · 비교 조건 불일치|INCOMPARABLE · Different comparison conditions|INCOMPARABLE · 比較条件不一致
unverified|UNVERIFIED · 유효한 비교 불가|UNVERIFIED · Cannot validate comparison|UNVERIFIED · 比較を検証できません
needtwo|두 패킷을 불러오세요.|Load two packets.|二つのパケットを読み込んでください。
producer|발신자 표시 (미인증)|Sender label (unauthenticated)|送信者表示（未認証）
replay|재현 상태|Replay status|再現状態
claimed|제출 상태|Claimed status|提出状態`;
const dict=new Map(labels.split('\n').map(s=>{const [k,...v]=s.split('|');return [k,v];}));
const lang=()=>Math.max(0,['ko','en','ja'].indexOf(document.documentElement.lang));const t=k=>dict.get(k)?.[lang()]??k;
let ctx=null,failed=false;
const slots={a:{packet:null,check:null,error:null,reading:false,serial:0},b:{packet:null,check:null,error:null,reading:false,serial:0}};
function download(name,value){const u=URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function render(){for(const el of document.querySelectorAll('[data-msg]'))el.textContent=t(el.dataset.msg);if(failed){$('collab-status').textContent=t('error');return;}if(!ctx)return;$('collab-status').textContent=`${t('ready')} · v${ctx.snapshot.ecosystem_version} · ${ctx.snapshot.publication}`;
 for(const k of ['a','b']){const slot=slots[k],c=slot.check,el=$('check-'+k);el.dataset.status=c?.status??'';el.textContent=slot.reading?t('reading'):slot.error?t(slot.error):c?[t(c.status),c.reason,c.producer?`${t('producer')}: ${c.producer}`:null,c.claimed_status?`${t('claimed')}: ${c.claimed_status}`:null,c.replay_status?`${t('replay')}: ${c.replay_status}`:null].filter(Boolean).join('\n'):t('empty');$('proof-'+k).textContent=c?.status==='verified'?JSON.stringify(c.replay,null,2):'';$('download-'+k).disabled=c?.status!=='verified';}
 const out=$('comparison'),a=slots.a,b=slots.b;const comparison=a.check&&b.check?compareExchanges(ctx,a.packet,b.packet):null;out.dataset.status=comparison?.status??'';out.textContent=comparison?`${t(comparison.status)}\n${comparison.reason}`:t('needtwo');
 $('review-export').disabled=slots[$('review-slot').value]?.check?.status!=='verified'||!$('decision').value;
}
function setSlot(k,packet){const slot=slots[k];slot.serial++;slot.packet=packet;slot.check=verifyExchange(ctx,packet);slot.error=null;slot.reading=false;$('decision').value='';render();}
function clear(k,resetInput=true){const slot=slots[k];slot.serial++;slot.packet=null;slot.check=null;slot.error=null;slot.reading=false;if(resetInput)$('packet-'+k).value='';$('decision').value='';render();}
async function read(k,file){const slot=slots[k];clear(k,false);if(!file)return;const serial=slot.serial;slot.reading=true;render();try{if(file.size>MAX_PACKET_BYTES)throw Error('size');const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());const packet=parseExchange(raw);if(slot.serial!==serial)return;setSlot(k,packet);}catch{if(slot.serial!==serial)return;slot.reading=false;slot.error='invalid_file';render();}}
async function fetchLocal(path){const r=await fetch(path,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('fetch');return r;}
async function init(){try{const [m,s]=await Promise.all([fetchLocal('manifest.json'),fetchLocal('snapshot.json')]);const manifest=await m.json(),raw=await s.arrayBuffer();const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==manifest.snapshot_sha256)throw Error('hash');const snapshot=checkSnapshot(manifest,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));if(snapshot.ecosystem_version!=='0.9.0')throw Error('version');ctx={snapshot,hash};$('version').textContent='v'+snapshot.ecosystem_version;
 for(const k of ['a','b']){$('packet-'+k).addEventListener('change',e=>read(k,e.target.files[0]));$('clear-'+k).addEventListener('click',()=>clear(k));$('download-'+k).addEventListener('click',()=>{const p=slots[k].packet;if(slots[k].check?.status==='verified')download(`eqai-exchange-${k}.json`,createExchange(ctx,p.query,p.producer));});}
 $('collab-demo').addEventListener('click',()=>{clear('a');clear('b');const q={rule:'technology_concept',subject:'service:marie-control',object:'concept:evidence',include_proposed:false};setSlot('a',createExchange(ctx,q,'agent:marie'));setSlot('b',createExchange(ctx,q,'agent:quri'));});
 $('review-slot').addEventListener('change',()=>{$('decision').value='';render();});$('decision').addEventListener('change',render);$('review-export').addEventListener('click',()=>{const slot=slots[$('review-slot').value];if(slot?.check?.status==='verified'&&$('decision').value)download('eqai-local-review.json',createReviewRecord(ctx,slot.packet,$('decision').value));});render();$('collab-workspace').hidden=false;
 }catch{ctx=null;failed=true;$('collab-status').classList.add('error');render();}}
let previous=lang();new MutationObserver(()=>{if(lang()!==previous){previous=lang();render();}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});init();
