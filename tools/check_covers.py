"""Exercise cover selection and fallbacks with Chrome, without fetching any remote assets."""
from base64 import b64encode
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


SITE = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
HOSTS = {f'r{i}-ndr.ykt.cbern.com.cn' for i in range(1, 4)}
PORTRAIT = '''<svg xmlns="http://www.w3.org/2000/svg" width="240" height="330">
<rect width="240" height="330" fill="#2e648b"/><circle cx="120" cy="140" r="73" fill="#ffda70"/>
</svg>'''
LANDSCAPE = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"/>'
# A 1.42:1 jacket. Red is the back, blue and green (in order) are the front.
SPREAD = '''<svg xmlns="http://www.w3.org/2000/svg" width="426" height="300" viewBox="0 0 426 300">
<rect width="213" height="300" fill="#b22726"/>
<rect x="213" width="106" height="300" fill="#196ab2"/>
<rect x="319" width="107" height="300" fill="#15936f"/>
</svg>'''

# Stable sample pairs from the catalog and the platform's thumbnail metadata.
# Other records can use a thumbnail asset distinct from their document ID.
SAMPLES = {
    'g5172c7e8a': '4f64356a-8df7-4579-9400-e32c9a7f6718',  # 八年级语文上册
    'g028182dcc': '8f907d12-14b5-44ba-b042-0ffbc46e085b',  # 八年级语文下册
    'g8c2f6a2f8': '1c73b348-e8b6-47d6-84b0-6dbacbe28268',  # 一年级语文上册
    'gb6154b8fb': 'b87e153f-a64c-451a-aa6c-6ed9ac7d6821',  # 一年级语文下册
    's7775818df': '7775818d-f3ac-4f53-b43d-af3918a8634a',  # 一年级语文上册，五四制
    'g35e4abdb4': 'c3e06fe4-c6b3-49cb-8727-4f8ff69bbfbc',  # 一年级数学上册，人教版
    'gbd66a3703': 'e9a3cef0-a95c-4ad6-93c2-eb0aaadc8891',  # 一年级数学上册，北师大版
}
ATLAS = 'g37ccb1288'


def check_front(cover):
    # Check the visible crop, not only the class name. Decode the screenshot
    # in Chrome to avoid saving fixtures or requiring an image library.
    png = b64encode(cover.screenshot(animations='disabled')).decode('ascii')
    left, right = cover.page.evaluate("""async data => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);
        return [0.25, 0.75].map(x =>
            Array.from(ctx.getImageData(canvas.width*x, canvas.height/2, 1, 1).data));
    }""", png)
    assert left[2] > max(left[:2]) and right[1] > max(right[0], right[2]), (left, right)


