#!/usr/bin/env python3
"""Deterministic local graph generation; source metadata, never runtime permissions."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOMAINS = {'work': ('Work', '실무'), 'knowledge': ('Knowledge', '지식'),
           'intelligence': ('Intelligence', '지능'), 'research': ('Research', '연구'),
           'learning': ('Learning', '교육'), 'network': ('Network', '협력')}

def build(root=ROOT):
    def load(p):
        return json.loads((root/p).read_text(encoding='utf-8'))
    services = load('registry/services.json')
    nodes, edges = [], []
    def node(id, kind, label, ko, aliases, candidate, source):
        nodes.append(dict(id=id, kind=kind, label=label, label_ko=ko,
                          aliases=aliases, candidate=candidate, source=source))
    def edge(source, target, predicate, verification, description, reference):
        edges.append(dict(source=source, target=target, predicate=predicate,
                          verification=verification, description=description, reference=reference))
    candidates = {'service:'+s['id'] for s in services['services'] if s['catalog_section']=='candidate'}
    for k,(en,ko) in DOMAINS.items():
        node('domain:'+k,'domain',en,ko,[],False,'README.md')
    for s in services['services']:
        sid='service:'+s['id']; candidate=sid in candidates
        node(sid,'service',s['name']['en'],s['name']['ko'],[],candidate,'registry/services.json')
        for d in s['domains']:
            edge(sid,'domain:'+d,'belongs_to','proposed' if candidate else 'classification','생태계 역할 분류','registry/services.json')
    for c in load('ontology/concepts.json')['concepts']:
        node('concept:'+c['id'],'concept',c['label'],c['label_ko'],c['aliases'],False,'ontology/concepts.json')
    for a in load('registry/agents.json')['agents']:
        aid='agent:'+a['id'];node(aid,'agent',a['name'],a['name'],[],False,'registry/agents.json')
        for sid in a['service_ids']:
            target='service:'+sid
            edge(aid,target,'associated_with','proposed' if target in candidates or a['verification']=='proposed' else 'classification','개념적 에이전트 역할 연결','registry/agents.json')
    for r in load('registry/relationships.json')['relationships']:
        edge('service:'+r['source_id'],'service:'+r['target_id'],r['type'],r['verification'],r['description'],r['source_url'])
    for r in load('ontology/semantic-links.json')['links']:
        edge(**r)
    return dict(schema_version='1.0',ecosystem_version=(root/'VERSION').read_text().strip(),
                portal_commit=services['portal_commit'],nodes=sorted(nodes,key=lambda n:n['id']),
                edges=sorted(edges,key=lambda e:(e['source'],e['target'],e['predicate'])))

def render(root=ROOT):
    return json.dumps(build(root),ensure_ascii=False,indent=2)+'\n'

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');a=p.parse_args()
    out=ROOT/'graph/graph.json';expected=render()
    if a.check:
        if not out.exists() or out.read_text(encoding='utf-8')!=expected:
            raise SystemExit('FAIL: graph stale; run python scripts/build_graph.py')
        print('PASS: generated graph matches sources')
    else:
        out.parent.mkdir(exist_ok=True);out.write_text(expected,encoding='utf-8');print('Generated graph/graph.json')
