"""Build outlined README artwork. Usage: python tools/readme_art.py FONT_DIR

Requires fontTools and the variable Google Fonts Manrope, Noto Sans SC, TC
and JP. Save each [wght].ttf file under its family name without spaces,
e.g. NotoSansSC.ttf. GitHub only needs the generated SVG files.
"""
from html import escape
from math import ceil
from pathlib import Path
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / '.github/readme'
LABELS = {
    'zh': ('九年义务教育·书架', '一至九年级', '互动书页与单词 PK',
           ['打开书架', '单词飞行赛', '查看接入方式', '查看会员套餐'],
           ['赞助商 · LinoRoute', '课本书架', '互动插图', '课堂单词对战', '教材收录范围', '运行与部署', '素材与许可']),
    'zh-Hant': ('九年義務教育·書架', '一至九年級', '互動書頁與單字對戰',
                ['開啟書架', '單字飛行賽', '查看串接方式', '查看會員方案'],
                ['贊助商 · LinoRoute', '課本書架', '互動插圖', '課堂單字對戰', '教材收錄範圍', '執行與部署', '素材與授權']),
    'en': ('Textbook Shelf', 'GRADES 1–9', 'INTERACTIVE LESSONS',
           ['Open shelf', 'Word Flight', 'Explore the API', 'View plans'],
           ['Sponsor · LinoRoute', 'Bookshelf', 'Interactive diagrams', 'Word Flight', 'Catalog coverage', 'Setup and deployment', 'Assets and licenses']),
    'ja': ('小中学校の教科書棚', '小学1年〜中学3年', '図解と単語対戦',
           ['本棚を開く', '単語対戦', '接続方法を見る', 'プランを見る'],
           ['スポンサー · LinoRoute', '本棚', '体験できる図解', '単語フライト対戦', '教材の収録範囲', '起動と公開', '素材とライセンス']),
}
ICONS = {
    'recommended': 'M12 21 4 13C-2 6 6-1 12 6C18-1 26 6 20 13Z',
    'books': 'M3 4Q8 3 12 7Q16 3 21 4V19Q16 18 12 21Q8 18 3 19ZM12 7V21',
    'labs': 'M4 19 10 4 21 17ZM10 4 13 18M4 19 16 11',
    'flight': 'M3 3 22 12 3 21 6 12ZM6 12H22',
    'catalog': 'M4 4v16M9 4v16M14 4l5 16M4 16h5',
    'setup': 'm4 5 7 7-7 7m10-1h7',
    'license': 'm12 2 8 3v6q0 7-8 11-8-4-8-11V5Zm-4 9 3 3 5-5',
}


def artwork(name):
    """Inline the site's sky and logo so each GitHub cover is self-contained."""
    svg = (ROOT / 'assets' / name).read_text(encoding='utf8')
    return svg.split('>', 1)[1].rsplit('</svg>', 1)[0].strip()


TEMPLATE = (Path(__file__).with_name('readme-cover.svg').read_text(encoding='utf8')
            .replace('__DAYLIGHT__', artwork('daylight.svg'))
            .replace('__MARK__', artwork('mark.svg')))
FAMILIES = {'zh':'NotoSansSC', 'zh-Hant':'NotoSansTC', 'ja':'NotoSansJP', 'en':'Manrope'}


def face(directory, family):
    font = TTFont(directory / (family + '.ttf'))
    return font.getGlyphSet(location={'wght': 800}), font.getBestCmap(), font['head'].unitsPerEm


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


def build(directory):
    latin = face(directory, 'Manrope')
    DEST.mkdir(parents=True, exist_ok=True)
    for lang, (title, grade, scope, buttons, headings) in LABELS.items():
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
        for key, label in zip(ICONS, headings, strict=True):
            line, w = lettering(fonts, label, 24 if english else 23, 312, 156, 30, 'currentColor', -.45)
            body = ('<style>svg{color:#19191d}@media(prefers-color-scheme:dark){svg{color:#f6f6fa}}</style>'
                    '<rect y="5" width="34" height="34" rx="10" fill="#dcefff"/>'
                    + icon(ICONS[key], 6, 11) + f'<g transform="translate({47-(312-w)/2:.2f} 0)">{line}</g>')
            save(f'headings/{lang}/{key}.svg', ceil(w+50), 44, label, body)
        for i, (key, label) in enumerate(zip(('shelf','flight','api','plans'),buttons,strict=True)):
            fg, bg, edge = (('#0b4fae', '#e2f2ff', '#aed7ff') if key == 'flight'
                            else ('#fff', '#1262ce', '#1262ce'))
            height = 40 if i<2 else 36
            arrow = ['books','flight',None,None][i]
            path = ICONS[arrow] if arrow else 'M5 12H19M13 6L19 12 13 18'
            line, w = lettering(fonts, label, 14 if english else 14.5, 99, 55, height/2+5, fg, -.25 if english else 0)
            body = (f'<rect x=".5" y=".5" width="131" height="{height-1}" rx="10" fill="{bg}" stroke="{edge}"/>'
                    + line + icon(path, 58+w/2, height/2-8.5, 17, fg))
            save(f'{key}-{lang}.svg', 132, height, label, body)


if __name__ == '__main__':
    build(Path(sys.argv[1]))
