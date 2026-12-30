<p align="center">
  <a href="https://edu.quizwink.com/"><img src=".github/readme/cover.svg" width="1200" alt="九年义务教育·书架 · 一至九年级 · 互动书页与单词 PK"></a>
</p>

<p align="center">
  <strong>简体中文</strong> &nbsp;·&nbsp; <a href="i18n/README.zh-Hant.md" lang="zh-Hant">繁體中文</a> &nbsp;·&nbsp; <a href="i18n/README.en.md" lang="en">English</a> &nbsp;·&nbsp; <a href="i18n/README.ja.md" lang="ja">日本語</a>
</p>

<p align="center">
  <strong>课本书架</strong>　按年级、学科和版本查找 1,435 条书目，打开插图做实验。<br>
  <strong>单词飞行赛</strong>　导入自己的词库，两队共用一块屏幕，离线也能玩。
</p>

<p align="center">
  <a href="https://edu.quizwink.com/"><img src=".github/readme/shelf-zh.svg" width="132" alt="打开书架"></a>
  &nbsp;
  <a href="https://edu.quizwink.com/pk.html"><img src=".github/readme/flight-zh.svg" width="132" alt="单词飞行赛"></a>
</p>

<p align="center">
  <strong>在线体验地址</strong> &ensp; <a href="https://edu.quizwink.com/"><code>https://edu.quizwink.com/</code></a>
</p>

## <a name="contents"></a>目录

<p>
  <a href="#recommended"><img src=".github/readme/contents/zh/recommended.svg" width="100%" height="50" align="top" alt="01　赞助商 · LinoRoute" /></a><br>
  <a href="#books"><img src=".github/readme/contents/zh/books.svg" width="100%" height="50" align="top" alt="02　课本书架" /></a><br>
  <a href="#skill"><img src=".github/readme/contents/zh/skill.svg" width="100%" height="50" align="top" alt="03　课程查询 Skill" /></a><br>
  <a href="#labs"><img src=".github/readme/contents/zh/labs.svg" width="100%" height="50" align="top" alt="04　互动插图" /></a><br>
  <a href="#flight"><img src=".github/readme/contents/zh/flight.svg" width="100%" height="50" align="top" alt="05　课堂单词对战" /></a><br>
  <a href="#catalog"><img src=".github/readme/contents/zh/catalog.svg" width="100%" height="50" align="top" alt="06　教材收录范围" /></a><br>
  <a href="#setup"><img src=".github/readme/contents/zh/setup.svg" width="100%" height="50" align="top" alt="07　运行与部署" /></a><br>
  <a href="#license"><img src=".github/readme/contents/zh/license.svg" width="100%" height="50" align="top" alt="08　素材与许可" /></a><br>
  <a href="#contact"><img src=".github/readme/contents/zh/contact.svg" width="100%" height="50" align="top" alt="09　联系与关注" /></a><br>
  <a href="#support"><img src=".github/readme/contents/zh/support.svg" width="100%" height="50" align="top" alt="10　打赏支持" /></a>
</p>

## <a name="recommended"></a><img src=".github/readme/icons/recommended.svg" width="28" align="absmiddle" alt=""> 01　赞助商 · LinoRoute

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="https://linoroute.com/"><img src="assets/linoroute-gateway.svg" width="520" alt="LinoRoute · API 中转站"></a>
      <h3><a href="https://linoroute.com/">API 中转站</a></h3>
      <strong>给应用接入 AI</strong><br>
      做网站、插件或自动化工具时，通过同一个接口调用 GPT、Claude 和 Gemini 等模型。<br>
      <sub>按用量计费，无需订阅 AI 会员。</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="https://shop.linoroute.com/"><img src="assets/linoroute-membership.svg" width="520" alt="LinoRoute · AI 会员代充"></a>
      <h3><a href="https://shop.linoroute.com/">AI 会员代充</a></h3>
      <strong>用 AI 辅助编程</strong><br>
      开通或续费 ChatGPT、Claude 或 Gemini 会员，用 AI 写代码、查文档和排查报错。<br>
      <sub>暂不支持在中国大陆购买或使用。</sub>
    </td>
  </tr>
  <tr>
    <td align="center"><a href="https://linoroute.com/"><img src=".github/readme/api-zh.svg" width="132" alt="查看接入方式"></a></td>
    <td align="center"><a href="https://shop.linoroute.com/"><img src=".github/readme/plans-zh.svg" width="132" alt="查看会员套餐"></a></td>
  </tr>
