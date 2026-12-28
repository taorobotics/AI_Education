"""Build outlined README artwork. Usage: python tools/readme_art.py FONT_DIR

Requires fontTools and the variable Google Fonts Manrope, Noto Sans SC, TC
and JP. Save each [wght].ttf file under its family name without spaces,
e.g. NotoSansSC.ttf. GitHub only needs the generated SVG files.
"""
from html import escape
from pathlib import Path
import re
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / '.github/readme'
LABELS = {
    'zh': ('九年义务教育·书架', '一至九年级', '互动书页与单词 PK',
           ['打开书架', '单词飞行赛', '查看接入方式', '查看会员套餐']),
    'zh-Hant': ('九年義務教育·書架', '一至九年級', '互動書頁與單字對戰',
                ['開啟書架', '單字飛行賽', '查看串接方式', '查看會員方案']),
    'en': ('Textbook Shelf', 'GRADES 1–9', 'INTERACTIVE LESSONS',
           ['Open shelf', 'Word Flight', 'Explore the API', 'View plans']),
    'ja': ('小中学校の教科書棚', '小学1年〜中学3年', '図解と単語対戦',
           ['本棚を開く', '単語対戦', '接続方法を見る', 'プランを見る']),
}
ICONS = {
    'recommended': 'M12 21 4 13C-2 6 6-1 12 6C18-1 26 6 20 13Z',
    'books': 'M3 4Q8 3 12 7Q16 3 21 4V19Q16 18 12 21Q8 18 3 19ZM12 7V21',
    'skill': 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6M7 10h6m-3-3v6',
    'labs': 'M4 19 10 4 21 17ZM10 4 13 18M4 19 16 11',
    'flight': 'M10 8V4a2 2 0 0 1 4 0v4l8 5v2l-8-2v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 2v-2Z',
    'catalog': 'M4 4v16M9 4v16M14 4l5 16M4 16h5',
    'setup': 'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM12 17v4m-5 0h10',
    'license': 'm12 2 8 3v6q0 7-8 11-8-4-8-11V5Zm-4 9 3 3 5-5',
    'contact': 'M21 11a9 8 0 0 1-12 7.55L3 21l1.65-5.4A9 8 0 1 1 21 11ZM8 11h.1m3.9 0h.1m3.9 0h.1',
    'support': 'M3 8h18v5H3ZM5 13v8h14v-8M12 8v13M12 8C3 8 4 2 7 2Q10 2 12 8C21 8 20 2 17 2Q14 2 12 8Z',
}


def artwork(name):
    """Inline the site's sky and logo so each GitHub cover is self-contained."""
    svg = (ROOT / 'assets' / name).read_text(encoding='utf8')
    return svg.split('>', 1)[1].rsplit('</svg>', 1)[0].strip()


TEMPLATE = (Path(__file__).with_name('readme-cover.svg').read_text(encoding='utf8')
            .replace('__DAYLIGHT__', artwork('daylight.svg'))
            .replace('__MARK__', artwork('mark.svg')))
FAMILIES = {'zh':'NotoSansSC', 'zh-Hant':'NotoSansTC', 'ja':'NotoSansJP', 'en':'Manrope'}


def face(directory, family, weight=800):
    font = TTFont(directory / (family + '.ttf'))
    return font.getGlyphSet(location={'wght': weight}), font.getBestCmap(), font['head'].unitsPerEm


def number(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.') or '0'


def lettering(faces, text, size, max_width, center, baseline, fill, gap=0):
    pen = SVGPathPen(None, ntos=number)
    x = 0
    for char in text:
        glyphs, cmap, upm = faces[0 if char.isascii() or char=='–' else 1]
        glyph = glyphs[cmap[ord(char)]]
        k = size / upm
        glyph.draw(TransformPen(pen, (k, 0, 0, -k, x, 0)))
        x += glyph.width * k + gap
    width = x-gap
    scale = min(1, max_width / width)
    width *= scale
    transform = f'translate({center-width/2:.2f} {baseline}) scale({scale:.4f})'
    return f'<path fill="{fill}" transform="{transform}" d="{pen.getCommands()}"/>', width


def icon(path, x, y, size=22, color='#1262ce'):
    return f'<path d="{path}" transform="translate({x} {y}) scale({size/24:.3f})" fill="none" stroke="{color}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>'


def save(local, w, h, title, content):
    path = DEST / local
    path.parent.mkdir(parents=True, exist_ok=True)
    art = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="label">\n'
           f'<title id="label">{escape(title)}</title>\n{content}\n</svg>\n')
    path.write_text(art, encoding='utf8', newline='\n')


