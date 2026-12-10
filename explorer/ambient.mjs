// Ambient 1.0: explicit, offline, read-only orchestration over a verified snapshot.
import {recommendContext,validContext,EVENTS,POLICY_VERSION} from './context.mjs';
import {retrieve,SEARCH_VERSION} from './intelligence.mjs';
import {RULE_VERSION} from './reasoning.mjs';
import {createExchange,verifyExchange,EXCHANGE_VERSION} from './collaboration.mjs';
import {adaptiveBinding,analyzeFeedback,ADAPTIVE_VERSION} from './adaptive.mjs';
export const AMBIENT_VERSION='1.0.0',RECEIPT_VERSION='1.0',MAX_RECEIPT_BYTES=24*1024;
export const DECISIONS=Object.freeze(['acknowledge_metadata','request_more_evidence','reject_suggestion']);
export {EVENTS};
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>obj(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
// Expected-shape comparison: no traversal of extra untrusted fields.
function equal(a,b){if(a===b)return true;if(a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const ks=Object.keys(a);return Object.keys(b).length===ks.length&&ks.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));}
function binding(ctx){return {...adaptiveBinding(ctx),ambient_version:AMBIENT_VERSION,search_version:SEARCH_VERSION,rule_version:RULE_VERSION,exchange_version:EXCHANGE_VERSION,adaptive_version:ADAPTIVE_VERSION};}
const denied={execution_authorized:false,approval_granted:false,policy_changed:false};
const invalid=reason=>({status:'invalid',reason,...denied});
export function parseAmbient(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_RECEIPT_BYTES)throw Error('ambient_size_limit');const parsed=JSON.parse(text);
 // Reject duplicate keys and deeply nested JSON, as in the exchange parser.
 const stack=[],token=/"(?:\\[\s\S]|[^"\\])*"|[{}\[\]:,]/g;let m;
 while((m=token.exec(text))){const v=m[0];if(v==='{'||v==='['){stack.push(v==='{'?new Set():null);if(stack.length>64)throw Error('ambient_nesting_limit');}else if(v==='}'||v===']')stack.pop();else if(v[0]==='"'&&stack.at(-1) instanceof Set&&/^\s*:/.test(text.slice(token.lastIndex))){const key=JSON.parse(v),keys=stack.at(-1);if(keys.has(key))throw Error('duplicate_json_key');keys.add(key);}}
 return parsed; }
function bounded(x){if(new TextEncoder().encode(JSON.stringify(x)).length>MAX_RECEIPT_BYTES)throw Error('ambient_size_limit');return x;}
// The caller verifies actual snapshot bytes and manifest before invoking any operation.
// The workflow takes no arbitrary free-text queries, real case records, or executable commands.
export function runAmbient(ctx,input){try{
 if(!exact(input,['context','feedback'])||!validContext(input.context)||!(input.feedback===null||obj(input.feedback)))return invalid('invalid_ambient_input');
 const pin=binding(ctx),context={schema_version:'1.0',event:input.context.event,focus_id:input.context.focus_id};
 const rec=recommendContext(ctx,context);if(rec.status==='invalid')return invalid(rec.reason);
 let feedback=null,adaptation={status:'skipped',reason:'no_feedback'};
 if(input.feedback!==null){const a=analyzeFeedback(ctx,input.feedback);if(a.status==='invalid')return invalid(a.reason);feedback=a.feedback;adaptation={status:a.status,origin:a.feedback.origin,proposal:a.proposal,training:a.training,holdout:a.holdout,human_review_required:true,policy_changed:false,execution_authorized:false};}
 // Reuse the existing search engine with a registered concept name. Preserve original match fields and source.
 const selected=rec.concepts.find(n=>n.id===context.focus_id)??rec.concepts[0];let evidence={status:'skipped',reason:'no_concept'};
 if(selected){const result=retrieve(ctx.snapshot,selected.label,{kind:'concept',includeProposed:false,limit:3});if(result.status==='invalid')return invalid('invalid_evidence_search');evidence={concept_id:selected.id,query:selected.label,result};}
 let proof={status:'skipped',reason:'no_supported_rule'};
 if(rec.rules.length){const query=rec.rules[0].query;if(query.include_proposed!==false)return invalid('unexpected_proposed_scope');const packet=createExchange(ctx,query);const replay=verifyExchange(ctx,packet);if(replay.status!=='verified'||replay.replay_status!=='supported'||!equal(rec.rules[0].preview,replay.replay))return invalid('proof_replay_failed');proof={status:'verified',packet,replay_status:replay.replay_status,producer_authenticated:false,independent_agents_verified:false};}
 // Compact receipt: the selected proof is complete; recommendations carry exact graph edges.
 // Adaptive metrics are advisory only and never feed back into the current ranking.
 const edges=[],edgeIndexes=new Map();const compact=rows=>rows.map(({evidence,...n})=>({...n,evidence:evidence.map(e=>{const key=JSON.stringify([e.source,e.predicate,e.target]);if(!edgeIndexes.has(key)){edgeIndexes.set(key,edges.length);edges.push(e);}return edgeIndexes.get(key);})}));
 const recommendations={status:rec.status,policy_version:POLICY_VERSION,services:compact(rec.services),concepts:compact(rec.concepts),agents:compact(rec.agents),edges};
 const receipt={schema_version:RECEIPT_VERSION,kind:'eqai_ambient_receipt',binding:pin,input:{context,feedback},status:rec.status,scope:'registered_metadata_only',stages:{context:recommendations,evidence,proof,adaptation},human_review_required:true,review_status:'not_reviewed',...denied};
 return bounded(receipt);
 }catch(e){return invalid(e.message==='ambient_size_limit'?'ambient_size_limit':'ambient_processing_failed');}}
export function replayAmbient(ctx,receipt){try{if(!obj(receipt)||receipt.kind!=='eqai_ambient_receipt'||receipt.schema_version!==RECEIPT_VERSION)return invalid('invalid_receipt');const pin=binding(ctx);if(!equal(pin,receipt.binding))return {status:'incompatible',reason:'binding_mismatch',...denied};const replay=runAmbient(ctx,receipt.input);if(replay.status==='invalid')return replay;return equal(replay,receipt)?{status:'verified',reason:null,...denied}:{status:'mismatch',reason:'replay_differs',...denied};}catch{return invalid('invalid_receipt');}}
export function createAmbientReview(ctx,receipt,decision){if(!DECISIONS.includes(decision))throw Error('invalid_decision');if(replayAmbient(ctx,receipt).status!=='verified')throw Error('verified_receipt_required');return {schema_version:'1.0',kind:'eqai_ambient_review',decision,reviewer_authenticated:false,review_status:'local_self_reported',...denied,receipt:runAmbient(ctx,receipt.input)};}
