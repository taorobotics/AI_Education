# 书目与预览索引

本次核对日期为 2026-12-28。目录按书目记录计数。每条记录代表某个学制、版本和册次的线索，不能用来判断某校实际使用情况、出版社最新印次、是否免登录阅读或是否允许再发布。

## 数据来源

- [China-Textbook-New 的固定快照](https://github.com/NBrangerF/China-Textbook-New/blob/51cfcdb80106f321c1e85d9905315735d305bafd/catalog.json)更新于 2026-12-21。保留 239 条原顺序和文件元数据，其中 189 条标为按 2022 年版课标修订。其余 50 条保留仓库的原始状态，不能据此认定现行或判断国家平台是否有新版。
- [国家中小学智慧教育平台](https://basic.smartedu.cn/tchMaterial)的[公开书目索引](https://s-file-1.ykt.cbern.com.cn/zxx/ndrs/resources/tch_material/version/data_version.json)引用四份 JSON。本次原始目录有 3,563 条，含高中、教师用书和其他资料。仅取在线、属于小学或初中、明示年级、标题明确含 2022 课标修订说明的学生教材，共 1,509 条。另取原仓库中可回查的未标修订书目作交叉核对。
- 同学制、学科、年级、册次、版本的英语书，按平台给出的年度取最高一条，共减少 125 条。保留不同主编、不同学制、不同谱式。年度仅表示平台标签。5 条五四制历史书目未给出确切年级，暂不推算。
- 将 1,384 条修订书目按官方资源 ID 与仓库匹配，去掉 188 条重复，新增 1,196 条。总计 1,435 条，修订标记 1,385 条，覆盖 22 个分类，含地理图册等独立分类。六三制语文四至六年级下册及九年级下册仍缺修订版标记。请勿据此声称全国完整覆盖。

## 如何理解入口

每条书目都有稳定短 ID、年级、学段、学制、学科、册次、版本、标题、来源和核对备注。`publisher` 是界面简称，可能是“统编版”等版本名。`edition` 保留来源的完整版本标签。`system` 按来源的五四学制标记区分，未单列学制的普通小学、初中按六三制展示。每学年选用情况与出版信息需另行核验。

| urlKind | 数量 | url 指向 |
| --- | ---: | --- |
| official | 1,411 | 由平台公开目录的资源 ID 与类型构成的详情页。抽测部分页面显示需登录。没有逐个验证全文访问 |
| reference | 20 | 课标网站的逐册详情，已核对 20 个页面的 HTML 标题 |
| catalog | 4 | 原仓库地理图册元数据行。独立收录的平台新版图册另有官方入口 |

人教版七年级英语上册的仓库条目所列官方资源已下架。本次保留仓库修订标记并提供第三方书目，同时列出平台 2025 年度的同名版本。两者不可混用页码。`locator` 格式为目录分片名和从 0 开始的记录位置。附带仓库文件名与摘要的记录仅用于标识特定文件，未附带教材文件。

## 生成与校验

### 封面

封面取自同一教材资源 ID 的 `custom_properties.thumbnails`，保留平台提供的完整地址和版本参数。1,410 条对应静态图片，其中 1,383 条标为修订。24 条没有匹配的官方记录，另有一条体育课视频截图被排除。每个地址都与目录快照比对，尚未逐一人工检查所有图片。横向展开的封底、书脊和封面只显示右侧正面。

使用与 [sources.json](sources.json) 摘要对应的四份目录分片生成索引。以下两条命令仅读取目录，不会请求图片。

```sh
python -X utf8 tools/catalog/covers.py --from-cache tools/catalog/.cache
python -X utf8 tools/catalog/covers.py --check
```

网站另附 9 张小尺寸书架首排预览，每张含同年级的 6 个书目。文件位置、书目 ID 和平台缩略图地址由 [grade-previews.js](../../src/grade-previews.js) 对应。平台地址变更时跳过旧图，直接按新地址加载。仅需更新这些预览时，可在联网环境运行 `python tools/grade_previews.py`，使用 Chrome 与 Playwright 截取书架，提交前请逐项核对版本和册次。不要将教材原文件加入仓库。

### 书目与内页预览

在项目根目录使用 Python 3.10 或更高版本。默认从精简书目离线生成，检查模式只比较文件。源文件摘要和精简书目摘要在 [sources.json](sources.json)。

```sh
python -X utf8 tools/catalog/build.py
python -X utf8 tools/catalog/build.py --check
```

如需从公开目录更新，先比较输入。上游有变动时复查数量、年级、年度和已下架记录，随后重新生成。脚本固定了 GitHub 提交，更新该来源需同时检查提交号、记录总数和校验规则。

```sh
python -X utf8 tools/catalog/build.py --refresh --check
python -X utf8 tools/catalog/build.py --refresh
python -X utf8 tools/catalog/previews.py
python -X utf8 tools/catalog/previews.py --check
```

预览索引依赖与当前书目摘要一致的四份平台 JSON。若本地已有同一批数据，可用下列命令替代网络读取。书目生成还需要同一目录内的 `catalog.json` 与 `data_version.json`。缓存默认不纳入版本管理。

```sh
python -X utf8 tools/catalog/build.py --from-cache tools/catalog/.cache --check
python -X utf8 tools/catalog/previews.py --from-cache tools/catalog/.cache --check
```

`previews.py --check` 通过 Node.js 逐条比对 `window.previewFor(book)` 的返回值和公开目录中的静态 JPG 引用。生成和检查均不请求图片、PDF、音频或登录资源。音乐分类、非官方记录、缺失预览的条目都返回空数组。其余 1,118 条共含 54,672 个公开 `SlideN` 引用，按数字排序，保留原主机与路径。27 条存在跳号，未补全空缺。序号代表预览清单中的位置，不能当作纸书页码或 PDF 文件页码。公开列出引用也不构成转载授权。
