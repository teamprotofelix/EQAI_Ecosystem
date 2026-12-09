// Run the same retrieval engine as the Explorer against a generated snapshot.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {retrieve} from '../explorer/intelligence.mjs';
const [snapshotPath,queryPath='evaluation/search-queries.json']=process.argv.slice(2);
if(!snapshotPath)throw Error('Usage: node scripts/evaluate_search.mjs <snapshot.json> [query-set.json]');
const snapshot=JSON.parse(fs.readFileSync(snapshotPath,'utf8'));
const set=JSON.parse(fs.readFileSync(queryPath,'utf8'));
assert.equal(set.schema_version,'1.0');assert.ok(Array.isArray(set.cases)&&set.cases.length);
let positives=0,negatives=0,hits=0,rr=0,abstained=0,passed=0;
const ids=new Set(),nodes=new Map(snapshot.nodes.map(n=>[n.id,n]));
for(const c of set.cases){
  assert.ok(typeof c.id==='string'&&!ids.has(c.id));ids.add(c.id);
  assert.ok(typeof c.query==='string'&&Object.hasOwn(c,'expected'));
  const options={kind:c.kind??'all',includeProposed:c.include_proposed??false};
  const r=retrieve(snapshot,c.query,options);assert.notEqual(r.status,'invalid',c.id);
  // Exact citation fidelity and scope checks on every returned result, not just gold hits.
  for(const row of r.results){
    if(row.kind==='document'){
      const d=snapshot.documents.find(x=>x.id===row.documentId);assert.ok(d,c.id);
      assert.equal(row.source.path,d.path,c.id);assert.equal(row.source.sha256,d.sha256,c.id);
      assert.equal(row.source.lineStart,row.source.lineEnd,c.id);
      assert.equal(row.source.quote,d.text.split(/\r\n|\n|\r/)[row.source.lineStart-1],c.id);
    }else if(row.kind==='relationship'){
      const e=snapshot.edges.find(e=>e.source===row.edge.source&&e.target===row.edge.target&&e.predicate===row.edge.predicate);assert.deepEqual(row.edge,e,c.id);
      if(!options.includeProposed){assert.notEqual(e.verification,'proposed',c.id);assert.ok(!nodes.get(e.source).candidate&&!nodes.get(e.target).candidate,c.id);}
    }else {assert.ok(nodes.has(row.nodeId),c.id);if(!options.includeProposed)assert.equal(nodes.get(row.nodeId).candidate,false,c.id);}
  }
  let pass,rank=null;
  if(c.expected===null){negatives++;pass=r.status==='unknown';if(pass)abstained++;}
  else {assert.ok(typeof c.expected==='string'&&Number.isInteger(c.max_rank)&&c.max_rank>=1&&c.max_rank<=20,c.id);positives++;const pos=r.results.findIndex(x=>x.id===c.expected);rank=pos<0?null:pos+1;if(rank!==null){rr+=1/rank;if(rank<=5)hits++;}pass=rank!==null&&rank<=c.max_rank;}
  if(pass)passed++;
  console.log(`${pass?'PASS':'FAIL'} ${c.id}: ${c.expected===null?r.status:rank??'missing'} (${c.query})`);
}
const result={search_version:'1.0',ecosystem_version:snapshot.ecosystem_version,cases:set.cases.length,passed,positive_cases:positives,hit_at_5:positives?hits/positives:null,mrr_at_20:positives?rr/positives:null,negative_cases:negatives,correct_abstentions:abstained};
console.log(JSON.stringify(result,null,2));if(passed!==set.cases.length)process.exitCode=1;
