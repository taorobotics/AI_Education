"""Pack all original scripts and styles into one offline HTML file."""
from pathlib import Path
from gzip import compress

src = Path(__file__).resolve().parent
page = (src / "index.html").read_text(encoding="utf8")
style = (src / "leaf.css").read_text(encoding="utf8")
page = page.replace('<link rel="stylesheet" href="leaf.css">', f"<style>\n{style}\n</style>")
for name in ["triangle.js", "light.js", "main.js"]:
    script = (src / name).read_text(encoding="utf8")
    page = page.replace(f'<script src="{name}"></script>', f"<script>\n{script}\n</script>")
dest = src.parents[1] / "output" / "living-book.html"
dest.parent.mkdir(exist_ok=True)
data = page.encode()
assert len(data) < 80*1024
dest.write_bytes(data)
print(f"{len(data)} bytes / gzip {len(compress(data))} bytes")
