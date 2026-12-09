"""Cross-reference and synthetic evidence validation, after schema checks."""
from pathlib import Path
import hashlib
from collections import defaultdict, deque


def check_knowledge(root, data, errors):
    concepts=data['concepts']['concepts']; services=data['services']['services']
    concept_ids={'concept:'+c['id'] for c in concepts}
    service_ids={'service:'+s['id'] for s in services}
    candidate_ids={'service:'+s['id'] for s in services if s['catalog_section']=='candidate'}
    service_source={ 'service:'+s['id']:s['provenance']['url'] for s in services }
    root=root.resolve()
    for c in concepts:
        ref=(root/c['reference']).resolve()
        if not ref.is_relative_to(root) or not ref.is_file():errors.append(f"concept {c['id']}: invalid reference")
    seen=set();parents=defaultdict(list);indegree={n:0 for n in concept_ids}
    for r in data['semantic-links']['links']:
        a,b,p=r['source'],r['target'],r['predicate'];key=(a,b,p)
        if key in seen:errors.append(f'duplicate semantic link: {key}')
        seen.add(key)
        if a==b:errors.append(f'self semantic link: {key}')
        valid=(a in service_ids and b in concept_ids) if p=='illustrates' else (a in concept_ids and b in concept_ids)
        if not valid:errors.append(f'invalid semantic endpoints: {key}')
        if r['verification']=='source_described':
            if p!='illustrates' or a in candidate_ids or r['reference']!=service_source.get(a):errors.append(f'invalid source-described semantic link: {key}')
        elif r['reference'] is not None:errors.append(f'proposed semantic link must have null source: {key}')
        if p=='is_a' and valid:parents[a].append(b);indegree[b]+=1
    queue=deque(n for n,v in indegree.items() if v==0);visited=0
    while queue:
        a=queue.popleft();visited+=1
        for b in parents[a]:
            indegree[b]-=1
            if indegree[b]==0:queue.append(b)
    if visited!=len(indegree):errors.append('ontology is_a cycle')
    for r in data['relationships']['relationships']:
        a,b='service:'+r['source_id'],'service:'+r['target_id']
        if r['verification']=='source_described':
            if a in candidate_ids or b in candidate_ids or r['source_url'] not in {service_source.get(a),service_source.get(b)}:errors.append('invalid source-described service relationship')
        elif r['source_url'] is not None:errors.append('proposed service relationship must have null source')
    for a in data['agents']['agents']:
        if a['verification']=='source_described' and any('service:'+s in candidate_ids for s in a['service_ids']):errors.append('source-described agent references candidate')
    graph=data['graph']; ids=set()
    for n in graph['nodes']:
        if n['id'] in ids:errors.append('duplicate graph node: '+n['id'])
        ids.add(n['id'])
        if not n['id'].startswith(n['kind']+':'):errors.append('graph namespace mismatch')
        if n['candidate']!=(n['id'] in candidate_ids):errors.append('graph candidate mismatch')
    seen=set()
    for e in graph['edges']:
        k=(e['source'],e['target'],e['predicate'])
        if k in seen:errors.append('duplicate graph edge')
        seen.add(k)
        if e['source'] not in ids or e['target'] not in ids:errors.append('missing graph endpoint')
        if candidate_ids.intersection(k[:2]) and e['verification']!='proposed':errors.append('candidate graph edge not proposed')
    # The actual graph must equal a fresh derivation, not merely be schema-valid.
    try:
        from .build_graph import build
    except ImportError:
        from build_graph import build
    try:
        if graph!=build(root):errors.append('graph is stale or not reproducible')
    except (ValueError,KeyError,OSError) as exc:errors.append(f'graph derivation failed: {exc}')
    check_synthetic(data['synthetic-case'],errors)


def check_synthetic(case,errors):
    def index(key):
        result={}
        for x in case[key]:
            if x['id'] in result:errors.append(f'duplicate synthetic {key} ID: {x["id"]}')
            result[x['id']]=x
        return result
    docs=index('documents'); facts=index('facts'); evidence=index('evidence'); rules=index('rules'); findings=index('findings')
    for d in docs.values():
        if hashlib.sha256(d['text'].encode('utf-8')).hexdigest()!=d['sha256']:errors.append('synthetic document hash mismatch')
    for e in evidence.values():
        d=docs.get(e['document_id'])
        if not d or not 0<=e['start']<e['end']<=len(d['text']) or d['text'][e['start']:e['end']]!=e['quote']:
            errors.append('synthetic evidence span/quote mismatch')
    for f in facts.values():
        if any(e not in evidence for e in f['evidence_ids']):errors.append('synthetic fact missing evidence')
        if f['state']=='observed' and not f['evidence_ids']:errors.append('observed fact without evidence')
    for r in rules.values():
        if any(f not in facts for f in r['required_fact_ids']):errors.append('synthetic rule missing fact')
    for x in findings.values():
        r=rules.get(x['rule_id']);fs=set(x['fact_ids']);es=set(x['evidence_ids'])
        if not r or r['version']!=x['rule_version']:errors.append('synthetic finding rule/version mismatch')
        if not fs<=facts.keys() or not es<=evidence.keys():errors.append('synthetic finding missing fact/evidence')
        linked={e for f in fs if f in facts for e in facts[f]['evidence_ids']}
        if es!=linked:errors.append('synthetic finding evidence not equal to fact evidence')
        if r and fs!=set(r['required_fact_ids']):errors.append('synthetic finding facts do not match rule requirements')
        if x['state']=='supported':
            if not r or not fs or not es or any(f not in facts or facts[f]['state']!='observed' or not facts[f]['evidence_ids'] for f in fs):errors.append('supported synthetic finding lacks observed evidence')
            if x['reason'] is not None:errors.append('supported synthetic finding has uncertainty reason')
        elif not x['reason'] or not x['reason'].strip():errors.append('UNKNOWN finding lacks reason')
