"""Package just the course query Skill for both Pages and the portable site."""
from io import BytesIO
from pathlib import Path
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED


ROOT = Path(__file__).resolve().parents[1]
ZIP_NAME = 'textbook-shelf-skill.zip'
FILES = ('SKILL.md', 'agents/openai.yaml', 'scripts/query.py', 'assets/index.json')


def skill_zip():
    buffer = BytesIO()
    with ZipFile(buffer, 'w') as archive:
        for name in (*FILES, 'LICENSE'):
            source = ROOT / 'LICENSE' if name == 'LICENSE' else ROOT / 'skills/textbook-shelf' / name
            info = ZipInfo('textbook-shelf/' + name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, source.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    return buffer.getvalue()


if __name__ == '__main__':
    dest = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'downloads'
    dest.mkdir(parents=True, exist_ok=True)
    (dest / ZIP_NAME).write_bytes(skill_zip())
    print(dest / ZIP_NAME)
