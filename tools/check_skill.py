"""Exercise a stand-alone copy of the skill without network or site source files."""
import json
from io import BytesIO
from pathlib import Path
import subprocess
import sys
import tempfile
from zipfile import ZipFile

from package_skill import FILES, skill_zip


def check(root):
    skill = root / 'skills with spaces' / 'textbook-shelf'
    with ZipFile(BytesIO(skill_zip())) as archive:
        assert archive.testzip() is None
        assert set(archive.namelist()) == {'textbook-shelf/' + name for name in (*FILES, 'LICENSE')}
        archive.extractall(skill.parent)

    def query(*args):
        result = subprocess.check_output(
            [sys.executable, '-I', str(skill / 'scripts/query.py'), *args], cwd=root)
        return json.loads(result)

    light, = query('lessons', '光的折射', '--grade', '初二', '--subject', '物理',
                   '--term', '上', '--publisher', '人教版')['results']
    assert light['interactive'].endswith('#read/g87a8088c1/lesson/1')
    assert light['verifiedPDF']['filePage'] == 111 and 'quiz' not in light
    echo, = query('lessons', '回声', '--id', 'g87a8088c1', '--quiz')['results']
    assert echo['interactive'].endswith('/lesson/3') and echo['selfTest'].endswith('/lesson/4')
    assert echo['verifiedPDF']['reader'].endswith('/pdf/42')
    assert echo['quiz']['answer'] == '340 m'
    other, = query('lessons', '光的折射', '--publisher', '北师大', '--term', '上册')['results']
    assert 'verifiedPDF' not in other and other['exampleBook']['publisher'] == '北师大版'
    classes = query('lessons', '山水变成字', '--grade', '一年级', '--publisher', '统编版')['results']
    assert {c['exampleBook']['system'] for c in classes} == {'五四制', '六三制'}
    assert [c['exampleBook']['system'] for c in classes if 'verifiedPDF' in c] == ['六三制']
    assert query('books', '--grade', '4', '--subject', '语文', '--term', '下', '--revised')['total'] == 0
    first = query('books', '--grade', '7', '--subject', '英语', '--term', '上', '--publisher', '人教版', '--limit', '1')
    second = query('books', '--grade', '7', '--subject', '英语', '--term', '上', '--publisher', '人教版',
                   '--offset', str(first['nextOffset']))
    assert first['results'][0]['urlKind'] == 'official'
    assert second['results'][0]['id'] != first['results'][0]['id']
    bank, = query('words', 'Bridge', '--grade', '5')['results']
    assert [w['en'] for w in bank['words']] == ['bridge']
    assert bank['classroom'].endswith('pk.html?grade=5')
    print('PASS standalone skill: editions, file pages, lesson routes, quiz, word bank and pagination')


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as temp:
        check(Path(temp))
