// Deterministic evidence retrieval; no LLM, inferred facts, or remote requests.
import {scope} from './model.mjs';
export const QUERY_LIMIT=160;
export const RESULT_LIMIT=20;
export const SEARCH_VERSION='1.0';
const SOURCES={service:'registry/services.json',concept:'ontology/concepts.json',agent:'registry/agents.json',domain:'README.md'};
const compare=(a,b)=>a<b?-1:a>b?1:0;
const norm=x=>String(x??'').normalize('NFKC').toLowerCase();
const tokens=x=>norm(x).match(/[\p{L}\p{N}]+/gu)??[];
const phrase=x=>tokens(x).join(' ');
const field=(name,value,weight)=>({name,value:String(value??''),weight});
const resultSort=(a,b)=>b.score-a.score||compare(a.id,b.id);
function rank(fields,terms,query){
  const prepared=fields.filter(f=>f.value).map(f=>({...f,norm:phrase(f.value)}));
  if(!terms.every(t=>prepared.some(f=>f.norm.includes(t))))return null;
  const matched=prepared.filter(f=>terms.some(t=>f.norm.includes(t)));
  let score=terms.reduce((sum,t)=>sum+Math.max(...matched.filter(f=>f.norm.includes(t)).map(f=>f.weight)),0);
  score+=Math.max(0,...matched.map(f=>f.norm===query?f.weight*4:f.norm.includes(query)?f.weight*2:0));
  return {score,matched:matched.map(({name,value})=>({name,value}))};
}
function nodeFields(n){
  const d=n.detail??{};
  return [field('한글 이름',n.label_ko,18),field('영문 이름',n.label,18),...n.aliases.map(a=>field('별칭',a,17)),field('ID',n.id,10),field('서비스 설명',d.summary_ko,6),field('개념 정의',d.definition_ko,7),field('적용 범위',d.scope_ko,4),field('에이전트 역할',d.role,6)];
}
function edgeId(e){return JSON.stringify([e.source,e.target,e.predicate]);}
function edgeFields(e,from,to){return [field('출발 노드',from.label_ko,5),field('출발 노드 영문',from.label,5),field('도착 노드',to.label_ko,5),field('도착 노드 영문',to.label,5),field('출발 ID',from.id,3),field('도착 ID',to.id,3),field('관계 유형',e.predicate,6),field('관계 설명',e.description,5)];}
function docResult(d,terms,q){
  const lines=d.text.split(/\r\n|\n|\r/);let best=null;
  // Exact one-line passages. Do not assemble a quote from unrelated lines.
  for(let i=0;i<lines.length;i++){
    if(!lines[i].trim())continue;
    const r=rank([field('원문',lines[i],5)],terms,q);if(!r)continue;
    const titleBoost=[d.title,d.title_en].some(t=>phrase(t)===q)?12:0;
    const result={id:'document:'+d.id,kind:'document',documentId:d.id,title:d.title,score:r.score+titleBoost,matched:r.matched,source:{path:d.path,sha256:d.sha256,lineStart:i+1,lineEnd:i+1,quote:lines[i]}};
    if(!best||result.score>best.score)best=result;
  }
  return best;
}
export function retrieve(snapshot,query,{includeProposed=false,kind='all',limit=RESULT_LIMIT}={}){
  if(typeof query!=='string'||[...query].length>QUERY_LIMIT)return {status:'invalid',reason:'query_length',results:[]};
  if(!['all','service','concept','agent','domain','relationship','document'].includes(kind)||typeof includeProposed!=='boolean'||!Number.isInteger(limit)||limit<1||limit>RESULT_LIMIT)return {status:'invalid',reason:'options',results:[]};
  const terms=[...new Set(tokens(query))],q=phrase(query);
  if(!terms.length||terms.length>16)return {status:'invalid',reason:'query_terms',results:[]};
  const view=scope(snapshot,includeProposed),results=[];
  for(const n of view.nodes){if(kind!=='all'&&kind!==n.kind)continue;const r=rank(nodeFields(n),terms,q);if(!r)continue;
    results.push({id:n.id,kind:n.kind,nodeId:n.id,title:n.label_ko||n.label,candidate:n.candidate,...r,source:{path:SOURCES[n.kind],recordId:n.id,portalCommit:snapshot.portal_commit}});
  }
  if(kind==='all'||kind==='relationship')for(const e of view.edges){const from=view.byId.get(e.source),to=view.byId.get(e.target);const r=rank(edgeFields(e,from,to),terms,q);if(!r)continue;
    results.push({id:'relationship:'+edgeId(e),kind:'relationship',title:`${from.label_ko} → ${to.label_ko}`,nodeId:e.source,...r,edge:{source:e.source,target:e.target,predicate:e.predicate,verification:e.verification,description:e.description,reference:e.reference},source:{path:'graph/graph.json',recordId:edgeId(e),reference:e.reference,graphSha256:snapshot.graph_sha256,portalCommit:snapshot.portal_commit}});
  }
  if(kind==='all'||kind==='document')for(const d of snapshot.documents){const r=docResult(d,terms,q);if(r)results.push(r);}
  results.sort(resultSort);
  return {schemaVersion:SEARCH_VERSION,ecosystemVersion:snapshot.ecosystem_version,portalCommit:snapshot.portal_commit,includeProposed,kind,status:results.length?'matched':'unknown',total:results.length,results:results.slice(0,limit)};
}
// Direct registered relations only. No transitive or legal conclusion is asserted.
export function explainDirect(snapshot,nodeId,{includeProposed=false}={}){
  const view=scope(snapshot,includeProposed);if(!view.byId.has(nodeId))return [];
  return view.edges.filter(e=>e.source===nodeId||e.target===nodeId).map(e=>({source:e.source,target:e.target,predicate:e.predicate,verification:e.verification,description:e.description,reference:e.reference})).sort((a,b)=>compare(edgeId(a),edgeId(b)));
}
