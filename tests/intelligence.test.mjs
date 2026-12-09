import test from 'node:test';
import assert from 'node:assert/strict';
import {retrieve,explainDirect,QUERY_LIMIT,RESULT_LIMIT} from '../explorer/intelligence.mjs';
const n=(id,kind,label,ko,aliases=[],detail={},candidate=false)=>({id,kind,label,label_ko:ko,aliases,detail,candidate});
const edge=(source,target,predicate,verification,description,reference)=>({source,target,predicate,verification,description,reference});
const snapshot={ecosystem_version:'0.4.0',portal_commit:'a'.repeat(40),graph_sha256:'b'.repeat(64),nodes:[
  n('service:engine','service','PEQ Rule Engine','PEQ Rule Engine',[],{summary_ko:'규칙 기반 근거 검증'}),
  n('service:logos','service','LOGOS-01','LOGOS-01',[],{summary_ko:'기호 추론'},true),
  n('concept:evidence','concept','Evidence','근거',['원문 근거'],{definition_ko:'문서 위치 추적'}),
  n('concept:fact','concept','Fact','사실',[],{definition_ko:'근거가 있는 관찰 사실'}),
  n('agent:marie','agent','Marie','마리',[],{role:'진단 지원'}),
  n('domain:work','domain','Work','실무')],edges:[
  edge('service:engine','concept:evidence','illustrates','source_described','근거 개념 연결','https://example.com/source'),
  edge('service:engine','domain:work','belongs_to','classification','역할 분류','registry/services.json'),
  edge('service:logos','service:engine','extends','proposed','연계 후보',null)],documents:[
  {id:'charter',title:'헌장',title_en:'Charter',path:'CHARTER.md',sha256:'c'.repeat(64),text:'# Charter\r\n인간 검토가 필요하다.\r\n\r\n근거 원문은 보존한다.\r\nLOGOS-01은 후보이다.\r\n<script>raw text</script>'},
  {id:'other',title:'다른 문서',title_en:'Other',path:'OTHER.md',sha256:'d'.repeat(64),text:'인간\n검토'}]};
const find=(q,o={})=>retrieve(snapshot,q,o);
test('exact name ranks above description',()=>assert.equal(find('근거').results[0].id,'concept:evidence'));
test('English alias and Korean multiword',()=>assert.equal(find('원문 근거',{kind:'concept'}).results[0].id,'concept:evidence'));
test('NFKC and case normalization',()=>assert.equal(find('ＭＡＲＩＥ').results[0].id,'agent:marie'));
test('punctuation normalizes terms',()=>assert.equal(find('PEQ-Rule/Engine').results[0].id,'service:engine'));
test('all terms must match one record',()=>assert.equal(find('Marie LOGOS',{includeProposed:true}).status,'unknown'));
test('document citation is verbatim and one-based CRLF line',()=>{const r=find('인간 검토',{kind:'document'}).results[0];assert.equal(r.source.lineStart,2);assert.equal(r.source.lineEnd,2);assert.equal(r.source.quote,'인간 검토가 필요하다.');assert.equal(r.source.sha256,'c'.repeat(64));assert.equal(r.source.path,'CHARTER.md');});
test('no cross-line manufactured evidence',()=>assert.equal(find('인간 검토',{kind:'document'}).total,1));
test('candidate service excluded by default',()=>assert.equal(find('LOGOS',{kind:'service'}).status,'unknown'));
test('explicit candidate opt-in',()=>assert.equal(find('LOGOS',{kind:'service',includeProposed:true}).results[0].candidate,true));
test('candidate mentions in public docs remain searchable',()=>assert.equal(find('LOGOS',{kind:'document'}).results[0].id,'document:charter'));
test('proposed edge is excluded by default',()=>assert.equal(find('LOGOS PEQ',{kind:'relationship'}).status,'unknown'));
test('proposed edge retains verification and null reference',()=>{const r=find('LOGOS PEQ',{kind:'relationship',includeProposed:true}).results[0];assert.equal(r.edge.verification,'proposed');assert.equal(r.edge.reference,null);});
test('described edge preserves exact direction and reference',()=>{const r=find('PEQ Evidence',{kind:'relationship'}).results[0];assert.deepEqual(r.edge,snapshot.edges[0]);assert.equal(r.source.graphSha256,snapshot.graph_sha256);});
test('direct explanation never invents transitive relation',()=>assert.deepEqual(explainDirect(snapshot,'concept:evidence'),[snapshot.edges[0]]));
test('direct explanation excludes proposed and hidden node',()=>{assert.equal(explainDirect(snapshot,'service:engine').length,2);assert.deepEqual(explainDirect(snapshot,'service:logos'),[]);assert.equal(explainDirect(snapshot,'service:engine',{includeProposed:true}).length,3);});
test('empty and punctuation-only queries invalid',()=>{for(const q of ['', '  ', '...'])assert.equal(find(q).status,'invalid');});
test('oversized query invalid by code point',()=>assert.equal(find('가'.repeat(QUERY_LIMIT+1)).status,'invalid'));
test('too many distinct terms invalid',()=>assert.equal(find(Array.from({length:17},(_,i)=>'q'+i).join(' ')).status,'invalid'));
test('invalid options rejected',()=>{for(const o of [{kind:'invalid'},{limit:0},{limit:RESULT_LIMIT+1},{includeProposed:'false'}])assert.equal(find('근거',o).status,'invalid');});
test('unknown is not fabricated evidence',()=>{const r=find('zzq-notfound');assert.equal(r.status,'unknown');assert.deepEqual(r.results,[]);assert.equal(r.total,0);});
test('source record and version pinned',()=>{const r=find('PEQ Rule Engine');assert.equal(r.ecosystemVersion,'0.4.0');assert.equal(r.portalCommit,snapshot.portal_commit);assert.equal(r.results[0].source.path,'registry/services.json');assert.equal(r.results[0].source.recordId,'service:engine');});
test('limit is deterministic; total remains untruncated',()=>{const a=find('근거'),b=find('근거',{limit:1});assert.equal(b.results.length,1);assert.equal(b.total,a.total);assert.deepEqual(b.results,a.results.slice(0,1));});
test('raw markup is returned literally, never synthesized',()=>assert.equal(find('script raw text',{kind:'document'}).results[0].source.quote,'<script>raw text</script>'));
test('retrieval does not mutate snapshot',()=>{const before=JSON.stringify(snapshot);find('PEQ',{includeProposed:true});explainDirect(snapshot,'service:engine');assert.equal(JSON.stringify(snapshot),before);});
