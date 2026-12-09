// EQAI Exchange 1.0. Pure, deterministic operations over a previously verified local snapshot.
// Never trust a sender's proof, identity, review status, or execution permission.
import {reason,RULES,RULE_VERSION} from './reasoning.mjs';
export const EXCHANGE_VERSION='1.0';
export const MAX_PACKET_BYTES=16*1024;
export const DECISIONS=Object.freeze(['accept_metadata','request_revision','reject_metadata']);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,keys)=>object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const hash=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const id=x=>typeof x==='string'&&x.length<=160&&/^(agent|service|concept|domain):[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(x);
const bytes=x=>new TextEncoder().encode(x).length;
const versions=x=>typeof x==='string'&&/^\d+\.\d+\.\d+$/.test(x);
const modes=['public','review_required'];
const producerFormat=x=>x==='unattributed'||id(x)&&x.startsWith('agent:');
const producerKnown=(snapshot,p)=>p==='unattributed'||snapshot.nodes.some(n=>n.id===p&&n.kind==='agent'&&!n.candidate);
const queryKeys=['rule','subject','object','include_proposed'];
function validQuery(q){return exact(q,queryKeys)&&typeof q.rule==='string'&&RULES.some(r=>r.id===q.rule)&&id(q.subject)&&id(q.object)&&typeof q.include_proposed==='boolean';}
function pinned(ctx){const s=ctx?.snapshot;if(!object(s)||!hash(ctx.hash)||!hash(s.graph_sha256)||!versions(s.ecosystem_version)||!modes.includes(s.publication)||!Array.isArray(s.nodes)||!Array.isArray(s.edges)||typeof s.portal_commit!=='string'||!/^[0-9a-f]{40}$/.test(s.portal_commit))throw Error('verified_snapshot_required');return {ecosystem_version:s.ecosystem_version,graph_sha256:s.graph_sha256,snapshot_sha256:ctx.hash,portal_commit:s.portal_commit,publication:s.publication,rule_version:RULE_VERSION};}
// Compare only against expected shapes; no recursive traversal of arbitrary untrusted object trees.
function equal(expected,actual){if(expected===actual)return true;if(expected===null||typeof expected!=='object'||actual===null||typeof actual!=='object'||Array.isArray(expected)!==Array.isArray(actual))return false;const keys=Object.keys(expected);return Object.keys(actual).length===keys.length&&keys.every(k=>Object.hasOwn(actual,k)&&equal(expected[k],actual[k]));}
function encode(x){const raw=JSON.stringify(x);if(typeof raw!=='string'||bytes(raw)>MAX_PACKET_BYTES)throw Error('packet_too_large');return raw;}
export function parseExchange(text){if(typeof text!=='string'||bytes(text)>MAX_PACKET_BYTES)throw Error('packet_too_large_or_nontext');let p;try{p=JSON.parse(text);}catch{throw Error('invalid_json');}
 // JSON.parse accepts duplicate object keys. Reject ambiguity across client parsers.
 const stack=[];const token=/"(?:\\[\s\S]|[^"\\])*"|[{}\[\]:,]/g;let m;
 while((m=token.exec(text))){const v=m[0];if(v==='{'||v==='['){stack.push(v==='{'?new Set():null);if(stack.length>64)throw Error('packet_nesting_limit');}else if(v==='}'||v===']')stack.pop();else if(v[0]==='"'&&stack.at(-1) instanceof Set&&/^\s*:/.test(text.slice(token.lastIndex))){const key=JSON.parse(v),keys=stack.at(-1);if(keys.has(key))throw Error('duplicate_json_key');keys.add(key);}}
 return p;}
function shape(p){if(!exact(p,['schema_version','kind','producer','binding','query','result'])||p.schema_version!==EXCHANGE_VERSION||p.kind!=='eqai_reasoning_exchange'||!producerFormat(p.producer)||!validQuery(p.query)||!object(p.result))return false;const b=p.binding;return exact(b,['ecosystem_version','graph_sha256','snapshot_sha256','portal_commit','publication','rule_version'])&&versions(b.ecosystem_version)&&versions(b.rule_version)&&hash(b.graph_sha256)&&hash(b.snapshot_sha256)&&typeof b.portal_commit==='string'&&/^[0-9a-f]{40}$/.test(b.portal_commit)&&modes.includes(b.publication);}
export function createExchange(ctx,query,producer='unattributed'){
 const binding=pinned(ctx);if(!validQuery(query))throw Error('invalid_query');if(!producerFormat(producer)||!producerKnown(ctx.snapshot,producer))throw Error('invalid_producer');
 const result=reason(ctx.snapshot,query);if(!['supported','unknown'].includes(result.status))throw Error('invalid_reasoning_result');
 const packet={schema_version:EXCHANGE_VERSION,kind:'eqai_reasoning_exchange',producer,binding,query:{...query},result};encode(packet);return packet;
}
// Input to verification is parsed JSON, not arbitrary executable JavaScript. Callers must size-limit raw input first.
export function verifyExchange(ctx,packet){
 let binding;try{binding=pinned(ctx);}catch{return {status:'invalid',reason:'verified_snapshot_required',execution_authorized:false};}
 const response=(status,reason,extra={})=>({status,reason,...extra,producer_authenticated:false,execution_authorized:false});
 if(!shape(packet))return response('invalid','invalid_packet');
 if(!equal(binding,packet.binding))return response('incompatible','binding_mismatch');
 if(!producerKnown(ctx.snapshot,packet.producer))return response('invalid','unregistered_producer');
 const replay=reason(ctx.snapshot,packet.query);if(!['supported','unknown'].includes(replay.status))return response('invalid','invalid_reasoning_query');
 const claimed=['supported','unknown','invalid'].includes(packet.result.status)?packet.result.status:'unrecognized';
 if(!equal(replay,packet.result))return response('mismatch','replay_differs',{claimed_status:claimed,replay_status:replay.status});
 return response('verified',null,{producer:packet.producer,replay_status:replay.status,replay});
}
export function compareExchanges(ctx,left,right){
 const a=verifyExchange(ctx,left),b=verifyExchange(ctx,right);let status,reasonCode;
 if(a.status==='incompatible'||b.status==='incompatible'){status='incomparable';reasonCode='binding_mismatch';}
 else if(a.status==='invalid'||b.status==='invalid'){status='unverified';reasonCode='invalid_packet';}
 else if(!equal(left.query,right.query)){status='incomparable';reasonCode='query_or_scope_differs';}
 else if(a.status==='mismatch'||b.status==='mismatch'){status='discrepancy';reasonCode='at_least_one_replay_mismatch';}
 else {status='agreement';reasonCode='same_deterministic_replay';}
 // Never interpret UNKNOWN as a negative fact or different sender labels as independent agents.
 return {status,reason:reasonCode,left:{status:a.status,reason:a.reason,replay_status:a.replay_status??null},right:{status:b.status,reason:b.reason,replay_status:b.replay_status??null},independent_agents_verified:false,logical_contradiction_established:false,execution_authorized:false};
}
export function createReviewRecord(ctx,packet,decision){
 if(!DECISIONS.includes(decision))throw Error('invalid_decision');const check=verifyExchange(ctx,packet);if(check.status!=='verified')throw Error('verified_packet_required');
 // Reconstruct from trusted replay. This binds the record to the complete packet, not a mutable reference.
 const evidence=createExchange(ctx,packet.query,packet.producer);
 return {schema_version:EXCHANGE_VERSION,kind:'eqai_local_review_record',decision,review_status:'local_self_reported',reviewer_authenticated:false,execution_authorized:false,packet:evidence};
}
