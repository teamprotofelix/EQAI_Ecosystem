import copy
import json
import tempfile
import unittest
from pathlib import Path
from scripts.build_explorer import ROOT, ASSETS, DOCS, OUTPUTS, build, snapshot, sha, publication_policy, PUBLIC_POLICY, encoded, PUBLIC_INPUTS

class ExplorerBuildTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name)/'source';self.root.mkdir()
        self.out=Path(self.tmp.name)/'output'
        self.write('VERSION','0.3.0\n')
        self.portal='a'*40
        self.graph={'schema_version':'1.0','ecosystem_version':'0.3.0','portal_commit':self.portal,'nodes':[
            self.node('service:a','service'),self.node('service:b','service',True),self.node('concept:a','concept'),self.node('agent:a','agent'),self.node('domain:work','domain')], 'edges':[
            self.edge('service:a','domain:work','belongs_to','classification'),self.edge('service:b','domain:work','belongs_to','proposed'),self.edge('service:a','concept:a','illustrates','source_described')]}
        self.services={'portal_commit':self.portal,'snapshot_date':'2026-12-09','services':[self.service('a'),self.service('b',True)]}
        self.save()
        self.write('ontology/concepts.json',json.dumps({'concepts':[{'id':'a','definition_ko':'정의','scope_ko':'범위','reference':'VISION.md'}]}))
        self.write('registry/agents.json',json.dumps({'agents':[{'id':'a','role':'보조','verification':'source_described','execution_authorized':True,'secret':'omit'}]}))
        for _,_,_,path in DOCS:self.write(path,'# Sample\n\n<script>not executable</script>\n')
        for name in ASSETS:self.write('explorer/'+name,'asset')
        self.write('private-notes.txt','do not export')
    def write(self,path,text):
        p=self.root/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text,encoding='utf-8')
    def save(self):
        self.write('graph/graph.json',json.dumps(self.graph));self.write('registry/services.json',json.dumps(self.services))
    def node(self,id_,kind,candidate=False):
        return dict(id=id_,kind=kind,label=id_,label_ko=id_,aliases=[],candidate=candidate,source={'service':'registry/services.json','concept':'ontology/concepts.json','agent':'registry/agents.json','domain':'README.md'}[kind])
    def edge(self,a,b,p,v):return dict(source=a,target=b,predicate=p,verification=v,description='metadata',reference=None)
    def service(self,id_,candidate=False):return dict(id=id_,catalog_section='candidate' if candidate else 'service',display_label='후보' if candidate else '운영 중',summary_ko='설명',access='unknown',runtime_health='not_checked',implementation_version=None,domains=['work'],url='https://example.com',repository='private-not-exported')
    def test_build_and_hash(self):
        d=build(self.root,self.out);m=json.loads((self.out/'manifest.json').read_text());self.assertEqual(set(p.name for p in self.out.iterdir()),OUTPUTS);self.assertEqual(m['snapshot_sha256'],sha((self.out/'snapshot.json').read_bytes()));self.assertEqual(d['publication'],'review_required');self.assertEqual(len(d['documents']),len(DOCS));self.assertEqual(d['graph_sha256'],sha((self.root/'graph/graph.json').read_bytes()))
    def test_deterministic(self):
        build(self.root,self.out);b={p.name:p.read_bytes() for p in self.out.iterdir()};build(self.root,self.out);self.assertEqual(b,{p.name:p.read_bytes() for p in self.out.iterdir()})
    def test_no_repository_secret_or_execution(self):
        d=snapshot(self.root);raw=json.dumps(d);self.assertNotIn('private-not-exported',raw);self.assertNotIn('do not export',raw);self.assertNotIn('"secret"',raw);self.assertFalse(next(n for n in d['nodes'] if n['kind']=='agent')['detail']['execution_authorized'])
    def test_version_mismatch(self):
        self.write('VERSION','0.2.0');self.assertRaises(ValueError,snapshot,self.root)
    def test_portal_mismatch(self):
        self.services['portal_commit']='b'*40;self.save();self.assertRaises(ValueError,snapshot,self.root)
    def test_duplicate_node(self):
        self.graph['nodes'].append(copy.deepcopy(self.graph['nodes'][0]));self.save();self.assertRaises(ValueError,snapshot,self.root)
    def test_candidate_edge(self):
        self.graph['edges'][1]['verification']='source_described';self.save();self.assertRaises(ValueError,snapshot,self.root)
    def test_missing_endpoint(self):
        self.graph['edges'][0]['target']='domain:missing';self.save();self.assertRaises(ValueError,snapshot,self.root)
    def test_candidate_mismatch(self):
        self.services['services'][1]['catalog_section']='service';self.save();self.assertRaises(ValueError,snapshot,self.root)
    def test_unsafe_service_url(self):
        self.services['services'][0]['url']='javascript:alert(1)';self.save();self.assertRaises(ValueError,snapshot,self.root)
    def test_credential_url(self):
        self.services['services'][0]['url']='https://user:secret@example.com';self.save();self.assertRaises(ValueError,snapshot,self.root)
    def test_unrelated_output_preserved(self):
        self.out.mkdir();(self.out/'keep.txt').write_text('keep');self.assertRaises(ValueError,build,self.root,self.out);self.assertEqual((self.out/'keep.txt').read_text(),'keep')
    def test_no_repo_root_export(self):
        self.assertRaises(ValueError,build,self.root,self.root)
    def test_missing_document(self):
        (self.root/'VISION.md').unlink();self.assertRaises(ValueError,snapshot,self.root)
    def test_duplicate_json_key(self):
        self.write('registry/services.json','{"services":[],"services":[]}');self.assertRaises(ValueError,snapshot,self.root)
    def approve(self):
        self.write(PUBLIC_POLICY,encoded(publication_policy(self.root)).decode())
    def test_public_requires_policy(self):
        with self.assertRaises((ValueError,OSError)): build(self.root,self.out,'public')
        self.assertFalse(self.out.exists())
    def test_public_build_exact_files_and_mode(self):
        self.approve();d=build(self.root,self.out,'public');m=json.loads((self.out/'manifest.json').read_text())
        self.assertEqual(d['publication'],'public');self.assertEqual(m['publication'],'public')
        self.assertEqual(set(p.name for p in self.out.iterdir()),OUTPUTS)
        self.assertEqual(m['snapshot_sha256'],sha((self.out/'snapshot.json').read_bytes()))
        self.assertNotIn('private-not-exported',(self.out/'snapshot.json').read_text())
    def test_public_rejects_document_change(self):
        self.approve();self.write('VISION.md','changed');self.assertRaises(ValueError,build,self.root,self.out,'public')
        self.assertFalse(self.out.exists())
    def test_public_rejects_registry_change(self):
        self.approve();self.services['services'][0]['summary_ko']='changed';self.save();self.assertRaises(ValueError,snapshot,self.root,'public')
    def test_public_rejects_asset_change(self):
        self.approve();self.write('explorer/app.mjs','changed');self.assertRaises(ValueError,snapshot,self.root,'public')
    def test_public_rejects_extra_policy_input(self):
        self.approve();p=publication_policy(self.root);p['inputs']['private-notes.txt']='0'*64;self.write(PUBLIC_POLICY,encoded(p).decode());self.assertRaises(ValueError,snapshot,self.root,'public')
    def test_review_build_does_not_require_policy(self):
        self.assertEqual(build(self.root,self.out)['publication'],'review_required')
    def test_invalid_publication_mode(self):
        self.assertRaises(ValueError,snapshot,self.root,'approved')
    def test_policy_scope(self):
        p=publication_policy(self.root);self.assertEqual(set(p['inputs']),set(PUBLIC_INPUTS));self.assertNotIn('private-notes.txt',p['inputs'])
    def test_actual_repo_snapshot(self):
        # CI runs against the real repository, not a fabricated production dataset.
        d=snapshot(ROOT);self.assertEqual(d['ecosystem_version'],(ROOT/'VERSION').read_text().strip());self.assertEqual(len(d['documents']),len(DOCS));self.assertTrue(d['nodes']);self.assertTrue(d['edges'])

if __name__=='__main__':unittest.main()