def check(browser, mode, mobile=False):
    offline = mode == 'offline'
    width, height = (390, 844) if mobile else (1440, 900)
    context = browser.new_context(
        viewport={'width': width, 'height': height}, locale='zh-CN',
        has_touch=mobile, is_mobile=mobile, reduced_motion='reduce',
        offline=offline, service_workers='block',
    )
    requested, errors = set(), []

    def intercept(route):
        req = route.request
        url = urlsplit(req.url)
        if url.scheme == 'file':
            return route.continue_()
        # Deny everything except the synthetic responses below. This includes
        # unrelated requests such as alternate image hosts or remote scripts.
        if (offline or req.resource_type != 'image' or url.scheme != 'https'
                or url.hostname not in HOSTS or not url.path.startswith('/edu_product/esp/')):
            errors.append(f'Unexpected request: {req.url}')
            return route.abort()
        requested.add(req.url)
        if mode == '404':
            return route.fulfill(status=404, content_type='text/plain', body='Missing cover')
        image = {'landscape': LANDSCAPE, 'spread': SPREAD}.get(mode, PORTRAIT)
        return route.fulfill(status=200, content_type='image/svg+xml', body=image)

    context.route('**/*', intercept)
    page = context.new_page()
    # Exercise the indexed remote fallback even for first-row books with a
    # bundled thumbnail. The thumbnail path has a separate integration test.
    page.add_init_script("""Object.defineProperty(window, 'gradePreviewFor', {
        get: () => () => null, set: () => {}
    })""")
    page.set_default_timeout(4500)
    page.on('pageerror', lambda err: errors.append(str(err)))
    if offline:
        # Chromium may reject a request before it reaches the route handler.
        page.on('request', lambda r: errors.append(r.url)
                if offline and r.url.startswith(('http:', 'https:')) else None)
    find = page.locator

    def click(css):
        el = find(css)
        if mobile:
            el.tap()
        else:
            el.click()

    def book(book_id, scope='#results'):
        cover = find(f'{scope} [data-open="{book_id}"] .cover[data-book-id="{book_id}"]')
        cover.scroll_into_view_if_needed()
        return cover

    def visible_parts(cover):
        # Playwright considers opacity:0 visible. Include opacity and ancestor
        # styles so that both fully hidden labels and broken images are caught.
        return cover.evaluate("""el => {
            const shown = selector => [...el.querySelectorAll(selector)].some(x =>
                x.checkVisibility({opacityProperty:true, visibilityProperty:true}));
            return [shown('.art'), shown('.cover-label'), shown('img.original-cover')];
        }""")

    def fallback(cover):
        cover.locator('.cover-label').wait_for()
        assert cover.locator('.cover-label').text_content().strip() == '示意封面'
        assert 'has-original' not in cover.get_attribute('class').split()
        assert visible_parts(cover) == [True, True, False], cover.get_attribute('data-book-id')

    def original(book_id, scope='#results'):
        cover = book(book_id, scope)
        img = cover.locator('img.original-cover')
        img.wait_for()
        assert 'has-original' in cover.get_attribute('class').split()
        img.evaluate('im=>Promise.allSettled(im.getAnimations().map(a=>a.finished))')
        src, w, h = img.evaluate('im=>[im.currentSrc, im.naturalWidth, im.naturalHeight]')
        assert src == urls[book_id] and src in requested, (book_id, src, urls[book_id])
        classes = img.get_attribute('class').split()
        assert 'grade-strip' not in classes
        box = img.evaluate("""im => {
            const a = im.parentElement.getBoundingClientRect(), b = im.getBoundingClientRect();
            return [a.width, a.height, b.width, b.height];
        }""")
        assert abs(box[0] - box[2]) <= 1 and abs(box[1] - box[3]) <= 1, (book_id, box)
        if mode == 'spread':
            assert 'jacket-spread' in classes and (w, h) == (426, 300), (book_id, classes, w, h)
            check_front(cover)
        else:
            assert 'jacket-spread' not in classes and (w, h) == (240, 330), (book_id, classes, w, h)
        assert img.get_attribute('referrerpolicy') == 'no-referrer'
        assert visible_parts(cover) == [False, False, True], book_id
        assert page.evaluate('document.documentElement.scrollWidth - innerWidth') <= 1

    def search(text):
        find('#sheet .search-input').fill(text)
        find('#hits .xrow').first.wait_for()

    try:
        # These fixtures use grade 8 Chinese books, independent of the homepage default.
        page.goto(SITE + '#books?g=8')
        find('#results.grid .book .cover[data-book-id]').first.wait_for()
        urls = page.evaluate('Object.fromEntries(CATALOG.map(b=>[b.id, window.coverFor(b)]))')
        for key, asset in SAMPLES.items():
            assert asset in urls[key], (key, urls[key])
        assert urls[ATLAS] == ''
        assert len({urls[key] for key in SAMPLES}) == len(SAMPLES)
        first = book('g5172c7e8a')
        if mode == 'spread':
            original('g5172c7e8a')
            click('#search')
            search('一年级语文上册')
            original('g8c2f6a2f8', '#hits')
        elif mode != 'success':
            fallback(first)
            if offline:
                assert page.evaluate('!navigator.onLine') and not requested
            else:
                assert urls['g5172c7e8a'] in requested
            click('#search')
            search('一年级语文上册')
            hit = book('g8c2f6a2f8', '#hits')
            fallback(hit)
            if not offline:
                assert urls['g8c2f6a2f8'] in requested
            else:
                page.wait_for_load_state('networkidle')
                assert not errors and not requested, errors
                print(f'PASS  {width}×{height} offline (no remote requests)')
                offline = False
                context.set_offline(False)
                original('g8c2f6a2f8', '#hits')
                mode = 'reconnected'
        else:
            original('g5172c7e8a')
            grid = find('#results.grid .book .cover')
            assert grid.count() == find('#results .book').count() >= 2
            assert grid.evaluate_all('els=>els.every(e=>e.dataset.bookId===e.closest(".book").dataset.open)')
            # The first screen must not request the entire catalog or the last
            # off-screen row. Scrolling to it should initiate its own request.
            far = grid.evaluate_all('''els => els.filter(e=>e.getBoundingClientRect().top>innerHeight)
                                       .map(e=>e.dataset.bookId).reverse()''')
            unseen = [key for key in far if urls[key] and urls[key] not in requested]
            assert unseen, (len(far), len(requested))
            original(unseen[0])
            click('#subjects [data-subject="语文"]')
            original('g028182dcc')
            click('#grades [data-grade="1"]')
            click('#subjects [data-subject="语文"]')
            original('g8c2f6a2f8')
            original('s7775818df')
            click('#volume')
            click('#menu button:text-is("下册")')
            assert not find('#results [data-open="g8c2f6a2f8"]').count()
            original('gb6154b8fb')
            click('#volume')
            click('#menu button:text-is("上册")')
            click('#subjects [data-subject="数学"]')
            original('g35e4abdb4')
            original('gbd66a3703')
            if not mobile:
                click('[data-layout="list"]')
                original('g35e4abdb4', '#results.list')
                click('[data-layout="grid"]')
                original('gbd66a3703', '#results.grid')
            click('#search')
            search('一年级语文上册')
            original('g8c2f6a2f8', '#hits')
            search('八年级语文下册')
            assert not find('#hits [data-open="g8c2f6a2f8"]').count()
            original('g028182dcc', '#hits')
            search('八年级地理图册上册 未标修订')
            atlas = book(ATLAS, '#hits')
            fallback(atlas)
            assert not atlas.locator('img[src]').count()
            click('#sheet [data-action="dismiss"]')
            original('g35e4abdb4')
            click('#grades [data-grade="8"]')
            click('#edition')
            click('#menu button:text-is("未标修订")')
            if find('#subjects [data-subject="地理图册"]').count():
                click('#subjects [data-subject="地理图册"]')
            else:
                click('#subjects [data-action="subjects"]')
                click('#sheet [data-subject="地理图册"]')
            fallback(book(ATLAS))
            assert page.evaluate('document.documentElement.scrollWidth - innerWidth') <= 1
        assert not errors, errors[:5]
        assert requested <= set(urls.values()), 'Only indexed covers may load'
        print(f'PASS  {width}×{height} {mode} ({len(requested)} mocked cover URLs)')
    finally:
        context.close()


