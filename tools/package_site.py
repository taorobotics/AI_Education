"""Build a portable, allowlisted site bundle without textbook binaries or caches."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from package_skill import ZIP_NAME, skill_zip

base = Path(__file__).resolve().parents[1]
out = base / "output" / "bookshelf.zip"
out.parent.mkdir(exist_ok=True)
include = ["index.html","pk.html","README.md","LICENSE",".gitignore","src/*.js","src/*.css","assets/*.svg",
           "i18n/README.*.md",".github/readme/**/*.svg","tools/readme-*.svg",
           "docs/qrcodes/README.md","docs/qrcodes/links.js","docs/qrcodes/wechat.jpg","docs/qrcodes/wechat-official.png",
           "docs/qrcodes/wechat-backup.jpg","docs/qrcodes/wechat-pay.png","docs/qrcodes/alipay.jpg",
           "docs/images/*.webp","docs/images/grades/*.webp","docs/living/README.md","docs/words.csv",
           "assets/flight.woff2","tools/pk/*.py","tools/pk/*.cjs",
           "assets/*.webp","assets/fonts/noto-sans-sc/v41/*","vendor/pdfjs/*",
           "docs/classroom-pk.html","docs/living/*.css","docs/living/*.html",
           "docs/living/*.js","docs/living/*.py","tools/*.py","tools/pdf/*",
           "tools/catalog/*.py","tools/catalog/*.json","tools/catalog/*.jsonl",
           "tools/catalog/*.md","tools/catalog/.gitignore","tools/build_skill.cjs",
           "skills/textbook-shelf/SKILL.md","skills/textbook-shelf/agents/openai.yaml",
           "skills/textbook-shelf/scripts/query.py","skills/textbook-shelf/assets/index.json"]
files = sorted({p for pattern in include for p in base.glob(pattern) if p.is_file()})
with ZipFile(out, "w", compression=ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr('downloads/' + ZIP_NAME, skill_zip())
    for p in files:
        assert p.suffix.lower() in {"", ".html",".js",".mjs",".cjs",".css",".svg",".png",".jpg",".webp",".woff2",".txt",".json",".jsonl",".md",".py",".gitignore",".csv",".yaml"}
        z.write(p,p.relative_to(base).as_posix())
with ZipFile(out) as z:
    assert z.testzip() is None
    assert {"src/lessons.js", "tools/build_skill.cjs", "skills/textbook-shelf/SKILL.md",
            "skills/textbook-shelf/agents/openai.yaml", "skills/textbook-shelf/scripts/query.py",
            "skills/textbook-shelf/assets/index.json"} <= set(z.namelist())
    assert {"i18n/README.en.md", "i18n/README.ja.md", "i18n/README.zh-Hant.md", ".github/readme/cover.svg"} <= set(z.namelist())
    assert {"src/grade-previews.js", *(f"docs/images/grades/{i}.webp" for i in range(1,10))} <= set(z.namelist())
    assert {"index.html","pk.html","src/catalog.js","src/covers.js","LICENSE","docs/images/bookshelf.webp","docs/classroom-pk.html","vendor/pdfjs/engine.js","assets/fonts/noto-sans-sc/v41/OFL.txt"} <= set(z.namelist())
print(f"{out.name}   {len(files)+1} files   {out.stat().st_size:,} bytes")
