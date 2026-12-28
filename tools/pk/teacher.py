"""Offline Chrome smoke test for the teacher workflow. Run after tools/pk/build.py."""
import argparse
import csv
import io
import json
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
PRIVATE = '其他班级-只留本地-1159'
NAME = '六年级「山水」& <b>山谷</b>'
PAYLOAD = '</script><script>window.__wordPayload=1</script><i id="word-payload">中文</i>'
ROWS = [
    ('bridge', '桥梁', 'She said, "Cross the bridge."'),
    ('river', '河流', PAYLOAD),
    ('valley', '山谷', '=1+2'),
    ('forest', '森林', 'The forest is quiet.'),
    ('look up', '抬头看', 'Look up at the sky.'),
    ('island', '岛屿', 'An island in the sea.'),
]


def fixture(folder):
    """Exercise source JS while the standalone page is being designed."""
    scripts = '\n'.join((ROOT / 'src' / f'pk-{part}.js').read_text(encoding='utf8')
                        for part in ('words', 'engine', 'ui', 'teacher', 'race'))
    file = folder / 'fixture.html'
    file.write_text('''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<title>离线测试</title><style>svg{width:20px;height:20px}dialog{max-height:90vh}</style>
</head><body><header id="top"></header><main id="stage"></main>
<dialog id="panel"></dialog><div id="notice"></div>
<script id="lesson-data" type="application/json">null</script>
<script>''' + scripts + '\nPK.launch();</script></body></html>', encoding='utf8')
    return file


def click(page, action, scope=''):
    page.locator(f'{scope} button[data-do="{action}"]').first.click()


def panel(page, view):
    page.locator(f'#panel[open][data-view="{view}"]').wait_for()


def cell(page, index, field):
    return page.locator(f'.word-row[data-row="{index}"] input[data-field="{field}"]')


def download(page, action, file):
    with page.expect_download() as event:
        click(page, action)
    item = event.value
    assert item.suggested_filename.endswith(file.suffix)
    item.save_as(file)
    assert file.stat().st_size


def check_text(page):
    assert page.evaluate('window.__wordPayload === undefined')
    assert page.locator('#word-payload').count() == 0


def prepare_bank(page, folder):
    click(page, 'library', '#stage')
    panel(page, 'library')
    assert page.locator('[data-bank^="sample-"]').count() >= 9
    click(page, 'use', '[data-bank="sample-2"]')
    assert page.evaluate('PK.s.bank.grade') == 2
    click(page, 'edit')
    page.fill('#bank-name', PRIVATE)
    click(page, 'save')
    private_id = page.evaluate('PK.s.bank.id')
    assert private_id.startswith('local-')
    assert page.evaluate('WordBank.samples[1].name') != PRIVATE

    click(page, 'library', '#stage')
    click(page, 'create')
    click(page, 'save')
    assert page.locator('#bank-name').evaluate('e=>e===document.activeElement')
    page.fill('#bank-name', NAME)
    page.select_option('#bank-grade', '6')
    click(page, 'paste')
    page.fill('#paste-area', 'en,zh,hint\n"bridge,桥梁,未闭合')
    assert page.locator('[data-do="insert"]').is_disabled()
    tsv = io.StringIO()
    csv.writer(tsv, dialect='excel-tab').writerows([('英文', '中文', '例句'), *ROWS])
    page.fill('#paste-area', tsv.getvalue())
    click(page, 'insert')
    panel(page, 'editor')
    assert page.locator('.word-row').count() == 6
    assert cell(page, 1, 'hint').input_value() == PAYLOAD
    check_text(page)
    click(page, 'append')
    cell(page, 6, 'en').fill('BRIDGE')
    cell(page, 6, 'zh').fill('大桥')
    click(page, 'save')
    assert '重复' in page.inner_text('#checks.error')
    assert cell(page, 6, 'en').evaluate('e=>e===document.activeElement')
    cell(page, 6, 'en').fill('road')
    cell(page, 6, 'zh').fill('')
    assert '中文' in page.inner_text('#checks.error')
    click(page, 'drop', '.word-row[data-row="6"]')
    assert page.evaluate('WordBank.all().length') == 1

    backup = folder / '山水.csv'
    download(page, 'csv', backup)
    assert backup.read_bytes().startswith(b'\xef\xbb\xbfen,zh,hint\r\n')
    with backup.open(encoding='utf-8-sig', newline='') as stream:
        exported = list(csv.reader(stream))
    expected = [['en', 'zh', 'hint']] + [list(w) for w in ROWS]
    expected[3][2] = "'=1+2"  # The spreadsheet should display the expression as text.
    assert exported == expected, (exported, expected)
    with page.expect_file_chooser() as event:
        click(page, 'import')
    event.value.set_files(backup)
    panel(page, 'bulk')
    page.check('input[value="replace"]')
    click(page, 'insert')
    assert page.locator('.word-row').count() == len(ROWS)
    for i, row in enumerate(expected[1:]):
        assert [cell(page, i, field).input_value() for field in ('en', 'zh', 'hint')] == row
    click(page, 'save')
    bank = page.evaluate('PK.s.bank')
    assert bank['name'] == NAME and bank['grade'] == 6
    assert bank['id'] != private_id and bank['id'].startswith('local-')
    assert page.evaluate('WordBank.all().length') == 2
    click(page, 'edit')
    cell(page, 2, 'hint').fill('A valley between mountains.')
    click(page, 'save')
    assert page.evaluate('PK.s.bank.id') == bank['id']
    assert page.evaluate('WordBank.all().length') == 2
    click(page, 'edit')
    page.fill('#bank-name', '未保存的改动-9122')
    page.keyboard.press('Escape')
    panel(page, 'discard')
    click(page, 'discard')
    page.reload()
    assert page.evaluate('PK.s.bank.name') == NAME
    assert page.evaluate('PK.s.bank.words[2].hint') == 'A valley between mountains.'
    check_text(page)
    print('PASS   Samples, draft validation, Chinese TSV, CSV round trip, storage and discard')
    return private_id


