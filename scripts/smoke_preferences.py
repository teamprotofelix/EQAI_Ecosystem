#!/usr/bin/env python3
"""Browser smoke for theme/locale preferences; use a generated Explorer site only."""
import argparse
import functools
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
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=browser_path)
            ctx=browser.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')
            external=[];errors=[]
            def route(r):
                if r.request.url.startswith(url): r.continue_()
                else: external.append(r.request.url);r.abort()
            ctx.route('**/*',route)
            page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(url);expect(page.locator('#workspace')).to_be_visible()
            html=page.locator('html')
            expect(html).to_have_attribute('data-theme','dark');expect(html).to_have_attribute('data-theme-preference','system');expect(html).to_have_attribute('lang','ko')
            light=page.locator('[data-theme-choice="light"]');dark=page.locator('[data-theme-choice="dark"]');system=page.locator('[data-theme-choice="system"]')
            light.click();expect(html).to_have_attribute('data-theme','light');expect(light).to_have_attribute('aria-pressed','true');expect(html).to_have_css('color-scheme','light')
            dark.click();expect(html).to_have_attribute('data-theme','dark');expect(dark).to_have_attribute('aria-pressed','true');expect(html).to_have_css('color-scheme','dark')
            system.click();page.emulate_media(color_scheme='light');expect(html).to_have_attribute('data-theme','light');page.emulate_media(color_scheme='dark');expect(html).to_have_attribute('data-theme','dark');expect(system).to_have_attribute('aria-pressed','true')
            en=page.locator('[data-lang-choice="en"]');ja=page.locator('[data-lang-choice="ja"]');ko=page.locator('[data-lang-choice="ko"]')
            en.click();expect(html).to_have_attribute('lang','en');expect(page.locator('#graph-tab')).to_have_text('Knowledge map');expect(page.locator('#source-language-note')).to_be_visible()
            page.locator('#search').fill('근거');page.locator('#node-list button[data-id="concept:evidence"]').click();expect(page.locator('#map-title')).to_have_text('Evidence')
            ja.click();expect(html).to_have_attribute('lang','ja');expect(page.locator('#graph-tab')).to_have_text('知識マップ');expect(page.locator('#map-title')).to_have_text('根拠');expect(page.locator('#search')).to_have_value('근거')
            page.locator('#intelligence-tab').click();page.locator('#intel-kind').select_option('document');page.locator('#intel-query').fill('제12조 중단 및 복구');page.locator('#intel-run').click()
            quote=page.locator('#intel-evidence .intel-quote');expect(quote).to_have_text('## 제12조 중단 및 복구');en.click();expect(quote).to_have_text('## 제12조 중단 및 복구');expect(page.locator('#intel-query')).to_have_value('제12조 중단 및 복구')
            page.locator('#intel-evidence button').click();expect(page.locator('#reader .markdown')).to_be_visible();body=page.locator('#reader .markdown').text_content();assert body and '제12조 중단 및 복구' in body
            ja.click();assert page.locator('#reader .markdown').text_content()==body;expect(page.locator('#docs-tab')).to_have_text('文書アーカイブ');expect(ja).to_have_attribute('aria-pressed','true')
            ko.click();expect(page.locator('#docs-tab')).to_have_text('문서 아카이브');expect(page.locator('#source-language-note')).to_be_hidden();assert page.locator('#reader .markdown').text_content()==body
            light.click();ja.click();page.reload();expect(page.locator('#workspace')).to_be_visible();expect(html).to_have_attribute('lang','ja');expect(html).to_have_attribute('data-theme','light');expect(light).to_have_attribute('aria-pressed','true');expect(ja).to_have_attribute('aria-pressed','true')
            for width in (390,320):
                page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Overflow at {width}px'
                expect(ja).to_be_visible();expect(light).to_be_visible()
            assert not errors,errors;assert not external,external
            browser.close()
    finally:
        server.shutdown();server.server_close();thread.join()
    print('PASS: three themes, system media changes, three UI languages, dynamic labels, unchanged evidence and original documents, reload persistence, mobile header, no external requests.')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--site',type=Path,required=True);parser.add_argument('--browser');args=parser.parse_args();smoke(args.site.resolve(),args.browser)
