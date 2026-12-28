"""Capture the README examples using bundled grade previews and standalone lesson.

Run python tools/screenshots.py with Playwright and Chrome installed.
Chrome encodes the WebP files directly. There is no image editing or mock content.
"""
import base64
import re
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'docs/images'
INDEX = (ROOT / 'index.html').as_uri()
LESSON = (ROOT / 'pk.html').as_uri()


def ready(page):
    page.mouse.move(1, 1)
    page.evaluate("""async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(image=>image.loading!=='lazy').map(image=>image.decode()));
      await new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }""")


def capture(page, name, quality=88):
    ready(page)
    assert page.evaluate('scrollX===0 && scrollY===0 && document.documentElement.scrollWidth<=innerWidth')
    assert not page.locator('.facsimile:visible, #notice.show, #notice.visible').count()
    client = page.context.new_cdp_session(page)
    # Ask Chromium to rasterize the same viewport at a higher resolution, so
    # diagrams and CJK text stay sharp when the README is viewed on a HiDPI screen.
    # A narrow Chrome surface reserves a scrollbar gutter during CDP capture.
    # Frame the first two rows inside that gutter on mobile.
    frame = {'width': 375, 'height': page.viewport_size['height'], 'scale': 2} if name == 'mobile' else {
        **page.viewport_size, 'scale': 1.5,
    }
    encoded = client.send('Page.captureScreenshot', {
        'format': 'webp', 'quality': quality, 'fromSurface': True, 'captureBeyondViewport': False,
        'clip': {'x': 0, 'y': 0, **frame},
    })['data']
    client.detach()
    data = base64.b64decode(encoded)
    assert data[:4] == b'RIFF' and data[8:12] == b'WEBP'
    (DEST / f'{name}.webp').write_bytes(data)
    print(f'{name:<12}{len(data):>9,} bytes')
    return len(data)


def shelf(page, mobile=False):
    page.goto(INDEX)
    page.locator('#results .book').first.wait_for()
    page.locator('#results .book .grade-strip').first.wait_for()
    ready(page)
    # Stop between two rows so the screenshot does not include cut-off covers.
    last = 3 if mobile else 5
    cards = page.locator('#results .tile')
    bounds = cards.nth(last).bounding_box()
    next_top = cards.nth(last + 1).bounding_box()['y']
    end = bounds['y'] + bounds['height']
    assert next_top > end
    page.set_viewport_size({'width':page.viewport_size['width'], 'height':round(end+.76*(next_top-end))})
    page.locator('#results .book .grade-strip').nth(last).wait_for()
    return capture(page, 'mobile' if mobile else 'bookshelf', quality=86)


def reader(page, light):
    book = 'g87a8088c1' if light else 'gb5ca0b733'
    page.set_viewport_size({'width':1300, 'height':915})
    page.goto(f'{INDEX}#read/{book}/lesson/1')
    page.locator('#graphic .scene').wait_for()
    if light:
        lamp = page.locator('#light [data-k="lamp"]')
        lamp.press('Shift+ArrowUp')
        lamp.press('Shift+ArrowUp')
        assert lamp.get_attribute('aria-valuenow') == '55'
    else:
        page.locator('.playback button').click()
        assert page.locator('.playback input').input_value() == '1000'
    page.locator('#folio h1').click()
    return capture(page, 'refraction' if light else 'triangle', quality=90)


def teacher(page):
    page.set_viewport_size({'width':1280, 'height':889})
    page.goto(LESSON+'?grade=5')
    page.locator('[data-do="edit"]').click()
    assert page.locator('#bank-name').input_value() == '在路上'
    assert page.locator('#checks').inner_text() == '词表检查通过'
    return capture(page, 'editor', quality=88)


def race(page):
    page.set_viewport_size({'width':1440, 'height':900})
    page.goto(LESSON+'?grade=5')
    # Look at the generated lesson plan to choose a clear example. The displayed
    # question, timer, scores and markings all come from actual keyboard play.
    for attempt in range(12):
        if attempt:
            page.reload()
        plan = page.evaluate('PK.prepare().plan()')
        if plan[4]['prompt'] in {'bridge','forest','village','valley','island','river'}:
            break
    page.locator('[data-do="start"]').click()
    page.locator('[data-do="begin"]').click()
    page.locator('.race').wait_for()
    for i, question in enumerate(plan[:5]):
        assert page.locator('.prompt h2').first.inner_text() == question['prompt']
        left, right = question['correct']
        page.keyboard.press('aszx'[(left + (i == 1)) % 4])
        page.keyboard.press('klnm'[(right + (i in (2,4))) % 4])
        if i < 4:
            page.keyboard.press('Space')
    assert page.locator('.score strong').all_text_contents() == ['4','3']
    assert page.locator('.good').count()==2 and page.locator('.bad').count()==1
    return capture(page, 'flight', quality=85)


def main():
    DEST.mkdir(exist_ok=True,parents=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome',headless=True)
        def create(mobile):
            ctx = browser.new_context(
                is_mobile=mobile, has_touch=mobile, locale='zh-CN',
                device_scale_factor=1, reduced_motion='reduce',
                viewport={'width':390,'height':844} if mobile else {'width':1440,'height':900})
            page = ctx.new_page()
            page.on('pageerror', lambda err: errors.append(str(err)))
            page.route(re.compile('^https?://'),lambda route:route.abort())
            return page

        desk = create(False)
        size = (shelf(desk)+reader(desk,True)+reader(desk,False)+teacher(desk)+race(desk)
                +shelf(create(True),mobile=True))
        browser.close()
    assert not errors, errors
    print(f'Total {size:,} bytes. External requests blocked.')


if __name__=='__main__':
    main()
