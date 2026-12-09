#!/usr/bin/env python3
"""Validate local schemas and cross-references; no network calls."""
import json
import sys
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {'services':'registry/services.json', 'relationships':'registry/relationships.json',
           'agents':'registry/agents.json', 'repositories':'registry/repositories.json',
           'concepts':'ontology/concepts.json', 'semantic-links':'ontology/semantic-links.json',
           'graph':'graph/graph.json', 'synthetic-case':'evaluation/synthetic-cases/demo-01.json'}

def load(path):
    def no_duplicates(pairs):
        result = {}
        for k,v in pairs:
            if k in result:
                raise ValueError(f'duplicate JSON key: {k}')
            result[k] = v
        return result
    return json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=no_duplicates)

def check_unique(items, key, label, errors):
    seen=set()
    for item in items:
        value=key(item)
        if value in seen: errors.append(f'{label}: duplicate {value}')
        seen.add(value)
    return seen

def validate(root=ROOT):
    errors=[]
    data={}
    for name, file in SOURCES.items():
        try:
            schema=load(root/'schemas'/f'{name}.schema.json')
            Draft202012Validator.check_schema(schema)
            data[name]=load(root/file)
            validator=Draft202012Validator(schema,format_checker=FormatChecker())
            for err in validator.iter_errors(data[name]):
                errors.append(f'{file}:{"/".join(map(str, err.absolute_path))}: {err.message}')
        except Exception as exc:
            errors.append(f'{file}: {exc}')
    if errors: return errors
    services=data['services']['services']
    ids=check_unique(services,lambda x:x['id'],'services',errors)
    for s in services:
        p=s['provenance']
        candidate=s['catalog_section']=='candidate'
        if candidate != (s['status']=='proposed') or candidate != (p['type']=='candidate'):
            errors.append(f"{s['id']}: candidate status/provenance mismatch")
        if not candidate and (p['commit'] != data['services']['portal_commit'] or p['commit'] not in p['url']):
            errors.append(f"{s['id']}: portal provenance not pinned to baseline")
        if candidate and p['commit'] is not None:
            errors.append(f"{s['id']}: candidate must not claim portal source commit")
        if s['catalog_section']=='partner' and s['status']!='partner':
            errors.append(f"{s['id']}: partner status mismatch")
    relations=data['relationships']['relationships']
    check_unique(relations,lambda x:(x['source_id'],x['target_id'],x['type']),'relationships',errors)
    for r in relations:
        if r['source_id'] not in ids or r['target_id'] not in ids: errors.append(f'unknown relation endpoint: {r}')
        if r['source_id']==r['target_id']: errors.append(f'self relation: {r}')
        if r['verification']=='source_described' and not r['source_url']: errors.append('source-described relationship missing source')
    agents=data['agents']['agents']
    check_unique(agents,lambda x:x['id'],'agents',errors)
    for a in agents:
        for sid in a['service_ids']:
            if sid not in ids: errors.append(f"{a['id']}: unknown service {sid}")
    repos=data['repositories']['repositories']
    check_unique(repos,lambda x:x['id'],'repositories',errors)
    urls={r['url'] for r in repos}
    for s in services:
        if s['repository'] and s['repository'] not in urls: errors.append(f"{s['id']}: missing repository registry entry")
    check_unique(data['concepts']['concepts'],lambda x:x['id'],'concepts',errors)
    try:
        from .validate_knowledge import check_knowledge
    except ImportError:
        from validate_knowledge import check_knowledge
    check_knowledge(root, data, errors)
    return errors

if __name__=='__main__':
    errors=validate()
    if errors:
        print('\n'.join(errors),file=sys.stderr)
        sys.exit(1)
    print('PASS: 8 JSON schemas, registry and ontology references, graph reproducibility, synthetic evidence integrity.')
