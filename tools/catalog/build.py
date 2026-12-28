"""Build the offline textbook index from public bibliographic metadata only."""
from argparse import ArgumentParser
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
from time import sleep
from urllib.parse import parse_qs, urlsplit
from urllib.request import Request, urlopen

HERE = Path(__file__).resolve().parent
SNAPSHOT = HERE / "records.jsonl"
LOCK = HERE / "sources.json"
OUT = HERE.parents[1] / "src" / "catalog.js"
REPO = "NBrangerF/China-Textbook-New"
COMMIT = "51cfcdb80106f321c1e85d9905315735d305bafd"
GIT_JSON = f"https://raw.githubusercontent.com/{REPO}/{COMMIT}/catalog.json"
GIT_PAGE = f"https://github.com/{REPO}/blob/{COMMIT}/catalog.json"
VERSION = "https://s-file-1.ykt.cbern.com.cn/zxx/ndrs/resources/tch_material/version/data_version.json"
HOME = "https://basic.smartedu.cn/tchMaterial"
REVISED = "2022 课标修订版"
PREFIX = re.compile(r"^[（(]根据2022年版课(?:程标准|标)修订[）)]")
REMOVED = {"33f98190-ed21-f303-9657-d29d792f27a9"}  # Confirmed by opening the public detail page.
GRADES = [n + "年级" for n in "一二三四五六七八九"]
STAGES = {"小学", "初中", "小学（五•四学制）", "初中（五•四学制）"}


def encode(row):
    return json.dumps(row, ensure_ascii=False, separators=(",", ":"))


def fetch(url):
    # Read only the pinned repository catalog and the platform's catalog JSON.
    if url not in (GIT_JSON, VERSION) and not re.fullmatch(
        r"https://s-file-\d+\.ykt\.cbern\.com\.cn/zxx/ndrs/resources/tch_material/part_\d+\.json", url
    ):
        raise ValueError(f"Unexpected metadata source {url}")
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"Accept": "application/json"}), timeout=45) as r:
                return r.read()
        except OSError:
            if attempt == 2:
                raise
            sleep(2 ** attempt)


def platform_id(url):
    return parse_qs(urlsplit(url or "").query).get("contentId", [None])[0]


def extract(cache=None):
    """Retain only the input facts required to rebuild and audit the catalog."""
    sources = {}

    def read(url):
        data = (cache / url.rsplit("/", 1)[1]).read_bytes() if cache else fetch(url)
        sources[url] = sha256(data).hexdigest()
        return data

    raw = read(GIT_JSON)
    github = json.loads(raw)
    line_numbers = [i for i, s in enumerate(raw.splitlines(), 1) if s.lstrip().startswith(b'"path":')]
    keys = "path stage subject grade volume edition status pages bytes sha256 parts release_asset kebiao_url".split()
    rows = []
    for book, line in zip(github["books"], line_numbers, strict=True):
        record = {key: book[key] for key in keys if book.get(key) is not None}
        record.update(line=line, contentId=platform_id(book.get("platform_url")))
        rows.append(record)
    ids = {x["contentId"] for x in rows if x["contentId"]}
    version = json.loads(read(VERSION))
    counts = Counter()
    for url in version["urls"].split(","):
        part = url.rsplit("/", 1)[1]
        for position, doc in enumerate(json.loads(read(url))):
            counts["all"] += 1
            title = doc["title"].strip()
            tags = {tag["tag_dimension_id"]: tag["tag_name"] for tag in doc["tag_list"]}
            if doc["status"] != "ONLINE" or tags.get("5036342742") != "电子教材":
                continue
            if tags.get("zxxxd") not in STAGES or "教师用书" in title:
                continue
            if tags.get("zxxnj") not in GRADES:
                if PREFIX.match(title):
                    counts["unknownGrade"] += 1
                continue
            if PREFIX.match(title):
                counts["revised"] += 1
            elif doc["id"] not in ids:
                continue
            if doc["resource_type_code"] not in ("assets_document", "thematic_course"):
                raise ValueError(f"Unknown document kind for {title}")
            rows.append(dict(
                contentId=doc["id"], kind=doc["resource_type_code"], title=title,
                stage=tags["zxxxd"], subject=tags["zxxxk"], edition=tags["zxxbb"],
                grade=GRADES.index(tags["zxxnj"]) + 1, volume=tags["zxxcc"],
                year=tags.get("bknd", ""), locator=f"{part}/{position}",
            ))
    info = dict(repositorySnapshot=github["snapshot_date"], moduleVersion=version["module_version"],
                platformCounts=counts, sha256=sources, recordsSha256=snapshot_digest(rows))
    return rows, info


def snapshot_digest(rows):
    return sha256("".join(encode(row) + "\n" for row in rows).encode()).hexdigest()


def subject(b):
    name = b["subject"]
    if name == "艺术·舞蹈/影视/戏剧":
        matches = [s for s in ("舞蹈", "影视", "戏剧") if s in b["title"]]
        if len(matches) != 1:
            raise ValueError(b)
        return matches[0]
    return name.removeprefix("艺术·")


def edition_key(b):
    # Do not merge English editors, school systems or types of musical notation.
    notation = next((s for s in ("五线谱", "简谱") if s in b["title"]), "")
    return b["stage"], subject(b), b["edition"], b["grade"], b["volume"], notation


def summarize(b):
    term = next((s for s in ("上册", "下册", "全一册") if s in b["volume"]), b["volume"])
    return dict(
        grade=b["grade"], stage=b["stage"][:2],
        system="五四制" if "五" in b["stage"] or "五四学制" in b["edition"] else "六三制",
        subject=subject(b), term=term, publisher=re.split(r"[(（ ]", b["edition"])[0],
        edition=b["edition"],
    )


