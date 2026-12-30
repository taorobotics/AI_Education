"""Pack the race and the teacher's exporter into a single offline document."""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
def read(path):
    return (ROOT/path).read_text(encoding='utf8')

def data(path):
    # Normalize SVG line endings before embedding so Windows and CI agree.
    raw=read(path).encode('utf8') if path.endswith('.svg') else (ROOT/path).read_bytes()
    return base64.b64encode(raw).decode('ascii')

def build():
    scripts=['pk-words','pk-engine','pk-ui','pk-teacher','pk-race']
    styles=read('src/pk.css').replace('url(../assets/flight.webp)','url(data:image/webp;base64,'+data('assets/flight.webp')+')')
    styles+='\n'+read('src/select.css')
    font=ROOT/'assets/flight.woff2'
    if font.exists():
        styles=(
            '/* '+read('assets/fonts/noto-sans-sc/v41/OFL.txt')+' */\n'
            '@font-face{font-family:"Noto Sans SC";font-style:normal;font-weight:100 900;font-display:swap;'
            'src:url(data:font/woff2;base64,'+data('assets/flight.woff2')+') format("woff2")}\n'
        )+styles
    styles='/* '+read('LICENSE')+' */\n'+styles
    script='\n'.join(read('src/'+name+'.js') for name in scripts)
    assert not re.search(r'</script\b',script,re.I)
    html='''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#08194b">
<link rel="icon" href="data:image/svg+xml;base64,'''+data('assets/mark.svg')+'''">
<title>单词飞行赛 · 九年义务教育·书架</title>
<style>'''+styles+'''</style>
</head>
<body>
<header id="top"></header>
<main id="stage"></main>
<dialog id="panel" aria-labelledby="modal-title"></dialog>
<div id="notice" role="status"></div>
<noscript>请启用 JavaScript 运行单词飞行赛。</noscript>
<script id="lesson-data" type="application/json">null</script>
<script>
'''+script+'''
PK.launch();
</script>
</body>
</html>
'''
    target=ROOT/'pk.html'
    target.write_text(html,encoding='utf8',newline='\n')
    print(f"{target.name}   {target.stat().st_size:,} bytes")

if __name__=='__main__': build()