def check_grade_shelves(browser, site=SITE):
    """Each first row should need only one small image, even without the CDN."""
    page = browser.new_page(viewport={'width': 1440, 'height': 860}, reduced_motion='reduce')
    page.route('**/*.cbern.com.cn/**', lambda route: route.abort())
    try:
        page.goto(site)
        for grade in range(1, 10):
            page.locator(f'#grades [data-grade="{grade}"]').click()
            images = page.locator('#results .book .grade-strip')
            images.nth(5).wait_for(timeout=15000)
            assert images.count() == 6
            assert images.evaluate_all("""(imgs,grade)=>imgs.every((img,slot)=>{
                const book=img.closest('.cover'), box=book.getBoundingClientRect();
                const strip=img.getBoundingClientRect();
                return img.src.endsWith('/grades/'+grade+'.webp') &&
                    img.naturalWidth===1800 && img.naturalHeight===424 &&
                    Math.abs(strip.x+slot*box.width-box.x)<1 &&
                    Math.abs(strip.width-6*box.width)<1 &&
                    Math.abs(strip.height-box.height)<1;
            })""", grade), grade
        print('PASS  9 grade previews · 54 book positions')
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as p, p.chromium.launch(channel='chrome', headless=True) as browser:
        check_grade_shelves(browser)
        for mobile in (False, True):
            for scenario in ('offline', '404', 'landscape', 'spread', 'success'):
                check(browser, scenario, mobile)
