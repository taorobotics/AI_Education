"""Offline lookup for 九年义务教育·书架. Only reads the bundled index."""
import argparse
import json
from pathlib import Path
import sys
import unicodedata

SITE = 'https://taorobotics.github.io/AI_Education/'
INDEX = Path(__file__).resolve().parents[1] / 'assets' / 'index.json'
NUMERALS = '一二三四五六七八九'
SUBJECTS = {'生物': '生物学', '道法': '道德与法治', '政治': '道德与法治',
            '体育': '体育与健康', '图册': '地理图册'}
PUBLISHERS = {'人教': '人教版', '人教社': '人教版', '人民教育出版社': '人教版',
              '北师大': '北师大版', '北京师范大学出版社': '北师大版',
              '部编': '统编版', '统编': '统编版', '部编版': '统编版',
              '外研社': '外研社版', '外研版': '外研社版', '苏教': '苏教版'}


def grade(value):
    value = unicodedata.normalize('NFKC', value).removesuffix('年级')
    junior = value.startswith('初')
    n = value.removeprefix('初').removeprefix('小')
    if len(n) == 1 and n in NUMERALS + '123456789':
        number = NUMERALS.index(n) + 1 if n in NUMERALS else int(n)
        if junior and number <= 3:
            return number + 6
        if not junior and (not value.startswith('小') or number <= 6):
            return number
    raise argparse.ArgumentTypeError('年级应为 1–9、八年级或初二等')


def compact(text):
    return ''.join(unicodedata.normalize('NFKC', text).casefold().split())


def arguments():
    parser = argparse.ArgumentParser(description='九年义务教育·书架离线查询')
    modes = parser.add_subparsers(dest='mode', required=True)
    for mode, label in [('books', '教材书目'), ('lessons', '原创互动课'), ('words', '英语 PK 示范词库')]:
        command = modes.add_parser(mode, help=label)
        command.add_argument('keywords', nargs='*', help='多个关键词取交集')
        command.add_argument('--grade', type=grade)
        command.add_argument('--limit', type=int, default=5)
        command.add_argument('--offset', type=int, default=0)
        if mode == 'words':
            continue
        command.add_argument('--id', help='精确书目 ID')
        command.add_argument('--subject')
        command.add_argument('--publisher', help='版本简称，如人教版')
        command.add_argument('--term', choices=['上', '下', '上册', '下册', '全一册', 'C1', 'C2', 'C3', 'C4', 'C5'])
        command.add_argument('--system', choices=['六三制', '五四制'])
        command.add_argument('--revised', action='store_true', help='仅保留标明按 2022 年版课标修订的书目')
        if mode == 'lessons':
            command.add_argument('--quiz', action='store_true', help='附自测题、选项、答案与解析')
    args = parser.parse_args()
    if not 1 <= args.limit <= 50 or args.offset < 0:
        parser.error('limit 取 1–50，offset 不小于 0')
    args.keywords = [compact(k) for arg in args.keywords for k in arg.split()]
    return args


def matches(words, fields):
    values = [compact(value) for value in fields]
    return all(any(word in value for value in values) for word in words)


def select_books(data, args):
    filters = {'grade': args.grade, 'subject': SUBJECTS.get(args.subject, args.subject),
               'publisher': PUBLISHERS.get(args.publisher, args.publisher),
               'term': {'上': '上册', '下': '下册'}.get(args.term, args.term),
               'id': args.id, 'system': args.system, 'revised': True if args.revised else None}
    for book in data['books']:
        if all(v is None or book[k] == v for k, v in filters.items()):
            yield book


def book_info(book):
    info = {k: book[k] for k in ('id', 'title', 'grade', 'stage', 'subject', 'term', 'system',
                                'publisher', 'edition', 'urlKind', 'url')}
    info['revised2022'] = '已标明' if book['revised'] else '未核实'
    if book['year']:
        info['platformYear'] = book['year']
    if book['previewCount']:
        info['preview'] = f"{SITE}#read/{book['id']}/preview/1"
    return info


