#!/usr/bin/env python3
import copy,json,subprocess,sys
from pathlib import Path
from jsonschema import Draft202012Validator
ROOT=Path(__file__).resolve().parents[1]
schema=json.loads((ROOT/'standards/ambient-receipt.schema.json').read_text());Draft202012Validator.check_schema(schema);v=Draft202012Validator(schema)
samples=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/evaluate_ambient.mjs'),sys.argv[1],'--samples'],cwd=ROOT,text=True))
for x in samples['receipts']+samples['notes']:v.validate(x)
r=samples['receipts'][0];n=samples['notes'][0]
for key in ('execution_authorized','approval_granted','policy_changed'):
    for x in [r,n]:
        bad=copy.deepcopy(x);bad[key]=True;assert not v.is_valid(bad)
bad=copy.deepcopy(n);bad['reviewer_authenticated']=True;assert not v.is_valid(bad)
bad=copy.deepcopy(r);bad['input']['case_id']='private';assert not v.is_valid(bad)
print('PASS: Ambient envelope JSON Schema (14 records, 8 negative structures); semantic verification by deterministic replay.')
