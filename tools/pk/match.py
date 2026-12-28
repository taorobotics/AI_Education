"""Exercise the offline two-player lesson with real Chrome keyboard and multi-touch input.

Run: python tools/pk/match.py
Uses the distributed pk.html when present. Pass --src to test an unbundled build
using a disposable local document under tmp/pk-match.
"""
from argparse import ArgumentParser
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
KEYS = ('aszx', 'klnm')


@contextmanager
def entry(use_sources):
    page = ROOT / 'pk.html'
    if not use_sources and page.exists():
        yield page
        return
    target = ROOT / 'tmp/pk-match'
    target.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=target) as temp:
        page = Path(temp) / 'match.html'
        css = ROOT / 'src/pk.css'
        if css.exists():
            style = f'<link rel="stylesheet" href="{css.as_uri()}">'
        else:
            print('Source fallback: sizing fixture only, final styling not checked.')
            style = '''<style>svg{width:24px;height:16px}.players{display:flex}
            .player{width:48%}.picks{display:grid;grid-template-columns:1fr 1fr}
            .answer{height:68px}[hidden]{display:none!important}</style>'''
        scripts = '\n'.join((ROOT / f'src/pk-{module}.js').read_text(encoding='utf-8')
                            for module in ('words', 'engine', 'ui', 'teacher', 'race'))
        page.write_text(f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
          {style}<body><header id="top"></header><main id="stage"></main>
          <dialog id="panel"></dialog><div id="notice"></div>
          <script id="lesson-data" type="application/json">null</script>
          <script>{scripts}\nPK.launch();</script></body></html>''', encoding='utf-8')
        yield page


def exercise(browser, file):
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900},
                              has_touch=True, locale='zh-CN', offline=True,
                              reduced_motion='reduce')
    p = ctx.new_page()
    p.set_default_timeout(4000)
    cdp = ctx.new_cdp_session(p)
    errors, external, checks = [], [], []
    p.on('pageerror', lambda err: errors.append(str(err)))
    p.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    p.on('request', lambda req: external.append(req.url) if req.url.startswith(('https:', 'http:')) else None)
    # Control performance.now(), RAF and timers together, including tab suspension.
    epoch = datetime(2026, 1, 1, tzinfo=timezone.utc)
    p.clock.install(time=epoch)
    p.clock.pause_at(epoch + timedelta(seconds=10))
    p.goto(file.as_uri())
    find, press, advance = p.locator, p.keyboard.press, p.clock.run_for

    def step(name):
        assert not errors, (name, errors)
        assert not external, (name, external)
        checks.append(name)

    def scene(expected):
        actual = find('body').get_attribute('data-scene')
        assert actual == expected, (expected, actual, checks[-1:])

    def action(name):
        find(f'button[data-do="{name}"]:visible').first.click()

    def configure(name, value):
        action(name)
        find(f'#panel [data-keyname="{name}"][data-val="{value}"]').click()

    def launch(button='start'):
        action(button)
        scene('countdown')
        action('begin')
        assert find('body').get_attribute('data-scene') == 'race', (
            'Clicking the centre of the immediate-start button did not begin the match',
            find('[data-do="begin"]').evaluate("""b=>{
                const r=b.getBoundingClientRect();
                return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,120);
            }"""))

    def scores(left, right):
        values = find('.score strong, .final-team strong').all_text_contents()
        assert values == [str(left),str(right)], (values, checks[-1:])

    def question():
        scene('race')
        # Find the answer by looking up the *visible* prompt in the teachers' word
        # bank. Never use the private game instance or its answer key.
        text = find('.prompt h2').all_text_contents()
        assert len(text) == 2 and text[0] == text[1]
        word = p.evaluate("prompt=>PK.s.bank.words.find(w=>w.en===prompt||w.zh===prompt)", text[0])
        key = 'zh' if word['en'] == text[0] else 'en'
        options = [find(f'[data-side="{i}"] span').all_text_contents() for i in range(2)]
        assert len(set(options[0])) == 4 and sorted(options[0]) == sorted(options[1])
        assert all(a != b for a, b in zip(*options))
        assert not find('.good, .bad, .meaning').count()
        return word['en'], [side.index(word[key]) for side in options]

    def answer(indexes, left=True, right=True):
        for i, correct in enumerate((left, right)):
            press(KEYS[i][(indexes[i] + int(not correct)) % 4])
        scene('reveal')
        assert find('.answer:disabled').count() == 8 and find('.answer.good').count() == 2
        assert find('.answer.bad').count() == 2 - left - right

    def two_fingers(indexes):
        # One protocol event with two contacts, not two sequential synthetic clicks.
        points = []
        for i, idx in enumerate(indexes):
            box = find(f'[data-side="{i}"][data-choice="{idx}"]').bounding_box()
            points.append({'id':i+1, 'x':box['x']+box['width']/2, 'y':box['y']+box['height']/2})
        cdp.send('Input.dispatchTouchEvent', {'type':'touchStart', 'touchPoints':points})
        cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd', 'touchPoints':[]})
        scene('reveal')

    try:
        scene('home')
        action('test')
        for key in ''.join(KEYS):
            press(key)
        assert find('[data-try].checked').count() == 8
        press('Escape')
        configure('count',4)
        configure('direction','mixed')
        configure('seconds',5)
        step('eight keys, mixed questions and limit')

        action('start')
        assert find('#count-num').inner_text() == '3'
        advance(800)
        assert find('#count-num').inner_text() == '2'
        press('Escape')
        advance(3500)
        scene('home')
        step('countdown cancellation clears pending start')
        action('start')
        press('m')
        p.keyboard.down('a')
        advance(1550)
        assert find('#count-num').inner_text() == '1'
        advance(800)
        p.keyboard.down('a')  # repeated held key must not answer the first question
        p.keyboard.up('a')
        scene('race')
        assert find('.locked:visible').count() == 0
        scores(0,0)
        step('no early key or held key across countdown')

        discarded, picks = question()
        # Browsers may emit a compatibility click after a touchscreen contact.
        # It must not count as another answer. Ignore non-primary pointers and IME keys.
        first_button = find('.answer').first
        first_button.dispatch_event('click', {'detail':1})
        first_button.dispatch_event('pointerdown', {'button':2,'pointerType':'mouse'})
        p.dispatch_event('body','keydown',{'code':'KeyA','isComposing':True})
        assert find('.locked:visible').count() == 0
        step('synthetic click, right button and composition key are ignored')
        press(KEYS[0][picks[0]])
        press(KEYS[0][(picks[0]+1)%4])
        press('Space')
        assert find('.blue .locked').is_visible()
        assert find('.blue .answer:visible').count() == 0 and find('.orange .answer:visible').count() == 4
        assert not find('.good, .bad, .meaning').count()
        scores(0,0)
        step('locked answer, no early feedback, no resubmission')

        advance(1100)
        press('p')
        assert find('dialog[open][data-view="pause"]').count() == 1
        assert find('#seconds').text_content() == '4'
        advance(9000)
        press(KEYS[1][(picks[1]+1)%4])
        press('p')
        assert find('#seconds').text_content() == '4' and find('.blue .locked').is_visible()
        press(KEYS[1][picks[1]])
        scene('reveal')
        scores(1,1)
        step('pause preserves a submitted answer and the exact countdown')
        action('skip')
        name, picks = question()
        assert discarded != name and find('.counter b').text_content() == '1'
        scores(0,0)
        step('void a revealed question and restore both scores')

        two_fingers(picks)
        scores(1,1)
        advance(1100)
        press('a')
        press('m')
        scores(1,1)
        assert find('.answer.good').count() == 2
        step('real multi-touch, no double scoring')
        press('Space')
        assert '中译英' in find('.counter').inner_text()
        missed_both, picks = question()
        answer(picks,False,False)
        scores(1,1)
        action('next')
        step('alternating language and wrong answers')

        _, picks = question()
        p.evaluate("window.dispatchEvent(new Event('blur'))")
        assert find('dialog[open][data-view="pause"]').count() == 1
        advance(6500)
        action('resume')
        answer(picks)
        scores(2,2)
        press('Space')
        step('window blur pauses the clock')
        _, picks = question()
        answer(picks)
        press('Space')
        scene('finished')
        scores(3,3)
        assert find('.miss').count() == 1
        original_names = find('.final-team b').all_text_contents()
        step('tie and shared mistake review')

        action('overtime')
        missed_one, picks = question()
        assert find('.counter b').text_content() == '5'
        answer(picks,True,False)
        press('Space')
        scene('finished')
        scores(4,3)
        assert not find('[data-do="overtime"]').count()
        assert find('.miss b').all_text_contents() == [missed_both,missed_one]
        step('overtime winner and two-sided mistakes first')

        launch('practice')
        first, _ = question()
        assert first in (missed_both,missed_one)
        action('skip')
        second, picks = question()
        assert {first,second} == {missed_both,missed_one}
        assert '/ 1' in find('.counter span').text_content()
        answer(picks,False,True)
        press('Space')
        scores(0,1)
        assert find('.miss b').all_text_contents() == [second]
        step('practice limited to missed words, skip without reserves')
        launch('practice')
        word, picks = question()
        assert word == second
        answer(picks)
        press('Space')
        scores(1,1)
        assert not find('[data-do="practice"]').count()
        step('one-word practice draws distractors from full bank')
        launch('swap')
        assert find('.player-head b').all_text_contents() == original_names[::-1]
        assert question() == (word,picks)
        scores(0,0)
        action('skip')
        scene('home')
        step('side swap reuses question, empty match returns home')

        launch()
        _, picks = question()
        press(KEYS[0][picks[0]])
        advance(4200)
        assert find('#seconds').text_content() == '1'
        action('pause')
        advance(2500)
        action('resume')
        advance(600)
        scene('race')
        advance(300)
        scene('reveal')
        scores(1,0)
        assert '未作答' in find('.orange .score small').inner_text()
        press(KEYS[1][picks[1]])
        scores(1,0)
        step('timeout at the remaining deadline, late key ignored')
        action('next')
        action('end')
        action('keepPlaying')
        scene('race')
        action('end')
        action('finishNow')
        scene('finished')
        scores(1,0)
        assert '1 题' in find('.final > p').text_content()
        action('lobby')
        step('early finish excludes unrevealed question')
        configure('seconds',0)
        launch()
        assert find('#seconds').text_content() == '∞'
        p.clock.fast_forward(90000)
        _, picks = question()
        answer(picks)
        scores(1,1)
        step('unlimited mode')
        print(f'PASS {len(checks)} scenarios, {len(errors)} browser errors, {len(external)} network requests')
    except Exception:
        print('After:', checks[-1:] or ['loading'], 'scene:', find('body').get_attribute('data-scene'))
        print('Errors:', errors, 'external:', external)
        raise
    finally:
        ctx.close()


if __name__ == '__main__':
    parser=ArgumentParser()
    parser.add_argument('--src',action='store_true',help='Use unbundled sources instead of pk.html')
    args=parser.parse_args()
    with entry(args.src) as lesson, sync_playwright() as playwright:
        print('Testing', lesson.relative_to(ROOT))
        chrome=playwright.chromium.launch(channel='chrome',headless=True)
        try:
            exercise(chrome,lesson)
        finally:
            chrome.close()
