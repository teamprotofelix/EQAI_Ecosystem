#!/usr/bin/env python3
"""Browser smoke on complete generated Explorer: exchange, replay, review and localization."""
import argparse
import functools
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass


def smoke(site, browser_path=None):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(site)))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    url=f'http://127.0.0.1:{server.server_port}/'
    manifest=json.loads((site/'manifest.json').read_text(encoding='utf-8'))
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=browser_path)
            ctx=browser.new_context(viewport={'width':1440,'height':1000},color_scheme='dark',accept_downloads=True)
            external=[];errors=[]
            def route(r):
                if r.request.url.startswith(url):r.continue_()
                else:external.append(r.request.url);r.abort()
            ctx.route('**/*',route)
            page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(url);expect(page.locator('#workspace')).to_be_visible()
            page.locator('[data-theme-choice="light"]').click();page.locator('[data-lang-choice="en"]').click()
            expect(page.locator('#collaboration-link')).to_have_text('Collaboration',use_inner_text=True)
            page.locator('#reasoning-link').click();expect(page.locator('#reason-workspace')).to_be_visible()
            page.locator('[data-example="technology_concept"]').click();page.locator('#exchange-producer').select_option('agent:marie')
            with page.expect_download() as d:page.locator('#exchange-export').click()
            a=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert a['binding']['snapshot_sha256']==manifest['snapshot_sha256'];assert a['producer']=='agent:marie'
            page.locator('#exchange-producer').select_option('agent:quri')
            with page.expect_download() as d:page.locator('#exchange-export').click()
            b=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert b['producer']=='agent:quri'
            page.locator('a[data-msg="collaboration"]').click();expect(page.locator('#collab-workspace')).to_be_visible();expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('html')).to_have_attribute('data-theme','light')
            def upload(slot,packet):
                page.locator('#packet-'+slot).set_input_files({'name':'packet.json','mimeType':'application/json','buffer':json.dumps(packet,ensure_ascii=False).encode('utf-8')})
            upload('a',a);expect(page.locator('#check-a')).to_have_attribute('data-status','verified')
            upload('b',b);expect(page.locator('#comparison')).to_have_attribute('data-status','agreement')
            expect(page.locator('#review-export')).to_be_disabled();page.locator('#decision').select_option('accept_metadata');expect(page.locator('#review-export')).to_be_enabled()
            with page.expect_download() as d:page.locator('#review-export').click()
            record=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert record['packet']==a;assert record['decision']=='accept_metadata';assert record['reviewer_authenticated'] is False;assert record['execution_authorized'] is False
            forged=json.loads(json.dumps(b));forged['result']['proofs'][0]['premises'][0]['description']='changed';upload('b',forged);expect(page.locator('#check-b')).to_have_attribute('data-status','mismatch');expect(page.locator('#comparison')).to_have_attribute('data-status','discrepancy');page.locator('#review-slot').select_option('b');page.locator('#decision').select_option('reject_metadata');expect(page.locator('#review-export')).to_be_disabled();expect(page.locator('#download-b')).to_be_disabled()
            stale=json.loads(json.dumps(b));stale['binding']['snapshot_sha256']='0'*64;upload('b',stale);expect(page.locator('#check-b')).to_have_attribute('data-status','incompatible');expect(page.locator('#comparison')).to_have_attribute('data-status','incomparable')
            page.locator('#packet-b').set_input_files({'name':'oversized.json','mimeType':'application/json','buffer':b'x'*16385});expect(page.locator('#check-b')).to_contain_text('size limit');expect(page.locator('#review-export')).to_be_disabled()
            page.locator('#collab-demo').click();expect(page.locator('#comparison')).to_have_attribute('data-status','agreement');page.locator('.collab-slot').first.locator('summary').click();proof=page.locator('#proof-a').text_content();assert '포털 설명에 PEQ Rule Engine 연계 명시' in proof
            page.locator('[data-lang-choice="ja"]').click();expect(page.locator('#comparison')).to_contain_text('同一の再現結果');assert page.locator('#proof-a').text_content()==proof
            page.locator('[data-lang-choice="ko"]').click();expect(page.locator('#comparison')).to_contain_text('동일한 재현 결과')
            for width in (390,320):
                page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Overflow at {width}px'
            page.locator('#clear-a').click();expect(page.locator('#comparison')).to_have_text('두 패킷을 불러오세요.');expect(page.locator('#review-export')).to_be_disabled()
            assert not errors,errors;assert not external,external
            bad=browser.new_page();bad.route('**/snapshot.json',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'));bad.goto(url+'collaboration.html');expect(bad.locator('#collab-status')).to_have_class('notice error');expect(bad.locator('#collab-workspace')).to_be_hidden();bad.close();browser.close()
    finally:
        server.shutdown();server.server_close();thread.join()
    print('PASS: exchange export/import, proof replay, discrepancy, stale hash, input limit, review gating, original text, themes/locales, mobile and hash failure.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--site',type=Path,required=True);parser.add_argument('--browser');args=parser.parse_args();smoke(args.site.resolve(),args.browser)
