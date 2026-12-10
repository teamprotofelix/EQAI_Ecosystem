#!/usr/bin/env python3
"""Build a review or public static Explorer from the local, versioned metadata.
No network calls, credentials, deployment, or whole-repository copies.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ('index.html', 'styles.css', 'app.mjs', 'model.mjs', 'intelligence.mjs', 'preferences.mjs', 'preferences.css', 'reasoning.html', 'reasoning.mjs', 'reasoning-ui.mjs', 'reasoning.css', 'collaboration.html', 'collaboration.mjs', 'collaboration-ui.mjs', 'collaboration.css', 'context.html', 'context.mjs', 'context-ui.mjs', 'context.css', 'adaptive.html', 'adaptive.mjs', 'adaptive-ui.mjs', 'adaptive.css', 'ambient.html', 'ambient.mjs', 'ambient-ui.mjs', 'ambient.css')
DOCS = (
    ('vision', '생태계 비전', 'Vision', 'VISION.md'),
    ('charter', '생태계 헌장', 'Charter', 'CHARTER.md'),
    ('principles', '설계 원칙', 'Principles', 'PRINCIPLES.md'),
    ('roadmap', '발전 로드맵', 'Roadmap', 'ROADMAP.md'),
    ('architecture', '생태계 아키텍처', 'Architecture', 'architecture/ecosystem-overview.md'),
    ('ontology', '온톨로지', 'Ontology', 'ontology/README.md'),
    ('graph', '지식 그래프 규격', 'Knowledge graph', 'graph/README.md'),
    ('evidence', '가상 근거 계약', 'Evidence contract', 'standards/fact-rule-evidence.md'),
    ('governance', '정보 분류와 보안', 'Data classification', 'governance/data-classification.md'),
)
OUTPUTS = set(ASSETS) | {'snapshot.json', 'manifest.json'}
KIND_SOURCE = {'agent':'registry/agents.json','service':'registry/services.json','concept':'ontology/concepts.json','domain':'README.md'}
VERIFICATIONS = {'classification', 'source_described', 'proposed'}
ID = re.compile(r'^(agent|service|concept|domain):[a-z][a-z0-9]*(?:-[a-z0-9]+)*$')

def read_bytes(root, path):
    root = root.resolve()
    p = root/path
    if p.is_symlink() or not p.resolve().is_relative_to(root) or not p.is_file():
        raise ValueError(f'Invalid source path: {path}')
    return p.read_bytes()


def load(root, path):
    def pairs(items):
        out = {}
        for k, v in items:
            if k in out: raise ValueError(f'Duplicate JSON key: {k}')
            out[k] = v
        return out
    return json.loads(read_bytes(root, path).decode('utf-8'), object_pairs_hook=pairs)


def encoded(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False)+'\n').encode('utf-8')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def safe_https(value):
    if not isinstance(value, str) or any(c.isspace() or ord(c)<32 for c in value) or '\\' in value:
        raise ValueError('Invalid service URL')
    u = urlsplit(value)
    if u.scheme != 'https' or not u.hostname or u.username is not None or u.password is not None:
        raise ValueError('Service URL must be credential-free HTTPS')
    return value


def unique(rows, prefix):
    result = {}
    for row in rows:
        id_ = prefix+row['id']
        if id_ in result: raise ValueError(f'Duplicate ID: {id_}')
        result[id_] = row
    return result


PUBLIC_POLICY = 'explorer/publication.json'
PUBLIC_INPUTS = tuple(sorted({'VERSION', 'graph/graph.json', 'registry/services.json',
    'ontology/concepts.json', 'registry/agents.json', *(path for _,_,_,path in DOCS),
    *('explorer/'+name for name in ASSETS)}))


def blob_sha256(raw):
    # SHA-256 Git blob object hash, independent of the local repository format.
    return sha(f'blob {len(raw)}\0'.encode('ascii')+raw)


def publication_policy(root):
    return {'schema_version':'1.0', 'ecosystem_version':read_bytes(root,'VERSION').decode().strip(),
            'inputs':{p:blob_sha256(read_bytes(root,p)) for p in PUBLIC_INPUTS}}


def verify_publication(root):
    actual=publication_policy(root)
    if load(root,PUBLIC_POLICY)!=actual:
        raise ValueError('Public input hashes differ from publication.json; review the changes and regenerate the policy in a PR')


def snapshot(root=ROOT, publication='review_required'):
    if publication not in {'review_required','public'}: raise ValueError('Invalid publication mode')
    if publication=='public': verify_publication(root)
    version=read_bytes(root, 'VERSION').decode().strip()
    g=load(root, 'graph/graph.json'); s=load(root,'registry/services.json')
    c=load(root,'ontology/concepts.json'); a=load(root,'registry/agents.json')
    if not re.fullmatch(r'\d+\.\d+\.\d+',version) or g['ecosystem_version']!=version or g['schema_version']!='1.0' or g['portal_commit']!=s['portal_commit']:
        raise ValueError('Graph, registry, version mismatch')
    if not re.fullmatch(r'[0-9a-f]{40}',g['portal_commit']): raise ValueError('Invalid portal commit')
    metadata={'service':unique(s['services'],'service:'),'concept':unique(c['concepts'],'concept:'),'agent':unique(a['agents'],'agent:')}
    nodes=[]; seen=set()
    for n in g['nodes']:
        id_=n['id']; kind=n['kind']
        if not ID.fullmatch(id_) or id_.split(':')[0]!=kind or id_ in seen or n['source']!=KIND_SOURCE[kind] or type(n['candidate']) is not bool:
            raise ValueError(f'Invalid graph node {id_}')
        seen.add(id_)
        item={k:n[k] for k in ('id','kind','label','label_ko','aliases','candidate')}
        if kind=='service':
            m=metadata[kind][id_]
            if n['candidate']!=(m['catalog_section']=='candidate'): raise ValueError('Candidate mismatch')
            item['detail']={k:m[k] for k in ('catalog_section','display_label','summary_ko','access','runtime_health','implementation_version','domains')}
            item['detail']['url']=safe_https(m['url'])
            # Deliberately omit repository URLs and arbitrary metadata fields.
        elif kind=='concept':
            m=metadata[kind][id_];item['detail']={k:m[k] for k in ('definition_ko','scope_ko','reference')}
        elif kind=='agent':
            m=metadata[kind][id_];item['detail']={k:m[k] for k in ('role','verification')};item['detail']['execution_authorized']=False
        else: item['detail']={}
        if kind!='service' and n['candidate']: raise ValueError('Non-service candidate')
        nodes.append(item)
    for kind, rows in metadata.items():
        if set(rows)!={n['id'] for n in nodes if n['kind']==kind}: raise ValueError(f'{kind} graph/registry coverage mismatch')
    candidates={n['id'] for n in nodes if n['candidate']};edges=[];triples=set()
    for e in g['edges']:
        key=(e['source'],e['target'],e['predicate'])
        if key in triples or key[0]==key[1] or not set(key[:2])<=seen or e['verification'] not in VERIFICATIONS:
            raise ValueError('Invalid graph edge')
        if candidates.intersection(key[:2]) and e['verification']!='proposed': raise ValueError('Candidate edge must be proposed')
        triples.add(key);edges.append({k:e[k] for k in ('source','target','predicate','verification','description','reference')})
    documents=[]
    for id_,ko,en,path in DOCS:
        raw=read_bytes(root,path)
        if len(raw)>100_000: raise ValueError(f'Document too large: {path}')
        documents.append(dict(id=id_,title=ko,title_en=en,path=path,sha256=sha(raw),text=raw.decode('utf-8')))
    return dict(schema_version='1.0',ecosystem_version=version,portal_commit=g['portal_commit'],snapshot_date=s['snapshot_date'],graph_sha256=sha(read_bytes(root,'graph/graph.json')),nodes=nodes,edges=edges,documents=documents,publication=publication)


def build(root, output, publication='review_required'):
    root=root.resolve(); output=Path(output).absolute()
    if output.is_symlink() or any(p.is_symlink() for p in output.parents): raise ValueError('Symlink output path is not supported')
    output=output.resolve()
    # Only a dedicated build directory inside the repository, or a separate external directory.
    if output==root or root.is_relative_to(output) or (output.is_relative_to(root) and not output.is_relative_to(root/'.build')):
        raise ValueError('Choose .build/explorer or a separate output directory')
    if output==root/'.build': raise ValueError('Choose a child directory of .build')
    if output.exists() and (not output.is_dir() or any(p.name not in OUTPUTS or p.is_symlink() or not p.is_file() for p in output.iterdir())):
        raise ValueError('Output directory contains unrelated files')
    data=snapshot(root,publication); payload=encoded(data)
    manifest=encoded(dict(schema_version='1.0',ecosystem_version=data['ecosystem_version'],portal_commit=data['portal_commit'],snapshot_sha256=sha(payload),publication=publication))
    assets={name:read_bytes(root,'explorer/'+name) for name in ASSETS}
    output.mkdir(parents=True,exist_ok=True)
    for name, raw in {**assets,'snapshot.json':payload,'manifest.json':manifest}.items():
        (output/name).write_bytes(raw)
    return data


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--output',type=Path,default=ROOT/'.build/explorer')
    mode=p.add_mutually_exclusive_group()
    mode.add_argument('--public',action='store_true',help='Build public snapshot; require reviewed input policy')
    mode.add_argument('--refresh-public-policy',action='store_true',help='Write candidate input hashes for manual PR review; does not approve or deploy')
    a=p.parse_args()
    try:
        if a.refresh_public_policy:
            # Validate metadata first, then generate a review candidate. Never run this in deployment CI.
            snapshot(ROOT)
            path=ROOT/PUBLIC_POLICY
            if path.is_symlink(): raise ValueError('Symlink policy path')
            path.write_bytes(encoded(publication_policy(ROOT)))
            print('Candidate publication.json generated; maintainer PR review required.')
            return
        data=build(ROOT,a.output,'public' if a.public else 'review_required')
    except (ValueError,KeyError,TypeError,OSError) as exc:p.exit(1,f'Explorer build failed: {exc}\n')
    print(f"Built {data['publication']} Explorer {data['ecosystem_version']}: {len(data['nodes'])} nodes, {len(data['edges'])} edges, {len(data['documents'])} documents.")

if __name__=='__main__':main()
