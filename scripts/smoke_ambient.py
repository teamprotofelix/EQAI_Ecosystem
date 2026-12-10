#!/usr/bin/env python3
import argparse,functools,json,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def smoke(site,browser_path):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start();url=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=browser_path);ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True);errors=[];external=[]
            def route(r):
                if r.request.url.startswith(url):r.continue_()
                else:external.append(r.request.url);r.abort()
            ctx.route('**/*',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url);expect(page.locator('#workspace')).to_be_visible();page.locator('[data-lang-choice="en"]').click();page.locator('[data-theme-choice="light"]').click();page.locator('#ambient-link').click();expect(page.locator('#ambient-workspace')).to_be_visible();expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('html')).to_have_attribute('data-theme','light')
            page.locator('#ambient-event').select_option('evidence_check');page.locator('#ambient-run').click();expect(page.locator('#ambient-result [data-status="matched"]')).to_be_visible();expect(page.locator('#ambient-result')).to_contain_text('PEQ Rule Engine');expect(page.locator('#ambient-result')).to_contain_text('Replay verified')
            with page.expect_download() as d:page.locator('#ambient-export').click()
            payload=Path(d.value.path()).read_bytes();receipt=json.loads(payload);assert receipt['stages']['proof']['status']=='verified' and not receipt['execution_authorized'] and not receipt['policy_changed']
            page.locator('#ambient-event').select_option('claim_review');expect(page.locator('#ambient-export')).to_be_disabled();page.locator('#ambient-import').set_input_files({'name':'receipt.json','mimeType':'application/json','buffer':payload});expect(page.locator('#ambient-replay [data-status="verified"]')).to_be_visible();expect(page.locator('#ambient-event')).to_have_value('evidence_check');expect(page.locator('#ambient-export')).to_be_enabled()
            page.locator('[data-lang-choice="ja"]').click();expect(page.locator('h1')).to_have_text('統合業務支援');expect(page.locator('#ambient-replay [data-status="verified"]')).to_be_visible();page.locator('#ambient-decision').select_option('request_more_evidence')
            with page.expect_download() as d:page.locator('#ambient-review').click()
            review=json.loads(Path(d.value.path()).read_bytes());assert review['receipt']==receipt and not review['approval_granted'] and not review['reviewer_authenticated']
            receipt['execution_authorized']=True;page.locator('#ambient-import').set_input_files({'name':'forged.json','mimeType':'application/json','buffer':json.dumps(receipt,ensure_ascii=False,separators=(',',':')).encode('utf-8')});expect(page.locator('#ambient-replay [data-status="mismatch"]')).to_be_visible();expect(page.locator('#ambient-export')).to_be_disabled()
            # Import a real synthetic feedback batch from the existing Adaptive page, not a mock.
            page.goto(url+'adaptive.html');expect(page.locator('#adaptive-workspace')).to_be_visible();page.locator('#adaptive-demo').click()
            with page.expect_download() as d:page.locator('#adaptive-export').click()
            feedback=Path(d.value.path()).read_bytes();page.goto(url+'ambient.html');expect(page.locator('#ambient-workspace')).to_be_visible();page.locator('[data-lang-choice="en"]').click();page.locator('#ambient-event').select_option('research_exploration');page.locator('#ambient-feedback').set_input_files({'name':'feedback.json','mimeType':'application/json','buffer':feedback});expect(page.locator('#ambient-feedback-state')).to_contain_text('Synthetic feedback');page.locator('#ambient-run').click();expect(page.locator('#ambient-result')).to_contain_text('Review candidate');expect(page.locator('#ambient-result')).to_contain_text('0/2 → 2/2')
            with page.expect_download() as d:page.locator('#ambient-export').click()
            result=json.loads(Path(d.value.path()).read_bytes());assert result['stages']['adaptation']['holdout']['improvements']==2 and not result['policy_changed'];page.locator('#ambient-clear').click();expect(page.locator('#ambient-export')).to_be_disabled()
            for width in [390,320]:
                page.set_viewport_size({'width':width,'height':844});page.locator('#ambient-run').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
            assert not errors,errors;assert not external,external
            bad=browser.new_page();bad.route('**/snapshot.json',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'));bad.goto(url+'ambient.html');expect(bad.locator('#ambient-status')).to_have_class('notice error');expect(bad.locator('#ambient-workspace')).to_be_hidden();browser.close()
    finally:server.shutdown();server.server_close();thread.join()
    print('PASS: Ambient workflow, proof, feedback integration, exact replay, tamper rejection, review, locales/themes, mobile and hash failure.')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--site',type=Path,required=True);p.add_argument('--browser');a=p.parse_args();smoke(a.site.resolve(),a.browser)
