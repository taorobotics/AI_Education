"""Offline smoke tests. Run python tools/check_site.py with Playwright and Chrome installed."""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
from pdf.check import sample

SITE = (Path(__file__).resolve().parents[1] / "index.html").as_uri()


def check_site(browser, mobile):
    width, height = (375, 812) if mobile else (1440, 920)
    context = browser.new_context(
        viewport={"width": width, "height": height}, offline=True,
        locale="zh-CN", is_mobile=mobile, has_touch=mobile,
        reduced_motion="reduce" if mobile else "no-preference",
    )
    page = context.new_page()
    page.set_default_timeout(4500)
    requests, errors, checks = [], [], []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("request", lambda req: requests.append(req.url))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    find = page.locator

    def step(label):
        overflow = page.evaluate("document.documentElement.scrollWidth - innerWidth")
        assert overflow <= 1, (label, "horizontal overflow", overflow)
        assert not errors, (label, errors[:4])
        checks.append(label)

    def click(selector):
        button = find(selector).first
        if mobile:
            button.tap()
        else:
            button.click()

    def back():
        click('[data-r="back"]')
        find('#home').wait_for(state='visible')
        assert find('#reader').is_hidden()

    def search(query):
        click('#search')
        find('#sheet .search-input').fill(query)
        find('#hits .xrow').first.wait_for()

    try:
        page.goto(SITE)
        find('#results .book').first.wait_for()
        assert find('#grades [aria-pressed="true"]').inner_text() == '全部'
        assert find('#subjects [aria-pressed="true"]').inner_text() == '全部'
        assert find('#listing').inner_text().startswith('全部课本')
        assert not any('/vendor/pdfjs/' in r for r in requests)
        step('initial shelf')
        repo = find('.mast a[href="https://github.com/taorobotics/AI_Education"]')
        assert repo.is_visible() and 'GitHub' in repo.get_attribute('aria-label')
        assert repo.evaluate("""a => a.target === '_blank' && a.relList.contains('noopener')
            && a.relList.contains('noreferrer') && a.querySelector('img').naturalWidth > 0""")
        for test_width in (width, 320 if mobile else 1091):
            page.set_viewport_size({"width": test_width, "height": height})
            repo.click(trial=True)
            assert find('.mast .brand').evaluate("el => el.offsetHeight <= 40")
            assert find('#search span').evaluate("el => el.offsetHeight <= 24")
        page.set_viewport_size({"width": width, "height": height})
        step('GitHub repository link')
        assert find('.sky img').evaluate('img => img.naturalWidth === 2172 && img.naturalHeight === 724')
        # Sample across the balloon, flag and book spine. Compare colors as well
        # as alpha, since the sky behind the moving figures is opaque.
        samples = [
            f"document.querySelector('.{layer}').getContext('2d').getImageData({area}).data"
            for layer, area in [('air', '92,120,154,1'), ('air', '642,166,1,32'), ('river', '170,200,68,1')]
        ]
        still = '() => ' + ' && '.join(f'!{pixels}.some(Boolean)' for pixels in samples)
        if mobile:
            assert page.evaluate(still)
            page.emulate_media(reduced_motion="no-preference")
        for pixels in samples:
            first = page.wait_for_function(f"() => {{const data = {pixels}; return data.some(Boolean) && data}}")
            page.wait_for_function(f"prev => {pixels}.some((v,i) => v !== prev[i])", arg=first)
            first.dispose()
        if mobile:
            page.emulate_media(reduced_motion="reduce")
            page.wait_for_function(still)
        step('sky, river and reduced motion')
        for tab in ('labs', 'books'):
            click(f'[data-tab="{tab}"]')
            assert find('#grades [data-grade="0"]').get_attribute("aria-pressed") == 'true'
        page.reload()
        find('#grades [data-grade="0"][aria-pressed="true"]').wait_for()
        step('all grades across tabs and reload')
        for group in ('.service-links', '.service-cards'):
            links = find(group + ' a')
            assert links.evaluate_all('items=>items.map(a=>a.href)') == [
                'https://linoroute.com/', 'https://shop.linoroute.com/']
            assert links.evaluate_all("""items=>items.every(a=>a.target==='_blank' &&
                ['sponsored','noopener','noreferrer'].every(t=>a.relList.contains(t)))""")
        step('LinoRoute links')

        click('[data-action="skill"]')
        # Test both clipboard paths without writing to the user's clipboard.
        page.evaluate("""() => Object.defineProperty(navigator,'clipboard',{configurable:true,
            value:{writeText:async text=>{window.copied=text}}})""")
        for lang in ('zh', 'zh-Hant', 'en', 'ja'):
            find('.skill-lang').select_option(lang)
            readme = 'README.md' if lang == 'zh' else f'i18n/README.{lang}.md'
            text = (Path(__file__).resolve().parents[1] / readme).read_text(encoding='utf8')
            for index, selector in enumerate(('#copy-skill', '#copy-query')):
                prompt = find('.skill-prompt p').nth(index).text_content()
                assert prompt in text and '$' not in prompt and 'Codex' not in prompt
                click(selector)
                assert page.evaluate('window.copied') == prompt
            assert find('.skill-install details[open]').count() == 0
            assert find('.skill-install details').count() == 6
            for guide in find('.skill-install details').all():
                guide.locator('summary').click()
                assert guide.locator('p').is_visible()
                assert guide.locator('a').last.get_attribute('href') in text
                guide.locator('summary').click()
            assert find('#sheet').evaluate('el => el.scrollWidth <= el.clientWidth + 1')
        page.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined})")
        click('#copy-query')
        assert page.evaluate('window.getSelection().toString()') == prompt
        page.evaluate('delete navigator.clipboard')
        step('localized Skill prompts and platform guides')
        click('#sheet [data-action=dismiss]')
        page.evaluate('window.scrollTo(0,0)')

        for selector, key in [('#grades [data-grade="7"]', 'Enter'),
                              ('#subjects [data-subject="数学"]', 'Space')]:
            find(selector).press(key)
            assert find(selector).evaluate("el=>el.matches(':focus[aria-pressed=true]')")
        assert page.evaluate("""() => {
            const selected = [...document.querySelectorAll('#filters [aria-pressed=true]')];
            const primary = getComputedStyle(document.querySelector('#feature'));
            return selected.length === 2 && selected.every(el =>
                getComputedStyle(el).backgroundColor === primary.backgroundColor &&
                getComputedStyle(el).color === primary.color);
        }""")
        step('keyboard focus and selected filters')

        for grade in range(1, 10):
            click(f'[data-grade="{grade}"]')
            ids = find('#results .book').evaluate_all('els=>els.map(e=>e.dataset.open)')
            assert ids and page.evaluate(
                '([ids,g])=>ids.every(id=>CATALOG.find(b=>b.id===id)?.grade===g)', [ids, grade])
            step(f'grade {grade}')

        click('[data-grade="1"]')
        click('#subjects [data-subject="数学"]')
        click('#volume')
        click('#menu button:text-is("上册")')
        assert find('#volume span').inner_text() == "上册"
        first = 'g35e4abdb4'
        target = f'#results [data-open="{first}"]'
        assert find(target).count() == 1
        if not mobile:
            click('[data-layout="list"]')
            assert find('#results.list .book').count() > 0
            click('[data-layout="grid"]')
        step('math, term, list')
        click(f'#results [data-save="{first}"]')
        click('[data-tab="saved"]')
        page.reload()
        find(target).wait_for()
        assert find('#results [data-save][aria-pressed="true"]').count() == 1
        step('persistent favorite')
        click(target)
        find('#graphic .stem-art').wait_for()
        assert f'#read/{first}/lesson/1' in page.url
        before = find('.stem-value').inner_text()
        click('#graphic input[type=range]')
        assert find('.stem-value').inner_text() != before
        click('.stem-reset')
        assert find('.stem-value').inner_text() == before
        click('[data-r="expand"]')
        assert find('.figure.expanded').is_visible()
        click('[data-r="expand"]')
        step('lesson, controls, reset, enlarge')
        click('#dock [data-r="next"]')
        assert find('#goto-page').input_value() == '2'
        click('[data-answer="0"]')
        assert find('.answers .wrong').count() == 1
        click('[data-answer="1"]')
        assert find('.answers .right').count() == 1 and '答对' in find('#feedback').inner_text()
        click('#dock [data-r="prev"]')
        assert find('#goto-page').input_value() == '1'
        step('turn and quiz')
        back()
        assert find(target).is_visible()
        click(f'#results [data-save="{first}"]')
        assert find('#results .empty').is_visible()
        step('back, remove favorite')

        search('初二物理上')
        assert page.evaluate("""()=>[...document.querySelectorAll('#hits .xrow')].every(e=>{
          const b=CATALOG.find(q=>q.id===e.dataset.open);
          return b.grade===8 && b.subject==='物理' && b.term==='上册';
        })""")
        click('#hits .xrow')
        find('#graphic #light').wait_for()
        click('[data-preset="2"]')
        assert find('[data-preset="2"]').get_attribute('aria-pressed') == 'true'
        assert '玻璃' in find('#light').text_content()
        step('search, refraction')
        click('#dock [data-r="contents"]')
        click('#sheet [data-lesson="3"]')
        assert find('#graphic .stem-art').count() == 1
        assert find('#goto-page').input_value() == '3'
        find('#goto-page').fill('1')
        find('#goto-page').press('Enter')
        find('#light').wait_for()
        step('lesson index and page jump')
        click('[data-r="share"]')
        assert find('#sheet input').input_value() == page.url.split('index.html')[-1]
        click('#sheet [data-action="dismiss"]')
        step('file URL sharing')

        click('[data-mode="pdf"]')
        assert find('[data-r="choose"]').is_visible()
        assert not any('/vendor/pdfjs/' in r for r in requests)
        find('#local-pdf').set_input_files({
            'name': 'colours.pdf', 'mimeType': 'application/pdf', 'buffer': sample(),
        })
        find('.paper canvas').first.wait_for(timeout=12500)
        assert find('.paper canvas').first.evaluate('c=>c.height/c.width') == 1.5
        assert '本机' in find('.paper-bar').inner_text()
        assert not find('[data-hot]').count()
        click('[data-r="bigger"]')
        find('.paper canvas').first.wait_for()
        click('[data-r="replace"]')
        assert find('[data-r="choose"]').is_visible()
        step('local PDF, zoom, replace')
        back()
        click('[data-action="recent"]')
        click('#sheet [data-resume]')
        find('#light').wait_for()
        back()
        step('recent reading')
        click('[data-tab="labs"]')
        assert find('.service-links').is_hidden() and find('.service-panel').is_hidden()
        groups = 0
        for grade in range(1,10):
            click(f'[data-grade="{grade}"]')
            size = find('.lab-preview').count()
            assert size > 0 and size == find('.lab-preview > svg').count(), (grade,size)
            groups += size
            step(f'activity previews {grade}')
        click('[data-grade="8"]')
        click('#subjects [data-subject="数学"]')
        click('.lab-preview')
        find('#graphic .stem-art').wait_for()
        assert find('#goto-page').input_value() == '3'
        click('#dock [data-r="contents"]')
        click('#sheet [data-lesson="1"]')
        click('[data-preset="1"]')
        click('.playback button')
        page.wait_for_function("document.querySelector('.playback input')?.value==='1000'")
        step('math preview and triangle animation')
        back()
        assert find('#results.labs').is_visible()
        assert find('#subjects [data-subject="数学"]').get_attribute('aria-pressed') == 'true'
        step('return to filtered activities')
        external=[r for r in requests if r.startswith(('http:', 'https:', 'ws:', 'wss:'))]
        assert not external, external
        print(f'PASS {width}x{height}: {len(checks)} checkpoints, {groups} visible activity cards, '
              f'{len(external)} network requests, {len(errors)} browser errors')
    except Exception:
        print(f'FAILED {width}x{height} after {checks[-1:]}, {page.url}, errors={errors[:3]}')
        raise
    finally:
        context.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        chrome=playwright.chromium.launch(channel='chrome',headless=True)
        try:
            for is_mobile in (False,True):
                check_site(chrome,is_mobile)
        finally:
            chrome.close()