</table>

## <a name="books"></a><img src=".github/readme/icons/books.svg" width="28" align="absmiddle" alt=""> 02　课本书架

<p align="center"><a href="https://github.com/taorobotics/AI_Education/releases/latest/download/bookshelf.zip">下载离线书架</a> &ensp;·&ensp; <a href="https://github.com/taorobotics/AI_Education/releases/latest">全部发布文件</a></p>

一到九年级的互动教材书架。选一本书，翻到感兴趣的知识点，动手改变插图里的条件。英语课上，两队还可以共用一块屏幕，来一局老师自己出题的单词飞行赛。

[![书架首页，按年级、学科、版本和册次筛选教材](docs/images/bookshelf.webp)](https://edu.quizwink.com/)

可以直接对比[一年级](https://edu.quizwink.com/#books?g=1)与[八年级](https://edu.quizwink.com/#books?g=8)的语文上册。不同学制、出版社和上下册分别匹配，选具体学科可以并排看各版封面。

## <a name="skill"></a><img src=".github/readme/icons/skill.svg" width="28" align="absmiddle" alt=""> 03　课程查询 Skill

查询脚本只用 Python 3.10+ 标准库，可离线查书目、原创互动内容和英语 PK 示范词库。它不搜索教材全文，只有部分知识点核对过 PDF 文件页码。

**01　安装 Skill**

将下面的提示词发给支持安装 Skill、能访问 GitHub 并运行 Python 的 AI 助手。若助手无法写入技能目录，请按下方平台指南手动安装。

```text
请从以下地址安装 textbook-shelf Skill。按当前 AI 助手支持的方式安装，按需在独立环境中安装依赖，并验证能否使用。若已有同名 Skill，请先告知我，不要覆盖。
https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf
```

**02　试用 Skill**

```text
请用 textbook-shelf Skill 查找人教版八年级物理上册的「光的折射」，给我互动课链接和已核对的 PDF 文件页码。
```

**按平台手动安装**　·　[下载 Skill ZIP](https://edu.quizwink.com/downloads/textbook-shelf-skill.zip)　·　[官网说明](https://edu.quizwink.com/?lang=zh#skill)　·　[查看源码](https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf)

<details>
<summary><strong>Codex</strong></summary>

解压后，将 `textbook-shelf/` 放入 `~/.agents/skills/`。也可以让 `$skill-installer` 从[源码目录](https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf)安装。新开对话，用 `$textbook-shelf` 加上查询内容。

[官方指南](https://developers.openai.com/codex/skills/)

</details>

<details>
<summary><strong>Claude Code</strong></summary>

解压后，将 `textbook-shelf/` 放入 `~/.claude/skills/`。在本机的 Claude Code 中输入 `/textbook-shelf`，再写下查询内容。

[官方指南](https://code.claude.com/docs/en/skills)

</details>

<details>
<summary><strong>Cursor</strong></summary>

解压后，将 `textbook-shelf/` 放入项目的 `.cursor/skills/`。在该项目的 Agent 对话中发送上面的试用提示词。

[官方指南](https://cursor.com/docs/context/skills)

</details>

<details>
<summary><strong>Google Antigravity</strong></summary>

解压后，将 `textbook-shelf/` 放入项目的 `.agents/skills/`。打开该工作区，发送上面的试用提示词。

[官方指南](https://antigravity.google/docs/skills/)

</details>

<details>
<summary><strong>腾讯 WorkBuddy</strong></summary>

在「技能」中依次选择「添加技能」「上传技能」，选择本地技能包。若要求选择文件夹，请先解压并选中含 `SKILL.md` 的 `textbook-shelf/`。确认技能已启用，再发送试用提示词。

[官方指南](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)

</details>

<details>
<summary><strong>ChatGPT</strong></summary>

若工作区支持上传，在 Skills 中选 Add，再选 Upload from your computer，按界面提示上传技能包。运行查询需要工作区允许执行 Python。

[官方指南](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)

</details>

## <a name="labs"></a><img src=".github/readme/icons/labs.svg" width="28" align="absmiddle" alt=""> 04　互动插图

| [物理 · 光的折射](https://edu.quizwink.com/#read/g87a8088c1/lesson/1) | [数学 · 三角形的内角和](https://edu.quizwink.com/#read/gb5ca0b733/lesson/1) |
| --- | --- |
| [![光从空气进入水中，调节光源并对比折射角](docs/images/refraction.webp)](https://edu.quizwink.com/#read/g87a8088c1/lesson/1) | [![拖动三角形顶点，观察三个角拼成平角](docs/images/triangle.webp)](https://edu.quizwink.com/#read/gb5ca0b733/lesson/1) |
| 把入射角调到 45°，选「水」，记下折射角。保持入射角不变，换成「玻璃」，看看光线是否更靠近法线。 | 先拖出一个钝角三角形，再点「拼一拼」。让三个角拼成平角后，继续拖动顶点。 |

按 `/` 搜索「一年级语文上册」，还可以看看「山、水、日」的字形变化。用方向键、轻扫或页码框翻页。复制书页链接，学生打开时就能到达同一册的同一页。自选的本地文件不会随链接分享。

<details>
<summary>查看手机版书架</summary>

<img src="docs/images/mobile.webp" width="320" alt="手机上的年级、学科选择与教材封面">

</details>

## <a name="flight"></a><img src=".github/readme/icons/flight.svg" width="28" align="absmiddle" alt=""> 05　课堂单词对战

[开始对战](https://edu.quizwink.com/pk.html)　·　[下载单文件课件](https://github.com/taorobotics/AI_Education/releases/latest/download/word-race.html)　·　[下载 CSV 范例](https://github.com/taorobotics/AI_Education/releases/latest/download/words.csv)　·　[查看演示视频](https://github.com/taorobotics/AI_Education/releases/latest/download/flight.mp4)

| 两队同屏答题 | 老师编辑词库 |
| --- | --- |
| [![两架飞机在跑道上竞速，答题揭晓，双方比分 4 比 3](docs/images/flight.webp)](https://edu.quizwink.com/pk.html) | [![编辑英文、中文和例句，也可以从表格粘贴](docs/images/editor.webp)](docs/images/editor.webp) |

从书架或英语课本进入会优先匹配当前年级。单独打开时默认使用五年级「在路上」。内置 9 组、共 120 个原创示范词和例句，老师可以换成本周的教学内容。

1. **备课**　在「我的词库」中点「新建词库」，也可编辑示范词库。粘贴 Excel 的英文、中文、例句三列，或导入 [UTF-8 CSV](docs/words.csv)。例句可留空，至少准备四组意思不同的词。
2. **定题**　选中英互译方向、题量和作答时间，默认 8 题，每题 12 秒。点「预览题目」检查干扰项，可手动换词，再点「使用这组题」。
3. **投屏**　点「试按键位」，然后「开始对战」。每人每题可答一次。双方都答完或超时后揭晓，答对得一分。结算后可以加赛、换边再赛或只练错词。
4. **带去教室**　点「导出课件」，把生成的 HTML 拷到另一台电脑，双击即可离线使用。文件含**当前整份词库、例句、答案、队名、设置和已确认的题序**。发给学生前请检查全部内容。

| 左队 | 右队 | 老师 |
| --- | --- | --- |
| `A` `S` `Z` `X` | `K` `L` `N` `M` | `P` 暂停或继续，空格进入下一题 |

四个键按从左到右、从上到下对应选项，触摸屏可同时点选。自建词库、收藏和进度保存在当前浏览器。换设备、移动本地文件或清理站点数据可能导致记录不可用，重要词库请导出 CSV 备份。

## <a name="catalog"></a><img src=".github/readme/icons/catalog.svg" width="28" align="absmiddle" alt=""> 06　教材收录范围

当前快照覆盖 **9 个年级、22 个分类**。每条书目对应具体学制、版本和册次。默认显示八年级、按 2022 年版课标修订的教材。同一学科可在封面下切换版本。**课标年份与教材出版年份分开记录**，各地选用版本请以学校为准。

| 书目状态 | 书目 | 有预览索引 | 有整本 PDF 来源 |
| --- | ---: | ---: | ---: |
| 标明按 2022 年版课标修订 | 1,385 | 1,091 | 177 |
| 未核实修订状态 | 50 | 27 | 44 |
| 合计 | 1,435 | 1,118 | 221 |

- **互动书页**有 174 个不同标题的原创主题，部分复用同一模型。同年级、学科、册次的不同版本可共用拓展内容。目前有 [7 册的 8 个位置](tools/catalog/spots.md)经过 PDF 文件页核对。其余活动只按知识点组织。
- **教材封面**按国家平台的教材资源 ID 匹配。1,410 条有独立的静态缩略图地址，首排 54 册的低分辨率预览随网站加载，其余图片按需向平台请求。另有 24 条没有可核对的资源 ID，1 条仅有视频截图。找不到对应图片、加载失败或离线时显示「示意封面」。实际封面可能因印次不同而变化。
- **教材预览**按公开清单按需加载图片，可能跳页。部分来源需要登录。音乐类只提供静态封面、原创可视化、来源入口或本机阅读。
- **PDF 阅读**支持选择本机文件，也可以在有整本来源时主动请求外部文件。在线模式会核对字节数和 SHA-256。预览与整本来源有重叠，实际可用性取决于外部服务。仓库与离线包均不含第三方教材原件、预览图或用户文件。
- **覆盖范围**仍有缺口，例如六三制语文四至六年级下册、九年级下册的修订标记尚待核实。详见[数据来源、去重规则及生成命令](tools/catalog/README.md)。

## <a name="setup"></a><img src=".github/readme/icons/setup.svg" width="28" align="absmiddle" alt=""> 07　运行与部署

解压 [bookshelf.zip](https://github.com/taorobotics/AI_Education/releases/latest/download/bookshelf.zip)，双击 `index.html`。书架、互动、自测、本地 PDF 和单词赛都可以离线使用。只需要课堂练习时可单独打开 `pk.html`。网站使用原生 HTML、CSS、JavaScript 和 SVG，无需注册或运行应用后端。

开发时可启动本机静态服务器，访问 [127.0.0.1:8000](http://127.0.0.1:8000/)。

```sh
git clone https://github.com/taorobotics/AI_Education.git
cd AI_Education
python -m http.server 8000 --bind 127.0.0.1
```

部署自己的副本时，打开 GitHub 仓库 **Settings** 下的 **Pages**，将 **Source** 设为 **GitHub Actions**，然后在 **Actions** 中手动运行一次 **GitHub Pages**。此后推送到 `main` 会自动检查书目、运行单词赛测试、核对单文件课件并发布静态文件。可查看[部署流程](https://github.com/taorobotics/AI_Education/actions/workflows/pages.yml)。

<details>
<summary>源码结构、重建课件和运行测试</summary>

- `src/site.js`、`src/search.js` 管理筛选、收藏和中文检索。`src/reader.js`、`src/pdf.js` 管理翻页、预览和按需加载的 PDF 阅读器。
- `src/arts.js`、`src/stem.js` 和 [docs/living](docs/living/README.md) 包含互动插图。`src/spots.js` 保存已核对的文件页入口。
- `src/classroom.js` 从书架打开课件。修改 `src/pk-*.js` 或 `src/pk.css` 后，运行 `python tools/pk/build.py` 并一并提交更新后的 `pk.html`。
- 课件内嵌字体子集。补充字形时先安装 FontTools 和 Brotli，运行 `python tools/pk/font.py --font /path/to/NotoSansSC-VF.ttf`，再重建课件。

使用 Python 3.10 以上版本和近期 Node.js。浏览器测试与截图脚本需要 Chrome 和 Python Playwright。

```sh
python tools/catalog/build.py --check
node --test tools/pk/words-test.cjs tools/pk/engine-test.cjs
python tools/pk/build.py
python -m pip install playwright
python tools/check_site.py
python tools/check_covers.py
python tools/pdf/check.py
python tools/pk/teacher.py
python tools/pk/match.py
python tools/screenshots.py
python tools/package_site.py
```

打包结果为 `output/bookshelf.zip`。演示录屏还需 FFmpeg，运行 `python tools/pk/demo.py` 可生成 `output/motion/flight.mp4` 和示例课件。

</details>

## <a name="license"></a><img src=".github/readme/icons/license.svg" width="28" align="absmiddle" alt=""> 08　素材与许可

[六张界面截图](docs/images) · [站标](assets/mark.svg) · [书架插画](assets/sky.webp) · [示意封面图集](assets/covers.webp) · [单词赛天空](assets/flight.webp) · [词库模板](docs/words.csv)

- 原创代码按 [MIT 许可](LICENSE) 发布，可修改、商用和再发布，请保留版权声明及许可全文。首页插画、备用示意封面和飞行背景由 AI 辅助生成，飞机、赛道及互动图使用 SVG 绘制。
- [各年级首排封面预览](docs/images/grades)及书架截图里的教材封面仅用于识别书目，版权归相应出版社和权利人所有，不适用 MIT 许可。逐册来源可从[封面索引](src/grade-previews.js)和「书目信息」查阅。
- [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC) 依照 [SIL Open Font License](assets/fonts/noto-sans-sc/v41/OFL.txt) 使用，附[来源清单](assets/fonts/noto-sans-sc/v41/provenance.json)。[PDF.js](vendor/pdfjs/LICENSE) 采用 Apache-2.0，字体、映射表与解码器保留[各自许可](vendor/pdfjs)。
- 书目来源包括[国家中小学智慧教育平台](https://basic.smartedu.cn/tchMaterial)和 [China-Textbook-New](https://github.com/NBrangerF/China-Textbook-New)。感谢 [livebook](https://github.com/derekfuture/livebook) 与 [ChinaTextbook](https://github.com/TapXWorld/ChinaTextbook) 提供灵感。教材、平台资源及第三方组件的权利仍归各自权利人，项目 MIT 许可不涵盖这些内容。

欢迎[反馈书目错误或贡献互动页](https://github.com/taorobotics/AI_Education/issues)。核对页码时请附年级、学科、版次、册次、来源链接，并区分印刷页与 PDF 文件页。请勿提交学生信息或未经授权的教材文件。

## <a name="contact"></a><img src=".github/readme/icons/contact.svg" width="28" align="absmiddle" alt=""> 09　联系与关注

关注公众号获取项目更新。加好友请优先使用主微信，主微信无法添加时可用备用微信。

<table>
  <tr>
    <th align="center" width="256">公众号</th>
    <th align="center" width="256">主微信</th>
    <th align="center" width="256">备用微信</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="docs/qrcodes/wechat-official.png"><img src="docs/qrcodes/wechat-official.png" width="172" alt="公众号"></a></td>
    <td align="center" valign="middle"><a href="docs/qrcodes/wechat.jpg"><img src="docs/qrcodes/wechat.jpg" width="214" alt="主微信"></a></td>
    <td align="center" valign="middle"><a href="docs/qrcodes/wechat-backup.jpg"><img src="docs/qrcodes/wechat-backup.jpg" width="214" alt="备用微信"></a></td>
  </tr>
</table>

## <a name="support"></a><img src=".github/readme/icons/support.svg" width="28" align="absmiddle" alt=""> 10　打赏支持

以下两个二维码仅用于自愿打赏。感谢你的支持。

<table>
  <tr>
    <th align="center" width="384">微信打赏</th>
    <th align="center" width="384">支付宝打赏</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="docs/qrcodes/wechat-pay.png"><img src="docs/qrcodes/wechat-pay.png" width="286" alt="微信打赏"></a></td>
    <td align="center" valign="middle"><a href="docs/qrcodes/alipay.jpg"><img src="docs/qrcodes/alipay.jpg" width="262" alt="支付宝打赏"></a></td>
  </tr>
</table>

[返回目录](#contents)
