import copy
import json
import shutil
import tempfile
import unittest
from pathlib import Path
from scripts.build_graph import ROOT,build,render
from scripts.query_graph import query
from scripts.validate import validate

class KnowledgeTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)/'repo'
        shutil.copytree(ROOT,self.root,ignore=shutil.ignore_patterns('__pycache__','.git','.venv'))
    def mutate(self,file,fn,rebuild=False):
        p=self.root/file;d=json.loads(p.read_text(encoding='utf-8'));fn(d);p.write_text(json.dumps(d,ensure_ascii=False),encoding='utf-8')
        if rebuild:(self.root/'graph/graph.json').write_text(render(self.root),encoding='utf-8')
    def errors(self,needle):
        self.assertTrue(any(needle in e for e in validate(self.root)),validate(self.root))
    def test_reproducible_graph(self):
        self.assertEqual(render(self.root),(self.root/'graph/graph.json').read_text(encoding='utf-8'))
    def test_namespace_collision_resolved(self):
        ids={n['id'] for n in build(self.root)['nodes']}
        self.assertTrue({'service:ambient-ai','concept:ambient-ai'}<=ids)
    def test_counts_and_verification(self):
        g=build(self.root);a=query(g,'stats')['result'];b=query(g,'stats',include_proposed=True)['result']
        self.assertEqual((a['nodes'],a['edges']),(64,73));self.assertEqual((b['nodes'],b['edges']),(65,120));self.assertNotIn('proposed',a['edge_verification'])
    def test_candidate_excluded(self):
        g=build(self.root);self.assertFalse(query(g,'search',('logos-01',))['result']);self.assertEqual(len(query(g,'search',('logos-01',),True)['result']),1)
        with self.assertRaises(ValueError):query(g,'neighbors',('service:logos-01',))
    def test_search_alias(self):
        self.assertIn('concept:ambient-ai',[n['id'] for n in query(build(self.root),'search',('Zero-Prompt AI',))['result']])
    def test_search_empty(self):
        with self.assertRaises(ValueError):query(build(self.root),'search',(' ',))
    def test_path_preserves_edge_direction(self):
        g=build(self.root);p=query(g,'path',('concept:evidence','service:peq-rule-engine'))['result']
        self.assertEqual(p['steps'][0]['edge']['source'],'service:peq-rule-engine');self.assertEqual(p['steps'][0]['from'],'concept:evidence')
    def test_disconnected_path(self):
        self.assertEqual(query(build(self.root),'path',('concept:provenance','concept:evidence'))['result'],[])
    def test_proposed_path(self):
        p=query(build(self.root),'path',('service:logos-01','concept:symbolic-reasoning'),True)['result'];self.assertEqual(p['steps'][0]['edge']['verification'],'proposed')
    def test_invalid_semantic_endpoint(self):
        self.mutate('ontology/semantic-links.json',lambda d:d['links'][0].update(target='concept:missing'),True);self.errors('invalid semantic endpoints')
    def test_wrong_endpoint_type(self):
        self.mutate('ontology/semantic-links.json',lambda d:d['links'][0].update(source='service:cases'),True);self.errors('invalid semantic endpoints')
    def test_ontology_cycle(self):
        self.mutate('ontology/semantic-links.json',lambda d:d['links'].append(dict(d['links'][0],source='concept:knowledge-artifact',target='concept:fact')),True);self.errors('ontology is_a cycle')
    def test_duplicate_semantic_triple(self):
        self.mutate('ontology/semantic-links.json',lambda d:d['links'].append(dict(d['links'][0],description='changed')),True);self.errors('duplicate semantic link')
    def test_wrong_source_reference(self):
        self.mutate('ontology/semantic-links.json',lambda d:next(x for x in d['links'] if x['verification']=='source_described').update(reference='https://example.com/'),True);self.errors('invalid source-described semantic link')
    def test_candidate_source_misrepresentation(self):
        self.mutate('ontology/semantic-links.json',lambda d:next(x for x in d['links'] if x['source']=='service:logos-01').update(verification='source_described',reference='https://github.com/teamprotofelix/Logos_Symbolic_AI'),True);self.errors('invalid source-described semantic link')
    def test_missing_concept_reference(self):
        self.mutate('ontology/concepts.json',lambda d:d['concepts'][0].update(reference='missing.md'),True);self.errors('invalid reference')
    def test_graph_stale(self):
        self.mutate('ontology/concepts.json',lambda d:d['concepts'][0].update(label='Changed'));self.errors('graph is stale')
    def test_graph_tampered(self):
        self.mutate('graph/graph.json',lambda d:d['edges'][0].update(description='tampered'));self.errors('graph is stale')
    def test_graph_candidate_flag(self):
        self.mutate('graph/graph.json',lambda d:next(n for n in d['nodes'] if n['id']=='service:logos-01').update(candidate=False));self.errors('graph candidate mismatch')
    def test_synthetic_hash(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['documents'][0].update(sha256='0'*64));self.errors('document hash mismatch')
    def test_synthetic_quote(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['evidence'][0].update(quote='wrong'));self.errors('span/quote mismatch')
    def test_synthetic_span(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['evidence'][0].update(end=999));self.errors('span/quote mismatch')
    def test_synthetic_rule_version(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['findings'][0].update(rule_version='9.0'));self.errors('rule/version mismatch')
    def test_synthetic_unsupported_assertion(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['findings'][1].update(state='supported',reason=None));self.errors('lacks observed evidence')
    def test_synthetic_unknown_requires_reason(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['findings'][1].update(reason=None));self.errors('UNKNOWN finding lacks reason')
    def test_synthetic_missing_fact(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['findings'][0].update(fact_ids=[]));self.errors('facts do not match rule requirements')
    def test_synthetic_no_real_id(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d.update(case_id='real-case'));self.errors('synthetic-case')
    def test_synthetic_no_unapproved_review(self):
        self.mutate('evaluation/synthetic-cases/demo-01.json',lambda d:d['findings'][0].update(review_status='approved'));self.errors('synthetic-case')
if __name__=='__main__':unittest.main()