def contents(lang, directory):
    """Each link shows a 50px band of the same scene. Titles come from the actual chapters."""
    guide = ROOT / ('README.md' if lang == 'zh' else f'i18n/README.{lang}.md')
    chapters = re.findall(r'^## <a name="([^"]+)"></a><img [^>]+> (\d\d)　(.+)$',
                          guide.read_text(encoding='utf8'), re.M)
    assert [key for key, _, _ in chapters] == list(ICONS)
    fonts = face(directory, 'Manrope', 740), face(directory, FAMILIES[lang], 680)
    scene = Path(__file__).with_name('readme-contents.svg').read_text(encoding='utf8')
    template = Path(__file__).with_name('readme-row.svg').read_text(encoding='utf8')
    for row, (key, num, title) in enumerate(chapters):
        digits = lettering(fonts, num, 16, 28, 13, 31, 'var(--blue)', .3)[0]
        label, w = lettering(fonts, title, 17, 222, 111, 31.2, 'var(--ink)', .1)
        values = {
            'TITLE': escape(f'{num}　{title}'), 'OFFSET': str(-50*row),
            'DIGITS': digits, 'ICON': icon(ICONS[key], 0, 15, 20, 'var(--blue)'),
            'TEXT': label, 'SHIFT': number((w-222)/2), 'LEADER': number(w+120),
            'SCENE': scene.strip(), 'HEIGHT': str(50 * len(chapters)),
        }
        svg = template
        for name, value in values.items():
            svg = svg.replace(f'__{name}__', value)
        path = DEST / 'contents' / lang / (key + '.svg')
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(svg, encoding='utf8', newline='\n')


def build(directory):
    latin = face(directory, 'Manrope')
    DEST.mkdir(parents=True, exist_ok=True)
    # Keep the chapter text in Markdown so GitHub can build a searchable outline.
    for key, path in ICONS.items():
        body = '<rect width="34" height="34" rx="10" fill="#dcefff"/>' + icon(path, 6, 6)
        save(f'icons/{key}.svg', 34, 34, key, body)
    for lang, (title, grade, scope, buttons) in LABELS.items():
        contents(lang, directory)
        fonts = (latin, face(directory, FAMILIES[lang]))
        english = lang=='en'
        if lang.startswith('zh'):
            left, right = title.split('·')
            headline = lettering(fonts, left, 65, 390, 381, 149, '#0b305c')[0]
            headline += '<circle cx="593" cy="124" r="10.5" fill="#000"/>'
            headline += lettering(fonts, right, 65, 130, 675, 149, '#0b305c')[0]
        else:
            headline = lettering(fonts, title, 78 if english else 63, 554, 459, 150, '#0b305c', -2 if english else -1)[0]
        marker = 343 if lang=='ja' else (300 if english else 278)
        for label, key, start, length in [(grade, 'books', 70, 205), (scope, 'flight', marker+30, 336)]:
            headline += icon(ICONS[key], start, 210, 31, '#0e61bf')
            line, width = lettering(fonts, label, 24, length, length/2, 235, '#224e79', 1.4 if english else 2)
            headline += f'<g transform="translate({start+43-(length-width)/2:.2f} 0)">{line}</g>'
        headline += f'<circle cx="{marker}" cy="226" r="3.5" fill="#6499ce"/>'
        cover = TEMPLATE.replace('__TITLE__', escape(title)).replace('__LETTERING__', headline)
        filename = 'cover.svg' if lang=='zh' else f'cover-{lang}.svg'
        (DEST/filename).write_text(cover, encoding='utf8', newline='\n')
        for i, (key, label) in enumerate(zip(('shelf','flight','api','plans'),buttons,strict=True)):
            fg, bg, edge = (('#0b4fae', '#e2f2ff', '#aed7ff') if key == 'flight'
                            else ('#fff', '#1262ce', '#1262ce'))
            height = 40 if i<2 else 36
            line, w = lettering(fonts, label, 14 if english else 14.5, 99 if i<2 else 114,
                                55 if i<2 else 66, height/2+5, fg, -.25 if english else 0)
            body = (f'<rect x=".5" y=".5" width="131" height="{height-1}" rx="10" fill="{bg}" stroke="{edge}"/>'
                    + line)
            if i < 2:
                body += icon(ICONS['books' if key == 'shelf' else key], 58+w/2, height/2-8.5, 17, fg)
            save(f'{key}-{lang}.svg', 132, height, label, body)


if __name__ == '__main__':
    build(Path(sys.argv[1]))
