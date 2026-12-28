"""Build the offline PK font with FontTools and Brotli. Run before build.py."""
import argparse
import html
import io
from pathlib import Path
import re

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "assets" / "flight.woff2"
DEFAULT_FONT = Path("C:/Windows/Fonts/NotoSansSC-VF.ttf")


def characters():
    # Keep Latin user input, including common punctuation and accented words.
    codes = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100))
    codes.update(map(ord, "‐‑‒–—―‘’‚“”„•…‰′″‹›€™−"))
    sources = sorted((ROOT / "src").glob("pk-*.js"))
    sources.append(ROOT / "docs" / "classroom-pk.html")
    for source in sources:
        text = html.unescape(source.read_text(encoding="utf-8-sig"))
        codes.update(ord(char) for char in text if ord(char) >= 32)
        for a, b in re.findall(r"\\u(?:([0-9a-fA-F]{4})|\{([0-9a-fA-F]{1,6})\})", text):
            codes.add(int(a or b, 16))
    codes.discard(0xFEFF)  # The import routine strips byte-order marks.
    return codes


def build(source):
    opts = subset.Options()
    opts.hinting = False
    opts.layout_features = ["ccmp", "kern", "liga", "clig", "calt", "mark", "mkmk"]
    opts.drop_tables += ["BASE", "vhea", "vmtx"]
    opts.name_IDs = ["*"]  # Include weight labels, copyright and license.
    contents = io.BytesIO()
    with TTFont(source, recalcTimestamp=False) as font:
        requested = characters()
        keep = requested.intersection(font.getBestCmap())
        cut = subset.Subsetter(options=opts)
        cut.populate(unicodes=keep)
        cut.subset(font)
        font.flavor = "woff2"
        font.save(contents)
    contents.seek(0)
    with TTFont(contents) as check:
        axes = [(axis.axisTag, axis.minValue, axis.maxValue) for axis in check["fvar"].axes]
        if axes != [("wght", 100, 900)] or "gvar" not in check:
            raise ValueError("Expected the continuous Noto Sans SC weight axis 100–900")
        if not keep.issubset(check.getBestCmap()):
            raise ValueError("The subset lost one or more requested glyphs")
    data = contents.getvalue()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes(data)
    print(f"{OUTPUT.name}: {len(keep)} codepoints, {len(data):,} bytes")
    if missing := sorted(requested - keep):
        print("System fallback:", " ".join(f"U+{code:04X}" for code in missing))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--font", type=Path, default=DEFAULT_FONT)
    build(parser.parse_args().font)