def preview(page):
    for key, value in [('direction', 'mixed'), ('seconds', '0'), ('count', '6')]:
        click(page, key)
        page.locator(f'#panel [data-val="{value}"]').click()
    click(page, 'names')
    page.fill('#team0', '飞鱼 & 海')
    page.fill('#team1', '海鸥<蓝>')
    click(page, 'saveNames')
    page.reload()
    assert page.evaluate('PK.s.settings.names') == ['飞鱼 & 海', '海鸥<蓝>']
    assert page.evaluate('PK.s.settings.seconds') == 0
    click(page, 'preview')
    panel(page, 'preview')
    assert page.locator('[data-do="prevQ"]').is_disabled()
    for i in range(len(ROWS)):
        q = page.evaluate('i=>PK.prepare().plan()[i]', i)
        assert q['direction'] == ('zh' if i % 2 else 'en')
        assert page.text_content('.preview-q h3') == q['prompt']
        assert page.text_content('.correct-field strong') == q['options'][0][q['correct'][0]]
        if i < 2:  # Change a distractor in each direction, on both teams.
            option = page.locator('select[data-option]').first
            pos = int(option.get_attribute('data-option'))
            other = option.locator('option:not(:disabled):not(:checked)').first
            label = other.text_content()
            option.select_option(other.get_attribute('value'))
            new = page.evaluate('i=>PK.prepare().plan()[i]', i)
            assert new['options'][0][pos] == label and label in new['options'][1]
            assert label not in q['options'][0]
        if i < len(ROWS) - 1:
            click(page, 'nextQ')
    assert page.locator('[data-do="nextQ"]').is_disabled()
    check_text(page)
    click(page, 'keepPlan')
    snapshot = '()=>({seed:PK.s.seed,edits:PK.s.edits,plan:PK.prepare().plan()})'
    plan = page.evaluate(snapshot)
    assert len(plan['edits']) == 2
    click(page, 'preview')
    click(page, 'shuffle')
    assert page.evaluate('PK.s.edits') == []
    click(page, 'dismiss')
    assert page.evaluate(snapshot) == plan
    print('PASS   Preview, manual distractors in both directions and cancelled reshuffle')
    return plan


def check_race(page, plan):
    click(page, 'start')
    click(page, 'begin')
    page.locator('body[data-scene="race"]').wait_for(timeout=1000)
    for i, q in enumerate(plan):
        for side, answers in enumerate(q['options']):
            shown = page.locator(f'.answer[data-side="{side}"] span').all_text_contents()
            assert shown == answers, (i, side, shown, answers, page.locator('body').get_attribute('data-scene'))
            choice = (q['correct'][side] + int(side == 0 and i == 0)) % 4
            page.locator(f'.answer[data-side="{side}"][data-choice="{choice}"]').click()
        assert page.text_content('.meaning span') == q['word']['hint']
        click(page, 'next')
    assert page.locator('.miss b').all_text_contents() == [plan[0]['word']['en']]
    assert page.locator('.final-team strong').all_text_contents() == ['5', '6']
    click(page, 'practice')
    click(page, 'begin')
    assert page.locator('.prompt h2').first.text_content() == plan[0]['word']['en']
    check_text(page)
    print('PASS   Exported race, every displayed answer, scoring and missed-word replay')