def activity(book, index, data):
    page = 1 + book['lessons'].index(index) * 2
    base = f"{SITE}#read/{book['id']}/"
    row = {'title': data['lessons'][index]['title'], 'interactive': f'{base}lesson/{page}',
           'selfTest': f'{base}lesson/{page + 1}'}
    for spot in book['spots']:
        if spot['lesson'] == index:
            row['verifiedPDF'] = {'filePage': spot['page'], 'sha256': book['sha256'],
                                  'reader': f"{base}pdf/{spot['page']}"}
    return row


def book_results(data, args):
    for book in ordered_books(data, args):
        fields = [book[k] for k in ('id', 'title', 'edition', 'subject', 'publisher', 'term', 'year')]
        if matches(args.keywords, fields):
            yield {**book_info(book), 'activities': [activity(book, i, data) for i in book['lessons']]}


def ordered_books(data, args):
    return sorted(select_books(data, args), key=lambda b: (
        not b['revised'], b['urlKind'] != 'official', b['system'] != '六三制', b['grade']))


def lesson_results(data, args):
    # Many editions share the same original activity. Keep one real route for
    # each school system/grade/subject/term, preferring a verified file.
    groups = {}
    for book in ordered_books(data, args):
        for index in book['lessons']:
            key = (index, book['system'], book['grade'], book['subject'], book['term'])
            groups.setdefault(key, []).append(book)
    ranked = []
    # Permit both 三角形内角和 and 三角形的内角和.
    keys = [w.replace('的', '') or w for w in args.keywords]
    for (index, *_), books in groups.items():
        lesson = data['lessons'][index]
        quiz = lesson['quiz']
        fields = [lesson[k] for k in ('title', 'question', 'intro', 'prompt', 'explanation')]
        fields.extend([quiz['question'], *quiz['answers'], quiz['why']])
        if not matches(keys, [s.replace('的', '') for s in fields]):
            continue
        title = compact(lesson['title']).replace('的', '')
        book = next((b for b in books if any(s['lesson'] == index for s in b['spots'])), books[0])
        row = activity(book, index, data)
        row.update({k: lesson[k] for k in ('question', 'intro', 'prompt', 'explanation')})
        if args.quiz:
            row['quiz'] = {'question': quiz['question'], 'choices': quiz['answers'],
                           'answer': quiz['answers'][quiz['correct']], 'why': quiz['why']}
        row['exampleBook'] = book_info(book)
        row['matchingBooks'] = len(books)
        ranked.append(((title != ''.join(keys), -sum(w in title for w in keys),
                        'verifiedPDF' not in row), row))
    return [row for _, row in sorted(ranked, key=lambda item: item[0])]


def word_results(data, args):
    for bank in data['banks']:
        if args.grade and bank['grade'] != args.grade:
            continue
        words = [w for w in bank['words'] if matches(args.keywords, [bank['name'], w['en'], w['zh']])]
        if words:
            yield {'grade': bank['grade'], 'name': bank['name'], 'words': words,
                   'classroom': f"{SITE}pk.html?grade={bank['grade']}"}


def main():
    args = arguments()
    data = json.loads(INDEX.read_text(encoding='utf-8'))
    query, kind = {'books': (book_results, '教材书目'), 'lessons': (lesson_results, '书架原创互动课'),
                   'words': (word_results, '原创英语 PK 示范词库')}[args.mode]
    rows = list(query(data, args))
    end = args.offset + args.limit
    response = {'kind': kind, 'total': len(rows), 'offset': args.offset,
                'results': rows[args.offset:end]}
    if end < len(rows):
        response['nextOffset'] = end
    if not rows:
        response['note'] = '本地索引无匹配。请核对筛选条件，不能据此判断教材未收录这个内容。'
    print(json.dumps(response, ensure_ascii=False))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
