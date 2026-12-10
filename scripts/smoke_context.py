#!/usr/bin/env python3
"""Browser smoke on both complete generated sites; explicit events, export and fail-closed loading."""
import argparse
import functools
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def smoke(site,browser_path=None):
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(site)))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    url=f'http://127.0.0.1:{server.server_port}/'
    manifest=json.loads((site/'manifest.json').read_text(encoding='utf-8'));snapshot=json.loads((site/'snapshot.json').read_text(encoding='utf-8'))
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=browser_path)
            ctx=browser.new_context(viewport={'width':1440,'height':1000},color_scheme='dark',accept_downloads=True)
            external=[];errors=[]
            def route(r):
                if r.request.url.startswith(url):r.continue_()
                else:external.append(r.request.url);r.abort()
            ctx.route('**/*',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(url);expect(page.locator('#workspace')).to_be_visible();page.locator('[data-theme-choice="light"]').click();page.locator('[data-lang-choice="en"]').click();expect(page.locator('#context-link')).to_have_text('Context Explorer',use_inner_text=True);page.locator('#context-link').click();expect(page.locator('#context-workspace')).to_be_visible();expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('html')).to_have_attribute('data-theme','light')
            expect(page.locator('#context-export')).to_be_disabled();assert page.locator('#context-event option').count()==6;assert page.locator('#context-focus option[value="service:logos-01"]').count()==0
            page.locator('#context-event').select_option('evidence_check');page.locator('#context-run').click();expect(page.locator('.context-state')).to_have_attribute('data-status','matched');expect(page.locator('.context-card[data-id]').first).to_have_attribute('data-id','service:peq-rule-engine');expect(page.locator('[data-rule="technology_concept"]')).to_be_visible()
            with page.expect_download() as d:page.locator('#context-export').click()
            r=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert r['binding']['snapshot_sha256']==manifest['snapshot_sha256'];assert r['execution_authorized'] is False and r['human_review_required'] is True;assert r['review_status']=='not_reviewed';assert all(e in snapshot['edges'] and e['verification']!='proposed' for n in r['services']+r['concepts']+r['agents'] for e in n['evidence']);assert r['context']['event']=='evidence_check'
            proof=page.locator('[data-rule="technology_concept"] pre').text_content();page.locator('[data-lang-choice="ja"]').click();expect(page.locator('h1')).to_have_text('業務コンテキスト探索');expect(page.locator('#context-event')).to_have_value('evidence_check');assert page.locator('[data-rule="technology_concept"] pre').text_content()==proof
            page.locator('#context-focus').select_option('service:marie-control');expect(page.locator('#context-export')).to_be_disabled();page.locator('#context-run').click();expect(page.locator('.context-card[data-id="service:marie-control"]').first).to_be_visible();page.locator('[data-lang-choice="ko"]').click();expect(page.locator('h1')).to_have_text('업무 맥락 탐색');expect(page.locator('#context-focus')).to_have_value('service:marie-control')
            for width in (390,320):
                page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Overflow at {width}px'
            page.locator('#context-reset').click();expect(page.locator('#context-export')).to_be_disabled();expect(page.locator('#context-focus')).to_have_value('');expect(page.locator('#context-event')).to_have_value('claim_review')
            page.locator('.reasoning-back').click();expect(page.locator('#workspace')).to_be_visible();assert not errors,errors;assert not external,external
            bad=browser.new_page();bad.route('**/snapshot.json',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'));bad.goto(url+'context.html');expect(bad.locator('#context-status')).to_have_class('notice error');expect(bad.locator('#context-workspace')).to_be_hidden();bad.close();browser.close()
    finally:
        server.shutdown();server.server_close();thread.join()
    print('PASS: explicit event selection, bounded ranking, exact source export, stale result clearing, locales/themes, mobile and hash failure.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--site',type=Path,required=True);parser.add_argument('--browser');a=parser.parse_args();smoke(a.site.resolve(),a.browser)
