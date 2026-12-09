// Pure, read-only graph operations. A path is explanatory, not executable.
export const KINDS = {domain:'영역',service:'서비스',concept:'개념',agent:'에이전트'};
export const VERIFY = {classification:'설계 분류',source_described:'출처 기술',proposed:'연계 제안'};
export const PREDICATES = {associated_with:'역할 연결',may_use:'활용 가능',is_a:'상위 개념',references:'참조',requires:'요구',combines:'결합',supports:'지원',belongs_to:'영역 분류',illustrates:'개념 연결',informs:'개선 참고',collaborates_with:'협력 소개',provides:'제공 후보',extends:'확장',uses:'사용 기술'};
export function scope(snapshot, includeProposed=false, verification='all') {
  const nodes=snapshot.nodes.filter(n=>includeProposed || !n.candidate);
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const scopedEdges=snapshot.edges.filter(e=>byId.has(e.source)&&byId.has(e.target)&&(includeProposed||e.verification!=='proposed'));
  const edges=scopedEdges.filter(e=>verification==='all'||e.verification===verification);
  return {nodes,edges,byId,domainEdges:scopedEdges.filter(e=>e.predicate==='belongs_to')};
}
const norm = x => String(x??'').normalize('NFKC').toLowerCase();
export function matches(values, text) {
  const hay=norm(values.join(' '));return norm(text).trim().split(/\s+/).filter(Boolean).every(t=>hay.includes(t));
}
export function searchNodes(view, {text='',kind='all',domain='all'}={}) {
  const domainMembers=new Set(view.domainEdges.filter(e=>e.target===domain).map(e=>e.source));
  return view.nodes.filter(n=>(kind==='all'||n.kind===kind)&&(domain==='all'||n.id===domain||domainMembers.has(n.id))&&matches([n.id,n.label,n.label_ko,...n.aliases,n.detail?.summary_ko,n.detail?.definition_ko,n.detail?.role],text));
}
export function neighbors(view,id) {
  if (!view.byId.has(id)) return [];
  return view.edges.filter(e=>e.source===id||e.target===id).map(e=>({node:view.byId.get(e.source===id?e.target:e.source),edge:e,direction:e.source===id?'out':'in'}));
}
export function shortestPath(view,start,end) {
  if (!view.byId.has(start)||!view.byId.has(end))return null;
  const previous=new Map([[start,null]]), queue=[start];
  const adj=new Map(view.nodes.map(n=>[n.id,[]]));
  for(const e of view.edges){adj.get(e.source).push([e.target,e]);adj.get(e.target).push([e.source,e]);}
  for(let i=0;i<queue.length&&!previous.has(end);i++)for(const [id,edge] of adj.get(queue[i]))if(!previous.has(id)){previous.set(id,{from:queue[i],to:id,edge});queue.push(id);}
  if(!previous.has(end))return null;
  const steps=[];for(let n=end;n!==start;){const s=previous.get(n);steps.push(s);n=s.from;}
  return {nodes:[start,...steps.reverse().map(s=>s.to)],steps};
}
export function searchDocs(docs,text=''){return docs.filter(d=>matches([d.title,d.title_en,d.path,d.text],text));}
export function safeExternal(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!/[\s\\]/.test(value)?u.href:null;}catch{return null;}}
export function checkSnapshot(m,s){
  if(m.schema_version!=='1.0'||s.schema_version!=='1.0'||m.ecosystem_version!==s.ecosystem_version||m.portal_commit!==s.portal_commit||!['review_required','public'].includes(m.publication)||m.publication!==s.publication||!Array.isArray(s.nodes)||!Array.isArray(s.edges)||!Array.isArray(s.documents))throw Error('스냅샷 버전 또는 형식 불일치');
  const ids=new Set();for(const n of s.nodes){if(ids.has(n.id)||!Object.hasOwn(KINDS,n.kind)||!n.id.startsWith(n.kind+':')||typeof n.candidate!=='boolean'||!Array.isArray(n.aliases))throw Error('노드 형식 오류');ids.add(n.id);}
  const candidates=new Set(s.nodes.filter(n=>n.candidate).map(n=>n.id)),keys=new Set();
  for(const e of s.edges){const k=JSON.stringify([e.source,e.target,e.predicate]);if(keys.has(k)||e.source===e.target||!ids.has(e.source)||!ids.has(e.target)||!Object.hasOwn(VERIFY,e.verification)||((candidates.has(e.source)||candidates.has(e.target))&&e.verification!=='proposed'))throw Error('관계 무결성 오류');keys.add(k);}
  return s;
}
