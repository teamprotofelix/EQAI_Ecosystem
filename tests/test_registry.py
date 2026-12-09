import json
import shutil
import tempfile
import unittest
from pathlib import Path
from scripts.validate import ROOT, validate
from scripts.render_catalog import render

class RegistryTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.root=Path(self.temp.name)/'repo'
        shutil.copytree(ROOT,self.root,ignore=shutil.ignore_patterns('__pycache__','.venv','.git'))
    def tearDown(self): self.temp.cleanup()
    def mutate(self,path,fn):
        p=self.root/path
        d=json.loads(p.read_text(encoding='utf-8')); fn(d)
        p.write_text(json.dumps(d,ensure_ascii=False),encoding='utf-8')
    def test_valid(self): self.assertEqual(validate(self.root),[])
    def test_duplicate_service(self):
        self.mutate('registry/services.json',lambda d:d['services'].append(d['services'][0]))
        self.assertTrue(any('duplicate' in x for x in validate(self.root)))
    def test_missing_relation_endpoint(self):
        self.mutate('registry/relationships.json',lambda d:d['relationships'][0].update(target_id='nonexistent'))
        self.assertTrue(any('unknown relation endpoint' in x for x in validate(self.root)))
    def test_invalid_status(self):
        self.mutate('registry/services.json',lambda d:d['services'][0].update(status='guessed'))
        self.assertTrue(validate(self.root))
    def test_candidate_misrepresentation(self):
        self.mutate('registry/services.json',lambda d:d['services'][-1].update(status='live'))
        self.assertTrue(any('candidate' in x for x in validate(self.root)))
    def test_unpinned_provenance(self):
        self.mutate('registry/services.json',lambda d:d['services'][0]['provenance'].update(commit='0'*40))
        self.assertTrue(any('not pinned' in x for x in validate(self.root)))
    def test_agent_execution_denied(self):
        self.mutate('registry/agents.json',lambda d:d['agents'][0].update(execution_authorized=True))
        self.assertTrue(validate(self.root))
    def test_catalog_is_current(self):
        self.assertEqual(render(self.root),(self.root/'services/CATALOG.md').read_text(encoding='utf-8'))
    def test_catalog_detects_stale_metadata(self):
        self.mutate('registry/services.json',lambda d:d['services'][0].update(display_label='변경'))
        self.assertNotEqual(render(self.root),(self.root/'services/CATALOG.md').read_text(encoding='utf-8'))
    def test_initial_snapshot_counts(self):
        data=json.loads((ROOT/'registry/services.json').read_text(encoding='utf-8'))
        from collections import Counter
        if data['portal_commit'] != 'e8cfa52d1c2abeddd592f2ff8f0573716c59f74d':
            self.skipTest('baseline changed; add updated inventory assertions in the registry PR')
        self.assertEqual(Counter(s['catalog_section'] for s in data['services']),{'service':20,'research':6,'partner':3,'candidate':1})
        self.assertEqual({s['id'] for s in data['services'] if s['status']=='paused'},{'notice','trademarkbot'})

if __name__=='__main__': unittest.main()
