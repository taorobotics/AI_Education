"""Check the four repository entry points without a Markdown or browser dependency."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import re

ROOT = Path(__file__).resolve().parents[1]
GUIDES = {ROOT / 'README.md', *(ROOT / 'i18n').glob('README.*.md')}
SERVICES = ['https://linoroute.com/', 'https://shop.linoroute.com/']
QR_SLOTS = {'contact': ['wechat-official.png', 'wechat.jpg', 'wechat-backup.jpg'],
            'support': ['wechat-pay.png', 'alipay.jpg']}
SECTIONS = ['recommended', 'books', 'skill', 'labs', 'flight', 'catalog', 'setup', 'license', *QR_SLOTS]
SKILL_URL = 'https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf'
SKILL_ZIP = 'https://edu.quizwink.com/downloads/textbook-shelf-skill.zip'
PLATFORM_GUIDES = {
    'Codex': '~/.agents/skills/',
    'Claude Code': '~/.claude/skills/',
    'Cursor': '.cursor/skills/',
    'Google Antigravity': '.agents/skills/',
    'WorkBuddy': 'SKILL.md',
    'ChatGPT': 'Upload from your computer',
}


def check(guide):
    text = guide.read_text(encoding='utf8')
    assert not re.search(r'[→↗➜➔]', text), (guide, 'unexpected link arrow')
    header, *parts = text.split('## <a name="')
    chapters = dict(part.split('"></a>', 1) for part in parts)
    anchors = ['contents', *SECTIONS]
    assert len(parts) == len(anchors) and list(chapters) == anchors, guide
    # One accessible, independently linked strip for each real heading.
    lang = guide.name.split('.')[1] if guide.parent.name == 'i18n' else 'zh'
    rows = chapters['contents'].split('<p>\n', 1)[1].split('\n</p>', 1)[0].split('<br>\n')
    for number, (key, row) in enumerate(zip(SECTIONS, rows, strict=True), 1):
        heading = chapters[key].splitlines()[0]
        assert f'/icons/{key}.svg"' in heading, (guide, key)
        label = heading.split('> ', 1)[1]
        assert label.startswith(f'{number:02d}　'), (guide, label)
        link = ElementTree.fromstring(row.strip())
        image = link.find('img')
        assert link.get('href') == '#' + key and image is not None, (guide, key)
        assert image.get('alt') == label and image.get('height') == '50', (guide, key)
        assert image.get('width') == '100%' and image.get('align') == 'top'
        svg = (guide.parent / image.attrib['src']).resolve()
        assert svg == ROOT / '.github/readme/contents' / lang / (key + '.svg')
        root = ElementTree.parse(svg).getroot()
        assert root.findtext('{*}title') == label and root.get('height') == '50', (guide, key)
        frame = root.find(".//{*}clipPath[@id='frame']/{*}rect")
        assert int(frame.attrib['y']) == -50 * (number - 1), (guide, key)
        assert int(frame.attrib['height']) == 50 * len(SECTIONS), (guide, key)
    assert '](#contents)' in chapters[SECTIONS[-1]], guide
    for section, names in QR_SLOTS.items():
        # Keep personal contacts and payment codes in separate, labelled tables.
        tables = re.findall(r'<table>.*?</table>', chapters[section], re.S)
        assert len(tables) == 1, (guide, section)
        labels = re.findall(r'<th [^>]*>([^<]+)</th>', tables[0])
        images = re.findall(r'<img src="([^"]*qrcodes/[^"]+)"[^>]* alt="([^"]+)"', tables[0])
        assert labels == [alt for _, alt in images] and len(set(labels)) == len(names), (guide, section)
        assert [(guide.parent / src).resolve() for src, _ in images] == [
            ROOT / 'docs/qrcodes' / name for name in names
        ], (guide, section)
    skill = chapters['skill']
    assert 'Python 3.10+' in skill, guide
    # Copyable prompts work independently of client-specific commands.
    default = skill.split('<details>', 1)[0]
    prompts = re.findall(r'^```text\n(.+?)\n```$', default, re.M | re.S)
    assert len(prompts) == 2, (guide, 'expected installation and query prompts')
    install, query = prompts
    assert SKILL_URL in install.splitlines() and 'textbook-shelf' in query and 'PDF' in query, guide
    assert not re.search(r'\$(?:skill-installer|textbook-shelf)|(?<!\w)/textbook-shelf', default), guide
    assert SKILL_ZIP in default and f'https://edu.quizwink.com/?lang={lang}#skill' in default, guide
    panels = re.findall(r'<details>\s*<summary>(.*?)</summary>(.*?)</details>', skill, re.S)
    for platform, marker in PLATFORM_GUIDES.items():
        assert platform not in default, (guide, platform)
        matches = [body for title, body in panels if platform in title]
        assert len(matches) == 1 and marker in matches[0], (guide, platform)
    local = set()
    links = re.findall(r'(?:src|href)="([^"]+)"|\]\(([^)]+)\)', text)
    for html, md in links:
        url = html or md
        parsed = urlsplit(url)
        if parsed.scheme:
            continue
        if not parsed.path:
            assert parsed.fragment in anchors, (guide, url)
            continue
        target = (guide.parent / parsed.path).resolve()
        assert target.is_relative_to(ROOT) and target.exists(), (guide, url)
        local.add(target)
    assert local & GUIDES == GUIDES - {guide}, guide
    assert re.search(r'<img src="[^"]*readme/cover[^"]*\.svg" width="1200"', header), guide
    offer = chapters['recommended']
    assert offer.count('width="50%"') == 2, guide
    for url in SERVICES:
        assert offer.count('href="' + url + '"') == 3, (guide, url)
    art = [p for p in local if p.suffix == '.svg' and '.github' in p.parts]
    assert len(art) == 2 * len(SECTIONS) + 5, (guide, art)
    for image in art:
        doc = ElementTree.parse(image).getroot()
        assert doc.find('{http://www.w3.org/2000/svg}title') is not None, image
    print(guide.relative_to(ROOT), len(links), 'links and images OK')


if __name__ == '__main__':
    assert len(GUIDES) == 4
    for file in sorted(GUIDES):
        check(file)