def check_reexport(page, folder):
    page.reload()
    click(page, 'library', '#stage')
    click(page, 'use', '[data-bank="sample-3"]')
    assert page.evaluate('PK.s.bank.id') == 'sample-3'
    second = folder / '另一个班的课件.html'
    download(page, 'export', second)
    raw = second.read_text(encoding='utf8')
    assert '六年级「山水」' not in raw and '__wordPayload' not in raw
    print('PASS   Switching banks and exporting again removes the previous embedded lesson')


def run(browser, file, folder):
    problems = []

    def open_file(target, blocked=False):
        context = browser.new_context(offline=True, accept_downloads=True, reduced_motion='reduce',
                                      viewport={'width': 1440, 'height': 900})
        if blocked:
            context.add_init_script("""Object.defineProperty(window,'localStorage',{
                get(){throw new DOMException('blocked','SecurityError')}
            })""")
        page = context.new_page()
        page.set_default_timeout(4500)
        page.on('pageerror', lambda err: (print('Page error:', err), problems.append(str(err))))
        page.on('request', lambda req: problems.append(req.url)
                if req.url.startswith(('http:', 'https:')) or
                (req.url.startswith('file:') and req.url != target.as_uri()) else None)
        page.goto(target.as_uri())
        assert not problems, problems
        return page

    page = open_file(file)
    private_id = prepare_bank(page, folder)
    plan = preview(page)
    exported = folder / '新电脑 离线课件.html'
    download(page, 'export', exported)
    raw = exported.read_text(encoding='utf8')
    lesson = page.evaluate('()=>({bank:{...PK.s.bank,id:"embedded"},settings:PK.s.settings,'
                           'seed:PK.s.seed,edits:PK.s.edits})')
    for secret in (PRIVATE, private_id, page.evaluate('PK.s.bank.id'), '未保存的改动-9122', PAYLOAD):
        assert secret not in raw, secret
    click(page, 'library', '#stage')
    click(page, 'delete', f'[data-bank="{private_id}"]')
    click(page, 'erase')
    page.reload()
    assert page.evaluate('WordBank.all().length') == 1
    assert page.evaluate('PK.s.bank.name') == NAME
    page.context.close()

    standalone = open_file(exported)
    check_text(standalone)
    assert json.loads(standalone.text_content('#lesson-data')) == lesson
    assert standalone.evaluate('WordBank.all()') == []
    assert standalone.evaluate('PK.s.bank') == lesson['bank']
    assert standalone.evaluate('PK.prepare().plan()') == plan['plan']
    assert standalone.locator('[data-do="exit"]').count() == 0
    print('PASS   Clean single-file export, escaped text and exact seeded plan on a fresh profile')
    check_race(standalone, plan['plan'])
    check_reexport(standalone, folder)
    standalone.context.close()

    blocked = open_file(file, blocked=True)
    click(blocked, 'edit')
    cell(blocked, 0, 'en').fill('bank')
    cell(blocked, 0, 'zh').fill('银行')
    cell(blocked, 0, 'hint').fill('')
    click(blocked, 'save')
    panel(blocked, 'warn')
    click(blocked, 'saveReviewed')
    panel(blocked, 'unsaved')
    click(blocked, 'useNow')
    assert blocked.evaluate('PK.s.bank.id') == 'session'
    download(blocked, 'export', folder / '临时课件.html')
    blocked.context.close()
    assert not problems, problems
    print('PASS   Ambiguous word, storage denied, temporary export and no external requests')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--fixture', action='store_true', help='Use the five source scripts in a temporary minimal page')
    args = parser.parse_args()
    temp = ROOT / 'tmp' / 'pk-teacher'
    temp.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=temp) as work, sync_playwright() as playwright:
        folder = Path(work)
        file = fixture(folder) if args.fixture else ROOT / 'pk.html'
        print('Testing', file)
        with playwright.chromium.launch(channel='chrome', headless=True) as chrome:
            run(chrome, file, folder)
