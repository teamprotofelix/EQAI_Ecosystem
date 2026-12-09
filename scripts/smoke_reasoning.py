#!/usr/bin/env python3
"""Browser smoke: actual generated site, proof fidelity and locale/theme continuity."""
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
    snapshot=json.loads((site/'snapshot.json').read_text(encoding='utf-8'))
    manifest=json.loads((site/'manifest.json').read_text(encoding='utf-8'))
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=browser_path)
            ctx=browser.new_context(viewport={'width':1440,'height':960},color_scheme='dark',accept_downloads=True)
            external=[];errors=[]
            def route(r):
                if r.request.url.startswith(url):r.continue_()
                else:external.append(r.request.url);r.abort()
            ctx.route('**/*',route)
            page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(url);expect(page.locator('#workspace')).to_be_visible()
            page.locator('[data-theme-choice="light"]').click();page.locator('[data-lang-choice="en"]').click()
            expect(page.locator('#reasoning-link')).to_have_text('Knowledge Reasoning',use_inner_text=True)
            page.locator('#reasoning-link').click();expect(page.locator('#reason-workspace')).to_be_visible();expect(page.locator('html')).to_have_attribute('data-theme','light');expect(page.locator('html')).to_have_attribute('lang','en')
            page.locator('[data-example="technology_concept"]').click();expect(page.locator('.reason-outcome')).to_have_attribute('data-status','supported');expect(page.locator('#reason-result')).to_contain_text('indirect_metadata_association');expect(page.locator('#reason-result')).to_contain_text('service:peq-rule-engine')
            with page.expect_download() as download:page.locator('#reason-export').click()
            result=json.loads(Path(download.value.path()).read_text(encoding='utf-8'));assert result['snapshot_sha256']==manifest['snapshot_sha256'];assert result['execution_authorized'] is False;assert result['publication']==snapshot['publication'];assert result['conclusion']['verification']=='registered_metadata';assert all(e in snapshot['edges'] for proof in result['proofs'] for e in proof['premises'])
            page.locator('[data-lang-choice="ja"]').click();expect(page.locator('.reason-outcome')).to_contain_text('規則充足');expect(page.locator('#reason-result')).to_contain_text('포털 설명에 PEQ Rule Engine 연계 명시');expect(page.locator('#reason-subject')).to_have_value('service:marie-control')
            page.locator('[data-example="concept_ancestor"]').click();expect(page.locator('.reason-outcome')).to_have_attribute('data-status','supported');expect(page.locator('.reason-proof')).to_contain_text('仮説的結論');page.locator('#reason-proposed').uncheck();expect(page.locator('#reason-export')).to_be_disabled();page.locator('#reason-run').click();expect(page.locator('.reason-outcome')).to_have_attribute('data-status','unknown')
            page.locator('[data-example="shared_domain"]').click();expect(page.locator('.reason-outcome')).to_have_attribute('data-status','supported');page.locator('#reason-object').select_option('service:cases');expect(page.locator('#reason-export')).to_be_disabled();page.locator('#reason-run').click();expect(page.locator('.reason-outcome')).to_have_attribute('data-status','invalid')
            page.locator('[data-example="agent_domain"]').click();expect(page.locator('.reason-outcome')).to_have_attribute('data-status','supported');page.locator('[data-lang-choice="ko"]').click();expect(page.locator('.reason-outcome')).to_contain_text('규칙 충족')
            for width in (390,320):
                page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Overflow at {width}px'
            page.locator('.reasoning-back').click();expect(page.locator('#workspace')).to_be_visible();expect(page.locator('html')).to_have_attribute('data-theme','light')
            assert not errors,errors;assert not external,external
            # An altered snapshot must fail closed before the controls are shown.
            broken=browser.new_context();bad=broken.new_page();bad.route('**/snapshot.json',lambda route:route.fulfill(status=200,content_type='application/json',body='{}'));bad.goto(url+'reasoning.html');expect(bad.locator('#reason-status')).to_have_class('notice error');expect(bad.locator('#reason-workspace')).to_be_hidden();broken.close();browser.close()
    finally:
        server.shutdown();server.server_close();thread.join()
    print('PASS: reasoning navigation, typed rules, proof export/fidelity, candidate scope, unknown/invalid, locale/theme, mobile and hash failure.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--site',type=Path,required=True);parser.add_argument('--browser');args=parser.parse_args();smoke(args.site.resolve(),args.browser)
