"""Validate the generated exchange and review examples against the portable JSON Schema."""
import json
import subprocess
import sys
from pathlib import Path
from jsonschema import Draft202012Validator

ROOT=Path(__file__).resolve().parents[1]
if len(sys.argv)!=2:
    raise SystemExit('Usage: python scripts/validate_exchange_schema.py <build directory>')
schema=json.loads((ROOT/'standards/reasoning-exchange.schema.json').read_text(encoding='utf-8'))
Draft202012Validator.check_schema(schema)
validator=Draft202012Validator(schema)
output=subprocess.check_output(['node',str(ROOT/'scripts/evaluate_collaboration.mjs'),str(Path(sys.argv[1]).resolve()),'--samples'],cwd=ROOT,encoding='utf-8')
records=json.loads(output)
if not records or not any(r['kind']=='eqai_local_review_record' for r in records):
    raise AssertionError('Expected exchange and review samples')
for record in records:
    validator.validate(record)
    # Schema must reject forged execution authority at the top-level review or nested proof.
    bad=json.loads(json.dumps(record))
    if bad['kind']=='eqai_local_review_record': bad['execution_authorized']=True
    else: bad['result']['execution_authorized']=True
    if validator.is_valid(bad): raise AssertionError('Forged authority accepted')
print(f'PASS: exchange JSON Schema and forged-authority rejection ({len(records)} records).')
