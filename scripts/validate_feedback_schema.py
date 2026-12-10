import json
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
schema=json.loads((root/'standards/feedback.schema.json').read_text(encoding='utf-8'));Draft202012Validator.check_schema(schema);v=Draft202012Validator(schema)
b={'schema_version':'1.0','kind':'eqai_context_feedback','origin':'synthetic','binding':{'ecosystem_version':'0.9.0','policy_version':'1.0.0','graph_sha256':'a'*64,'snapshot_sha256':'b'*64,'portal_commit':'c'*40,'publication':'public'},'pairs':[{'context':{'schema_version':'1.0','event':'evidence_check','focus_id':None},'preferred_id':'service:peq-rule-engine','other_id':'service:marie-control','split':'train'}]}
assert v.is_valid(b)
for bad in [None,{}, {**b,'user':'private'}, {**b,'origin':'unknown'}, {**b,'pairs':b['pairs']*25}, {**b,'pairs':[{**b['pairs'][0],'split':'test'}]}, {**b,'binding':{**b['binding'],'snapshot_sha256':'bad'}}, {**b,'pairs':[{**b['pairs'][0],'execution_authorized':True}]}]:assert not v.is_valid(bad),bad
print('PASS: feedback JSON Schema (1 positive, 8 negative structures). Runtime checks membership, distinct services, duplicate contexts and binding.')
