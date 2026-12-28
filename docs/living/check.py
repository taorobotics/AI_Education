"""Smoke tests for both the portable reader and its unbundled sources."""
from pathlib import Path
from math import asin,radians,degrees,sin
from itertools import product
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
src=Path(__file__).resolve().parent/'index.html'
bundle=root/'output'/'living-book.html'
assert bundle.stat().st_size<80*1024
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    for width in [1440,360]:
        page=b.new_page(viewport={'width':width,'height':900},has_touch=width==360,is_mobile=width==360)
        failures=[]
        page.on('pageerror',lambda err:failures.append(str(err)))
        page.on('request',lambda req:failures.append(req.url) if req.url.startswith('http') else None)
        page.set_default_timeout(4500)
        page.goto((src if width==1440 else bundle).as_uri(),wait_until='networkidle')
        def expect_fit():
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        def action(selector):
            el=page.locator(selector)
            if width==360:el.tap()
            else:el.click()
        def anchor(state):
            page.evaluate('(s)=>location.hash=s',state)
            page.wait_for_timeout(60)
        def data():
            return page.locator('#readout strong').all_inner_texts()
        def drag(selector, start, end):
            session=page.context.new_cdp_session(page)
            def pos(point):
                return page.locator(selector).evaluate('(svg,xy)=>{const p=new DOMPoint(...xy).matrixTransform(svg.getScreenCTM());return {x:p.x,y:p.y}}',point)
            a,b=pos(start),pos(end)
            session.send("Input.dispatchTouchEvent",dict(type="touchStart",touchPoints=[a]))
            for i in range(1,9):
                point={k:a[k]+(b[k]-a[k])*i/8 for k in a}
                session.send("Input.dispatchTouchEvent",dict(type="touchMove",touchPoints=[point]))
            session.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
            session.detach()
            page.wait_for_timeout(120)
        expect_fit()
        if width==360:
            drag('#math',[243,92],[316,228])
            assert 'x=316&y=228' in page.url,page.url
            action('#reset')
        action('#pin')
        action('#presets button:nth-child(3)')
        page.wait_for_timeout(390)
        action('#playBtn')
        page.wait_for_timeout(330)
        action('#playBtn')
        p=int(page.locator('#timeline').input_value())
        assert 0<p<1000
        page.wait_for_timeout(110)
        assert int(page.locator('#timeline').input_value())==p
        action('#pin')
        page.locator('#timeline').fill('1000')
        assert data()[3]=='180°'
        action('#choices button:nth-child(2)')
        assert '内错角' in page.locator('#questionText').inner_text()
        action('#focus')
        expect_fit()
        action('#focus')
        for x in [104,139,140,141,243,420,456]:
            for y in [90,244]:
                anchor(f'lesson=math&x={x}&y={y}&step=1000')
                n=data()
                assert abs(sum(float(angle[:-1]) for angle in n[:3])-180)<.001,n
                if x in (139,141):assert n[0]!='90°',n
                expect_fit()
        action('[data-topic=light]')
        page.wait_for_timeout(580)
        assert page.locator('#light').is_visible() and page.locator('#math').is_hidden()
        assert data()[1]=='32°'
        if width==360:
            drag('#light',[174.6,86.6],[140,141])
            assert 'angle=70' in page.url,page.url
        for medium,angle in product(['air','water','glass'],[0,5,27,45,63,70]):
            anchor(f'lesson=light&angle={angle}&medium={medium}&step=1000')
            expect_fit()
            expected=degrees(asin(sin(radians(angle))/{'air':1,'water':4/3,'glass':1.5}[medium]))
            assert abs(float(data()[1][:-1])-expected)<=.051
        lamp=page.locator('#light [data-k=lamp]')
        lamp.press('Home')
        assert 'angle=0&' in page.url,page.url
        lamp.press('End')
        assert 'angle=70&' in page.url,page.url
        action('#pin')
        action('#presets button:nth-child(2)')
        old=data()
        page.reload(wait_until='networkidle')
        assert data()==old and page.locator('.memory path').count()==2
        action('#share')
        assert page.locator('#shareUrl').input_value().startswith('#lesson=light')
        page.locator('dialog button').click()
        page.locator('#timeline').fill('140')
        assert page.locator('[data-k=incoming]').get_attribute('transform').startswith('translate(0 -130) scale(1 60.')
        action('#reset')
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_timeout(100)
        action('#playBtn')
        assert page.locator('#timeline').input_value()=='0'
        action('#playBtn')
        assert page.locator('#timeline').input_value()=='1000'
        action('[data-topic=math]')
        assert page.locator('.flip').count()==0
        assert not failures,failures
        print('PASS',width)
        page.close()
    b.close()
