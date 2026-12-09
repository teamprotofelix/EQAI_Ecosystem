// Bounded, deterministic inference over registered graph metadata. No writes or LLM.
export const RULE_VERSION='1.0.0';
export const MAX_DEPTH=8,MAX_PROOFS=8;
const freeze=x=>Object.freeze(x);
export const RULES=freeze([
 freeze({id:'shared_domain',subjectKind:'service',objectKind:'service',conclusion:'shares_registered_domain',premises:'belongs_to(A,D) ∧ belongs_to(B,D)',description:'Two distinct services have a common registered domain.'}),
 freeze({id:'technology_concept',subjectKind:'service',objectKind:'concept',conclusion:'indirect_metadata_association',premises:'uses(A,B) ∧ illustrates(B,C)',description:'A source-described technology link and its concept illustration form an indirect metadata association, not a new usage or capability claim.'}),
 freeze({id:'concept_ancestor',subjectKind:'concept',objectKind:'concept',conclusion:'registered_ancestor',premises:'is_a(A,B₁) ∧ … ∧ is_a(Bₙ,C)',description:'A directed is_a chain reaches the target within eight edges. Proposed ontology links require opt-in.'}),
 freeze({id:'agent_domain',subjectKind:'agent',objectKind:'domain',conclusion:'indirect_role_domain',premises:'associated_with(A,S) ∧ belongs_to(S,D)',description:'A conceptual agent role links to a service classified in the target domain. No execution permission is inferred.'})
]);
const compare=(a,b)=>a<b?-1:a>b?1:0;
const key=e=>JSON.stringify([e.source,e.predicate,e.target]);
const proofKey=p=>JSON.stringify(p.map(key));
const allowed=(e,p,v)=>e.predicate===p&&(e.verification===v||e.verification==='proposed');
const knownKinds=new Set(['agent','service','domain','concept']);
const verification=new Set(['classification','source_described','proposed']);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function validateGraph(s){
 if(!object(s)||s.schema_version!=='1.0'||typeof s.ecosystem_version!=='string'||!/^\d+\.\d+\.\d+$/.test(s.ecosystem_version)||!Array.isArray(s.nodes)||!Array.isArray(s.edges)||s.nodes.length>500||s.edges.length>2000)throw Error('invalid_graph');
 const nodes=new Map(),seen=new Set();
 for(const n of s.nodes){if(!object(n)||!knownKinds.has(n.kind)||typeof n.id!=='string'||!new RegExp('^'+n.kind+':[a-z][a-z0-9]*(?:-[a-z0-9]+)*$').test(n.id)||nodes.has(n.id)||typeof n.candidate!=='boolean'||(n.candidate&&n.kind!=='service'))throw Error('invalid_node');nodes.set(n.id,n);}
 for(const e of s.edges){if(!object(e)||!nodes.has(e.source)||!nodes.has(e.target)||e.source===e.target||typeof e.predicate!=='string'||!verification.has(e.verification)||typeof e.description!=='string'||!(e.reference===null||typeof e.reference==='string')||seen.has(key(e))||((nodes.get(e.source).candidate||nodes.get(e.target).candidate)&&e.verification!=='proposed'))throw Error('invalid_edge');seen.add(key(e));}
 return nodes;
}
function invalid(reason){return {schema_version:'1.0',rule_version:RULE_VERSION,status:'invalid',reason,proofs:[],review_status:'not_reviewed',execution_authorized:false};}
function edgeCopy(e){return {source:e.source,target:e.target,predicate:e.predicate,verification:e.verification,description:e.description,reference:e.reference};}
// Fixed rule definitions are code-reviewed; user cannot supply predicates, rule code or facts.
export function reason(snapshot,query){
 if(!object(query)||Object.keys(query).some(k=>!['rule','subject','object','include_proposed'].includes(k))||!['rule','subject','object'].every(k=>typeof query[k]==='string'&&query[k].length>0&&query[k].length<=160)||('include_proposed' in query&&typeof query.include_proposed!=='boolean'))return invalid('invalid_query');
 const rule=RULES.find(r=>r.id===query.rule);if(!rule)return invalid('unknown_rule');
 let nodes;try{nodes=validateGraph(snapshot);}catch{return invalid('invalid_graph');}
 const {subject:a,object:b}=query,include=query.include_proposed===true;
 const base={schema_version:'1.0',rule_version:RULE_VERSION,ecosystem_version:snapshot.ecosystem_version,graph_sha256:snapshot.graph_sha256??null,portal_commit:snapshot.portal_commit??null,rule:rule.id,query:{subject:a,object:b,include_proposed:include},conclusion:null,proofs:[],review_status:'not_reviewed',execution_authorized:false};
 const unknown=reason=>({...base,status:'unknown',reason});
 if(!nodes.has(a)||!nodes.has(b))return unknown('unregistered_node');
 if(nodes.get(a).kind!==rule.subjectKind||nodes.get(b).kind!==rule.objectKind||a===b)return {...invalid('endpoint_type_or_identity'),...base,status:'invalid',reason:'endpoint_type_or_identity'};
 if(!include&&(nodes.get(a).candidate||nodes.get(b).candidate))return unknown('outside_scope');
 const edges=snapshot.edges.filter(e=>(include||e.verification!=='proposed')&&(include||!nodes.get(e.source).candidate&&!nodes.get(e.target).candidate)).slice().sort((a,b)=>compare(key(a),key(b)));
 const kind=id=>nodes.get(id).kind;
 const out=(id,p,v)=>edges.filter(e=>e.source===id&&allowed(e,p,v));
 const proofs=[];
 if(rule.id==='shared_domain'){
   for(const x of out(a,'belongs_to','classification'))if(kind(x.target)==='domain')for(const y of out(b,'belongs_to','classification'))if(x.target===y.target)proofs.push([x,y]);
 }else if(rule.id==='technology_concept'){
   for(const x of out(a,'uses','source_described'))if(kind(x.target)==='service')for(const y of out(x.target,'illustrates','source_described'))if(y.target===b)proofs.push([x,y]);
 }else if(rule.id==='agent_domain'){
   for(const x of out(a,'associated_with','classification'))if(kind(x.target)==='service')for(const y of out(x.target,'belongs_to','classification'))if(y.target===b)proofs.push([x,y]);
 }else{
   // Directed BFS, at most eight edges; visited IDs prevent cycles and shortest proof is stable.
   // Prefer a proof without proposed premises when possible, even with explicit opt-in.
   for(const allowProposed of include?[false,true]:[false]){
     const queue=[{id:a,path:[]}],visited=new Set([a]);let hit=null;
     for(let i=0;i<queue.length&&!hit;i++){
       const {id,path}=queue[i];if(path.length>=MAX_DEPTH)continue;
       for(const e of out(id,'is_a','classification')){if(kind(e.target)!=='concept'||(!allowProposed&&e.verification==='proposed')||visited.has(e.target))continue;const next=[...path,e];if(e.target===b){hit=next;break;}visited.add(e.target);queue.push({id:e.target,path:next});}
     }
     if(hit){proofs.push(hit);break;}
   }
 }
 if(!proofs.length)return unknown('no_rule_witness_within_scope');
 const unique=[...new Map(proofs.map(p=>[proofKey(p),p])).values()].sort((x,y)=>Number(x.some(e=>e.verification==='proposed'))-Number(y.some(e=>e.verification==='proposed'))||x.length-y.length||compare(proofKey(x),proofKey(y)));
 const chosen=unique.slice(0,MAX_PROOFS).map(p=>({status:p.some(e=>e.verification==='proposed')?'proposed':'registered_metadata',premises:p.map(edgeCopy)}));
 return {...base,status:'supported',reason:null,conclusion:{subject:a,predicate:rule.conclusion,object:b,verification:chosen[0].status},proofs:chosen,proofs_truncated:unique.length>MAX_PROOFS};
}
