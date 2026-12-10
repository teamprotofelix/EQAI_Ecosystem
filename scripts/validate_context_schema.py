"""Structural validation of the finite context contract; runtime membership is separate."""
import json
from pathlib import Path
from jsonschema import Draft202012Validator
ROOT=Path(__file__).resolve().parents[1]
schema=json.loads((ROOT/'standards/work-context.schema.json').read_text(encoding='utf-8'))
Draft202012Validator.check_schema(schema)
v=Draft202012Validator(schema)
cases=json.loads((ROOT/'evaluation/context-queries.json').read_text(encoding='utf-8'))['cases']
for c in cases:
    expected=c.get('reason')!='invalid_context'
    assert v.is_valid(c['context'])==expected,c['id']
for x in [None,{},[],{'schema_version':'1.0','event':'claim_review','focus_id':'agent:marie'},{'schema_version':'1.0','event':'claim_review','focus_id':'service:claims','execution_authorized':True}]:
    assert not v.is_valid(x),x
print(f'PASS: work context JSON Schema ({len(cases)} regression inputs and 5 negative structures).')