def official_page(b):
    return (f"{HOME}/detail?contentType={b['kind']}&contentId={b['contentId']}"
            "&catalogType=tchMaterial&subCatalog=dzjc")


def build(rows):
    gh = [b for b in rows if "line" in b]
    platform = {b["contentId"]: b for b in rows if "kind" in b}
    if len(gh) != 239 or len(gh) + len(platform) != len(rows):
        raise ValueError("Unexpected source count or duplicate platform ID")
    best = {}
    for b in platform.values():
        if not PREFIX.match(b["title"]):
            continue
        key = edition_key(b)
        old = best.get(key)
        if old:
            if not (subject(b) == "英语" and old["year"] and b["year"] and old["year"] != b["year"]):
                raise ValueError(f"Ambiguous duplicate: {key}")
            if b["year"] < old["year"]:
                continue
        best[key] = b
    result, used = [], set()
    for g in gh:
        entry = summarize(g)
        entry["id"] = "g" + sha256(g["path"].encode()).hexdigest()[:9]
        for field in ("path", "bytes", "pages", "status", "sha256", "parts", "release_asset"):
            if field in g:
                entry[field] = g[field]
        entry["revised"] = g["status"] == REVISED
        entry["source"] = f"{GIT_PAGE}#L{g['line']}"
        official = platform.get(g["contentId"])
        if official:
            for field in ("stage", "grade", "subject", "term", "system"):
                if entry[field] != summarize(official)[field]:
                    raise ValueError((field, g, official))
            if entry["revised"] != bool(PREFIX.match(official["title"])):
                raise ValueError(f"Edition changed. Review {g['path']}")
            entry.update(title=PREFIX.sub("", official["title"]), url=official_page(official),
                         urlKind="official", locator=official["locator"], year=official["year"])
            entry["note"] = ("国家平台书名标明依据 2022 年版课标修订。" if entry["revised"]
                             else "平台书名未标明按 2022 年版课标修订。")
            used.add(g["contentId"])
        else:
            if g["contentId"] and g["contentId"] not in REMOVED:
                raise ValueError(f"Platform entry missing. Check the source: {g['path']}")
            entry.update(title=Path(g["path"]).stem.split("·")[0],
                         url=g.get("kebiao_url", entry["source"]),
                         urlKind="reference" if g.get("kebiao_url") else "catalog")
            entry["note"] = ("仓库标为修订版，原平台条目已下架，提供第三方书目信息。"
                             if g["contentId"] in REMOVED else "仅沿用仓库书目，未核实新课标修订状态。")
        result.append(entry)
    for key, b in sorted(best.items()):
        if b["contentId"] in used:
            continue
        entry = summarize(b)
        entry.update(id="s" + b["contentId"].replace("-", "")[:9], title=PREFIX.sub("", b["title"]),
                     revised=True, status=REVISED, year=b["year"], url=official_page(b), urlKind="official",
                     source=HOME, locator=b["locator"], path=None, bytes=None, pages=None,
                     note="国家平台书名标明依据 2022 年版课标修订。")
        result.append(entry)
    return result


def validate(result):
    if len({b["id"] for b in result}) != len(result):
        raise ValueError("Short ID collision")
    if len({b["url"] for b in result}) != len(result):
        raise ValueError("Duplicate entry URL")
    if sum(b["revised"] for b in result[:239]) != 189:
        raise ValueError("Unexpected revision count for pinned snapshot")
    if {b["grade"] for b in result if b["revised"]} != set(range(1, 10)):
        raise ValueError("Missing grades")
    for b in result:
        if not 1 <= b["grade"] <= 9 or not re.fullmatch("上册|下册|全一册|C[1-5]", b["term"]):
            raise ValueError(b)
        if not b["title"] or not b["edition"] or not b["subject"]:
            raise ValueError(b)
        if not b["url"].startswith((HOME + "/detail?", "https://www.kebiao.org/textbooks/", GIT_PAGE + "#L")):
            raise ValueError(b["url"])
        if not b["path"] and not b["revised"]:
            raise ValueError(b)
    print(len(result), "records,", sum(b["revised"] for b in result), "revised")
    print(Counter(b["urlKind"] for b in result))
    print(Counter(b["subject"] for b in result if b["revised"]))


def main():
    cli = ArgumentParser(description=__doc__)
    inputs = cli.add_mutually_exclusive_group()
    inputs.add_argument("--refresh", action="store_true", help="Re-read the public metadata sources")
    inputs.add_argument("--from-cache", type=Path, help="Use previously saved catalog JSON files")
    cli.add_argument("--check", action="store_true", help="Do not write files, verify reproducibility")
    args = cli.parse_args()
    if args.refresh or args.from_cache:
        rows, lock = extract(args.from_cache)
    else:
        rows = [json.loads(line) for line in SNAPSHOT.read_text(encoding="utf8").splitlines()]
        lock = json.loads(LOCK.read_text(encoding="utf8"))
        if snapshot_digest(rows) != lock["recordsSha256"]:
            raise ValueError("Input snapshot differs from sources.json")
    data = build(rows)
    validate(data)
    generated = "// Generated by tools/catalog/build.py from public book metadata.\nwindow.CATALOG = [\n"
    generated += ",\n".join(encode(b) for b in data) + "\n];\n"
    files = {OUT: generated}
    if args.refresh or args.from_cache:
        files[SNAPSHOT] = "".join(encode(row) + "\n" for row in rows)
        files[LOCK] = json.dumps(lock, indent=2, ensure_ascii=False) + "\n"
    for path, contents in files.items():
        if args.check:
            if not path.exists() or path.read_text(encoding="utf8") != contents:
                raise SystemExit(f"Differs from generated data: {path}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(contents, encoding="utf8", newline="\n")


if __name__ == "__main__":
    main()
