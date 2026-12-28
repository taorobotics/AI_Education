"""Check the four repository entry points without a Markdown or browser dependency."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import re

ROOT = Path(__file__).resolve().parents[1]
GUIDES = {ROOT / 'README.md', *(ROOT / 'i18n').glob('README.*.md')}
SERVICES = ['https://linoroute.com/', 'https://shop.linoroute.com/']
SECTIONS = ['recommended', 'books', 'labs', 'flight', 'catalog', 'setup', 'license']
NAVIGATION = [*SECTIONS[:2], 'skill', *SECTIONS[2:]]
SKILL_URL = 'https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf'


def check(guide):
    text = guide.read_text(encoding='utf8')
    sections = re.findall(r'^## <a name="([^"]+)"', text, re.M)
    assert sections == SECTIONS, (guide, sections)
    anchors = re.findall(r'<a name="([^"]+)"', text)
    assert anchors == NAVIGATION, (guide, anchors)
    skill = text.split('<a name="skill"></a>', 1)[1].split('## <a name="labs"', 1)[0]
    assert re.search(r'^### .+', skill, re.M) and 'Python 3.10+' in skill, guide
    prompts = re.findall(r'^```text\n(.+?)\n```$', skill, re.M | re.S)
    assert len(prompts) == 2, (guide, 'expected installation and query prompts')
    install, query = prompts
    assert '$skill-installer' in install and SKILL_URL in install.splitlines(), guide
    assert query.startswith('$textbook-shelf ') and 'PDF' in query, guide
    header = text.split('## ', 1)[0]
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
    assert re.findall(r'href="#([^"]+)"', header) == NAVIGATION, guide
    assert re.search(r'<img src="[^"]*readme/cover[^"]*\.svg" width="1200"', header), guide
    offer = text.split('## ')[1]
    assert offer.count('width="50%"') == 2, guide
    for url in SERVICES:
        assert offer.count('href="' + url + '"') == 3, (guide, url)
    art = [p for p in local if p.suffix == '.svg' and '.github' in p.parts]
    assert len(art) == 12, (guide, art)
    for image in art:
        doc = ElementTree.parse(image).getroot()
        assert doc.find('{http://www.w3.org/2000/svg}title') is not None, image
    print(guide.relative_to(ROOT), len(links), 'links and images OK')


if __name__ == '__main__':
    assert len(GUIDES) == 4
    for file in sorted(GUIDES):
        check(file)
