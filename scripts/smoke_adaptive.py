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
            ctx.route('**/*',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url);expect(page.locator('#workspace')).to_be_visible();page.locator('[data-lang-choice="en"]').click();page.locator('[data-theme-choice="light"]').click();page.locator('#adaptive-link').click();expect(page.locator('#adaptive-workspace')).to_be_visible();expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('html')).to_have_attribute('data-theme','light')
            page.locator('#adaptive-demo').click();expect(page.locator('#adaptive-pairs .adaptive-row')).to_have_count(4);expect(page.locator('#adaptive-add')).to_be_disabled();page.locator('#adaptive-run').click();expect(page.locator('[data-status="review_candidate"]')).to_be_visible();expect(page.locator('#adaptive-decision option[value="request_policy_pr"]')).to_be_disabled()
            with page.expect_download() as d:page.locator('#adaptive-report').click()
            report=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert report['holdout']['baseline_correct']==0 and report['holdout']['candidate_correct']==2 and report['policy_changed'] is False
            with page.expect_download() as d:page.locator('#adaptive-export').click()
            payload=Path(d.value.path()).read_bytes();page.locator('#adaptive-clear').click();expect(page.locator('#adaptive-report')).to_be_disabled();page.locator('#adaptive-file').set_input_files({'name':'feedback.json','mimeType':'application/json','buffer':payload});expect(page.locator('#adaptive-pairs .adaptive-row')).to_have_count(4);page.locator('#adaptive-run').click();page.locator('[data-lang-choice="ja"]').click();expect(page.locator('h1')).to_have_text('フィードバックによる方針改善');expect(page.locator('[data-status="review_candidate"]')).to_be_visible();page.locator('#adaptive-decision').select_option('request_more_evidence')
            with page.expect_download() as d:page.locator('#adaptive-review').click()
            note=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert note['approval_granted'] is False and note['policy_changed'] is False
            page.locator('#adaptive-clear').click();page.locator('#adaptive-event').select_option('evidence_check');page.locator('#adaptive-add').click();expect(page.locator('#adaptive-pairs .adaptive-row')).to_have_count(1);page.locator('#adaptive-add').click();expect(page.locator('#adaptive-message')).to_contain_text('duplicate_context');expect(page.locator('#adaptive-pairs .adaptive-row')).to_have_count(1);page.locator('#adaptive-run').click();expect(page.locator('[data-status="insufficient_feedback"]')).to_be_visible()
            for width in [390,320]:page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
            assert not errors,errors;assert not external,external
            bad=browser.new_page();bad.route('**/snapshot.json',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'));bad.goto(url+'adaptive.html');expect(bad.locator('#adaptive-status')).to_have_class('notice error');expect(bad.locator('#adaptive-workspace')).to_be_hidden();browser.close()
    finally:server.shutdown();server.server_close();thread.join()
    print('PASS: adaptive UI, synthetic demo, export/import, review gate, duplicate context, locale/theme, mobile and hash failure.')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--site',type=Path,required=True);p.add_argument('--browser');a=p.parse_args();smoke(a.site.resolve(),a.browser)
