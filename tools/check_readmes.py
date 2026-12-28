"""Check the four repository entry points without a Markdown or browser dependency."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import re

ROOT = Path(__file__).resolve().parents[1]
GUIDES = {ROOT / 'README.md', *(ROOT / 'i18n').glob('README.*.md')}
SERVICES = ['https://linoroute.com/', 'https://shop.linoroute.com/']
SECTIONS = ['recommended', 'books', 'labs', 'flight', 'catalog', 'setup', 'license']


def check(guide):
    text = guide.read_text(encoding='utf8')
    sections = re.findall(r'^## <a name="([^"]+)"', text, re.M)
    assert sections == SECTIONS, (guide, sections)
    header = text.split('## ', 1)[0]
    local = set()
    links = re.findall(r'(?:src|href)="([^"]+)"|\]\(([^)]+)\)', text)
    for html, md in links:
        url = html or md
        parsed = urlsplit(url)
        if parsed.scheme:
            continue
        if not parsed.path:
            assert parsed.fragment in sections, (guide, url)
            continue
        target = (guide.parent / parsed.path).resolve()
        assert target.is_relative_to(ROOT) and target.exists(), (guide, url)
        local.add(target)
    assert local & GUIDES == GUIDES - {guide}, guide
    assert re.findall(r'href="#([^"]+)"', header) == SECTIONS, guide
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
