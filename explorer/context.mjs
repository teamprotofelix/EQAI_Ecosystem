// Context Intelligence 1.0: explicitly selected, public-metadata-only scenarios.
// Profiles are editorial recommendation policies, NOT graph facts or observed events.
import {reason,RULE_VERSION} from './reasoning.mjs';
export const CONTEXT_VERSION='1.0';
export const POLICY_VERSION='1.0.0';
const freeze=x=>Object.freeze(x);
const profile=(id,domains,concepts,rule_order,preferred)=>freeze({id,domains:freeze(domains.map(x=>'domain:'+x)),concepts:freeze(concepts.map(x=>'concept:'+x)),rule_order:freeze(rule_order),preferred_services:freeze(preferred.map(x=>'service:'+x))});
export const PROFILES=freeze([
 profile('claim_review',['work','intelligence'],['claim-decomposition','fact','evidence','hitl'],['technology_concept','shared_domain','agent_domain','concept_ancestor'],['claimscheck','claims']),
 profile('prior_art_search',['work','intelligence'],['prior-art-search','hybrid-retrieval','evidence','provenance'],['technology_concept','shared_domain','agent_domain','concept_ancestor'],['search-agent']),
 profile('evidence_check',['knowledge','intelligence'],['evidence','fact','rule','source-document','provenance'],['technology_concept','shared_domain','agent_domain','concept_ancestor'],['peq-rule-engine','marie-control']),
 profile('quality_review',['work','knowledge'],['quality-assessment','hitl','review','unknown'],['agent_domain','technology_concept','shared_domain','concept_ancestor'],['quality','quri-reviewer','quri-checklist']),
 profile('learning_session',['learning'],['synthetic-case','evaluation','hitl'],['shared_domain','agent_domain','technology_concept','concept_ancestor'],['examination-quality-future','quri-checklist','arcade']),
 profile('research_exploration',['research','network'],['symbolic-reasoning','contextual-reasoning','neuro-symbolic-ai','evaluation'],['shared_domain','technology_concept','agent_domain','concept_ancestor'],['ai-spacetime-lab','markush-research','peq-rule-engine'])
]);
export const EVENTS=freeze(PROFILES.map(p=>p.id));
export const LIMITS=freeze({services:8,concepts:8,agents:3,rules:4});
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&x.length<=160&&/^(service|concept):[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(x);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const edgeKey=e=>JSON.stringify([e.source,e.predicate,e.target]);
const edgeCopy=e=>({source:e.source,target:e.target,predicate:e.predicate,verification:e.verification,description:e.description,reference:e.reference});
const sortEdges=es=>[...es].sort((a,b)=>cmp(edgeKey(a),edgeKey(b)));
const uniqEdges=es=>sortEdges([...new Map(es.map(e=>[edgeKey(e),edgeCopy(e)])).values()]);
export function validContext(c){return obj(c)&&Object.keys(c).length===3&&['schema_version','event','focus_id'].every(k=>Object.hasOwn(c,k))&&c.schema_version===CONTEXT_VERSION&&EVENTS.includes(c.event)&&(c.focus_id===null||id(c.focus_id));}
function invalid(reason){return {status:'invalid',reason,policy_version:POLICY_VERSION,execution_authorized:false,services:[],concepts:[],agents:[],rules:[]};}
// The caller must load and verify the immutable snapshot bytes before invoking this engine.
// This extra shape check fails closed on malformed graph data, not on mere absence of evidence.
function viewOf(ctx){const s=ctx?.snapshot;if(!obj(s)||!hex(ctx.hash)||!hex(s.graph_sha256)||s.schema_version!=='1.0'||!['public','review_required'].includes(s.publication)||typeof s.ecosystem_version!=='string'||!/^\d+\.\d+\.\d+$/.test(s.ecosystem_version)||typeof s.portal_commit!=='string'||!/^[a-f0-9]{40}$/.test(s.portal_commit)||!Array.isArray(s.nodes)||!Array.isArray(s.edges)||s.nodes.length>500||s.edges.length>2000)return null;
 const probe=reason(s,{rule:'agent_domain',subject:'agent:context-probe',object:'domain:context-probe',include_proposed:false});if(probe.status==='invalid')return null;
 if(s.nodes.some(n=>typeof n.label!=='string'||typeof n.label_ko!=='string'))return null;
 const nodes=new Map(s.nodes.filter(n=>!n.candidate).map(n=>[n.id,n]));const edges=sortEdges(s.edges.filter(e=>e.verification!=='proposed'&&nodes.has(e.source)&&nodes.has(e.target)));return {s,nodes,edges};}
const display=n=>({id:n.id,label:n.label,label_ko:n.label_ko});
function top(rows,n){return rows.sort((a,b)=>b.score-a.score||cmp(a.id,b.id)).slice(0,n);}
// Rule previews are metadata-only applicability checks, bounded to selected recommendation endpoints.
function ruleSuggestions(s,p,services,concepts,agents){const out=[];const attempts={shared_domain:[],technology_concept:[],agent_domain:[],concept_ancestor:[]};
 const ss=services.slice(0,4),cc=concepts.slice(0,5);for(let i=0;i<ss.length;i++)for(let j=i+1;j<ss.length;j++)attempts.shared_domain.push([ss[i].id,ss[j].id]);
 for(const a of ss)for(const b of cc)attempts.technology_concept.push([a.id,b.id]);
 for(const a of agents)for(const b of p.domains)attempts.agent_domain.push([a.id,b]);
 for(const a of cc)for(const b of cc)if(a.id!==b.id)attempts.concept_ancestor.push([a.id,b.id]);
 for(const rule of p.rule_order){for(const [subject,object] of attempts[rule]){const query={rule,subject,object,include_proposed:false};const preview=reason(s,query);if(preview.status==='supported'){out.push({rule,query,preview});break;}}}return out.slice(0,LIMITS.rules);}
export function recommendContext(ctx,context){if(!validContext(context))return invalid('invalid_context');const v=viewOf(ctx);if(!v)return invalid('invalid_snapshot');const {s,nodes,edges}=v,p=PROFILES.find(x=>x.id===context.event);if(p.domains.some(x=>nodes.get(x)?.kind!=='domain')||p.concepts.some(x=>nodes.get(x)?.kind!=='concept'))return invalid('profile_reference_missing');
 const focus=context.focus_id===null?null:nodes.get(context.focus_id);if(context.focus_id!==null&&(!focus||!['service','concept'].includes(focus.kind)))return invalid('focus_unavailable');
 const services=[];for(const n of nodes.values()){if(n.kind!=='service')continue;
 const domain=edges.filter(e=>e.source===n.id&&e.predicate==='belongs_to'&&e.verification==='classification'&&p.domains.includes(e.target));
 const topics=edges.filter(e=>e.source===n.id&&e.predicate==='illustrates'&&e.verification==='source_described'&&p.concepts.includes(e.target));
 const focusLinks=focus?edges.filter(e=>focus.kind==='concept'?e.source===n.id&&e.target===focus.id&&e.predicate==='illustrates'&&e.verification==='source_described':((e.source===n.id&&e.target===focus.id)||(e.target===n.id&&e.source===focus.id))&&e.predicate==='uses'&&e.verification==='source_described'):[];
 const selected=focus?.id===n.id,primary=topics.some(e=>e.target===p.concepts[0]),preferred=p.preferred_services.includes(n.id);const grounded=domain.length*2+topics.length*4+(primary?12:0)+focusLinks.length*8+(selected?12:0);if(!grounded)continue;const score=grounded+(preferred?6:0);
 services.push({...display(n),score,signals:{domain_matches:domain.length,topic_matches:topics.length,primary_topic:primary,editorial_preference:preferred,focus_links:focusLinks.length,selected_focus:selected},evidence:uniqEdges([...domain,...topics,...focusLinks]),portal_display:n.detail?.display_label??null,live_availability:'not_checked',access_authorized:false});}
 const recommended=top(services,LIMITS.services),serviceIds=new Set(recommended.map(n=>n.id));
 const concepts=[];for(const n of nodes.values()){if(n.kind!=='concept')continue;const seeded=p.concepts.includes(n.id),selected=focus?.id===n.id;const links=edges.filter(e=>e.target===n.id&&serviceIds.has(e.source)&&e.predicate==='illustrates'&&e.verification==='source_described');const score=(seeded?6:0)+(selected?12:0)+links.length*2;if(score)concepts.push({...display(n),score,signals:{profile_topic:seeded,selected_focus:selected,linked_services:links.length},evidence:uniqEdges(links)});}
 const agents=[];for(const n of nodes.values()){if(n.kind!=='agent')continue;const links=edges.filter(e=>e.source===n.id&&serviceIds.has(e.target)&&e.predicate==='associated_with'&&e.verification==='classification');if(links.length)agents.push({...display(n),score:links.reduce((sum,e)=>sum+recommended.find(x=>x.id===e.target).score,0),evidence:uniqEdges(links),conceptual_role_only:true,execution_authorized:false});}
 const c=top(concepts,LIMITS.concepts),a=top(agents,LIMITS.agents),rules=ruleSuggestions(s,p,recommended,c,a);
 return {schema_version:CONTEXT_VERSION,policy_version:POLICY_VERSION,rule_version:RULE_VERSION,status:recommended.length?'matched':'unknown',reason:recommended.length?null:'no_service_recommendation',binding:{ecosystem_version:s.ecosystem_version,graph_sha256:s.graph_sha256,snapshot_sha256:ctx.hash,portal_commit:s.portal_commit,publication:s.publication},context:{...context},scope:'registered_metadata_only',profile:{event:p.id,domains:[...p.domains],concepts:[...p.concepts],rule_order:[...p.rule_order],preferred_services:[...p.preferred_services]},services:recommended,concepts:c,agents:a,rules,limits:{...LIMITS},human_review_required:true,review_status:'not_reviewed',execution_authorized:false};
}
