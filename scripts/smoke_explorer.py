#!/usr/bin/env python3
"""Optional local Chromium UI smoke test; never contacts live services."""
import argparse
import functools
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass


def smoke(site, browser_path=None, screenshots=None):
    snapshot=json.loads((site/'snapshot.json').read_text(encoding='utf-8'))
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(site)))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    url=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=browser_path)
            ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
            external=[];errors=[]
            def route(r):
                if r.request.url.startswith(url): r.continue_()
                else: external.append(r.request.url);r.abort()
            ctx.route('**/*',route)
            page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(url);expect(page.locator('#workspace')).to_be_visible();expect(page.locator('#version')).to_have_text('v'+snapshot['ecosystem_version']);expect(page.locator('#result-count')).to_have_text('64개 노드')
            expect(page.locator('#publication-label')).to_have_text('공개 지식 스냅샷' if snapshot['publication']=='public' else '검토용 스냅샷');expect(page.locator('#publication-footer')).to_contain_text('공개용' if snapshot['publication']=='public' else '공개 배포 승인 필요')
            if screenshots:
                screenshots.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(screenshots/'desktop.png'),full_page=True)
            page.locator('#search').fill('큐리');expect(page.locator('#node-list button')).to_have_count(3)
            page.locator('#search').fill('LOGOS-01');expect(page.locator('#node-list button')).to_have_count(0)
            page.locator('#proposed').check();expect(page.locator('#node-list button')).to_have_count(1)
            page.locator('#node-list button').click();expect(page.locator('#detail')).to_contain_text('연계 후보');expect(page.locator('#relations')).to_contain_text('연계 제안')
            page.locator('#proposed').uncheck();expect(page.locator('#node-list button')).to_have_count(0);expect(page.locator('#map-title')).to_have_text('PEQ Rule Engine')
            page.locator('#reset').click();page.locator('#search').fill('Marie AI Control Center');page.locator('#node-list button[data-id="service:marie-control"]').click();page.locator('#path-target').select_option('concept:evidence');page.locator('#path-find').click();expect(page.locator('#path-result')).to_contain_text('2단계 탐색 경로');expect(page.locator('#path-result')).to_contain_text('uses')
            page.locator('#map g[aria-label="PEQ Rule Engine · 서비스"]').focus();page.keyboard.press('Enter');expect(page.locator('#map-title')).to_have_text('PEQ Rule Engine')
            page.locator('#docs-tab').click();page.locator('#doc-search').fill('생태계 헌장');page.locator('#doc-list button[data-id="charter"]').click();expect(page.locator('#reader')).to_contain_text('제12조 중단 및 복구')
            page.locator('#doc-search').fill('zzzz-not-found');expect(page.locator('#doc-count')).to_have_text('0개 문서')
            page.locator('#about-tab').click();expect(page.locator('#about')).to_contain_text('64 노드 / 73 관계')
            with page.expect_download() as event:page.locator('#export').click()
            exported=json.loads(Path(event.value.path()).read_text());assert len(exported['nodes'])==64 and len(exported['edges'])==73;assert 'documents' not in exported;assert not any(n['candidate'] or 'detail' in n for n in exported['nodes']);assert not any(e['verification']=='proposed' for e in exported['edges'])
            page.locator('#graph-tab').click();page.locator('#reset').click();page.locator('#domain').select_option('domain:work');before=page.locator('#node-list button').count();page.locator('#verification').select_option('source_described');assert page.locator('#node-list button').count()==before
            # Evidence search: exact records, source line, candidate scope, and no-result state.
            page.locator('#intelligence-tab').click()
            page.locator('#intel-query').fill('PEQ Rule Engine');page.locator('#intel-query').press('Enter')
            expect(page.locator('#intel-results button').first).to_have_attribute('data-id','service:peq-rule-engine')
            expect(page.locator('#intel-evidence')).to_contain_text('registry/services.json');expect(page.locator('#intel-evidence')).to_contain_text('직접 등록된 관계')
            page.locator('#intel-evidence button').click();expect(page.locator('#map-title')).to_have_text('PEQ Rule Engine')
            page.locator('#intelligence-tab').click();page.locator('#intel-kind').select_option('document');page.locator('#intel-query').fill('제12조 중단 및 복구');page.locator('#intel-run').click()
            expect(page.locator('#intel-evidence')).to_contain_text('CHARTER.md');expect(page.locator('#intel-evidence')).to_contain_text('원문 줄 번호');expect(page.locator('#intel-evidence .intel-quote')).to_have_text('## 제12조 중단 및 복구')
            page.locator('#intel-evidence button').click();expect(page.locator('#reader')).to_contain_text('제12조 중단 및 복구')
            page.locator('#intelligence-tab').click();page.locator('#intel-kind').select_option('service');page.locator('#intel-query').fill('LOGOS-01');page.locator('#intel-run').click();expect(page.locator('#intel-status')).to_contain_text('UNKNOWN')
            page.locator('#intel-proposed').check();page.locator('#intel-run').click();expect(page.locator('#intel-evidence')).to_contain_text('연계 후보')
            page.locator('#intel-proposed').uncheck();expect(page.locator('#intel-results button')).to_have_count(0);expect(page.locator('#intel-evidence')).not_to_contain_text('LOGOS-01')
            page.locator('#intel-kind').select_option('all');page.locator('#intel-query').fill('xyzzy-not-in-eqai');page.locator('#intel-run').click();expect(page.locator('#intel-status')).to_contain_text('UNKNOWN')
            page.locator('#intel-query').fill('PEQ Rule Engine');page.locator('#intel-run').click()
            if screenshots:page.screenshot(path=str(screenshots/'intelligence-desktop.png'),full_page=True)
            page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');expect(page.locator('#intel-evidence')).to_be_visible()
            if screenshots:page.screenshot(path=str(screenshots/'intelligence-mobile.png'),full_page=True)
            page.locator('#graph-tab').click()
            # 390px mobile viewport; controls and panels must not overflow horizontally.
            page.set_viewport_size({'width':390,'height':844});page.locator('#reset').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');expect(page.locator('#map')).to_be_visible();page.locator('#docs-tab').click();page.locator('#doc-search').fill('');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');expect(page.locator('#reader')).to_be_visible()
            if screenshots:
                page.locator('#graph-tab').click();page.screenshot(path=str(screenshots/'mobile.png'),full_page=True)
            assert not errors,errors;assert not external,external
            # Tamper response without changing source files: integrity error must block UI.
            def corrupt(r):
                response=r.fetch();r.fulfill(response=response,body=response.body()+b' ')
            page.route('**/snapshot.json',corrupt);page.reload();expect(page.locator('#status')).to_contain_text('SHA-256 불일치');expect(page.locator('#workspace')).to_be_hidden()
            browser.close()
    finally:
        server.shutdown();server.server_close();thread.join()
    print('PASS: Chromium desktop/mobile, candidate filtering, search, path, keyboard, docs, scoped export, filter independence, evidence search and citation, no external requests, hash mismatch failure.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--site',type=Path,required=True);parser.add_argument('--browser');parser.add_argument('--screenshots',type=Path);args=parser.parse_args();smoke(args.site.resolve(),args.browser,args.screenshots)
