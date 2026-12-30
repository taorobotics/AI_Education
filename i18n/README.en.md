<p align="center">
  <a href="https://edu.quizwink.com/"><img src="../.github/readme/cover-en.svg" width="1200" alt="Textbook Shelf · GRADES 1–9 · INTERACTIVE LESSONS"></a>
</p>

<p align="center">
  <a href="../README.md" lang="zh-Hans">简体中文</a> &nbsp;·&nbsp; <a href="README.zh-Hant.md" lang="zh-Hant">繁體中文</a> &nbsp;·&nbsp; <strong>English</strong> &nbsp;·&nbsp; <a href="README.ja.md" lang="ja">日本語</a>
</p>

<p align="center">
  <strong>Textbook Shelf</strong> · Browse 1,435 entries for grades 1–9 and experiment with interactive diagrams.<br>
  <strong>Word Flight</strong> · Bring your own vocabulary list and play in two teams on one screen, even offline.
</p>

<p align="center">
  <a href="https://edu.quizwink.com/"><img src="../.github/readme/shelf-en.svg" width="132" alt="Open shelf"></a>
  &nbsp;
  <a href="https://edu.quizwink.com/pk.html"><img src="../.github/readme/flight-en.svg" width="132" alt="Word Flight"></a>
</p>

<p align="center">
  <strong>Live demo</strong> &ensp; <a href="https://edu.quizwink.com/"><code>https://edu.quizwink.com/</code></a>
</p>

## <a name="contents"></a>Table of contents

<p>
  <a href="#recommended"><img src="../.github/readme/contents/en/recommended.svg" width="100%" height="50" align="top" alt="01　Sponsor · LinoRoute" /></a><br>
  <a href="#books"><img src="../.github/readme/contents/en/books.svg" width="100%" height="50" align="top" alt="02　Bookshelf" /></a><br>
  <a href="#skill"><img src="../.github/readme/contents/en/skill.svg" width="100%" height="50" align="top" alt="03　Course lookup skill" /></a><br>
  <a href="#labs"><img src="../.github/readme/contents/en/labs.svg" width="100%" height="50" align="top" alt="04　Interactive diagrams" /></a><br>
  <a href="#flight"><img src="../.github/readme/contents/en/flight.svg" width="100%" height="50" align="top" alt="05　Word Flight" /></a><br>
  <a href="#catalog"><img src="../.github/readme/contents/en/catalog.svg" width="100%" height="50" align="top" alt="06　Catalog coverage" /></a><br>
  <a href="#setup"><img src="../.github/readme/contents/en/setup.svg" width="100%" height="50" align="top" alt="07　Setup and deployment" /></a><br>
  <a href="#license"><img src="../.github/readme/contents/en/license.svg" width="100%" height="50" align="top" alt="08　Assets and licenses" /></a><br>
  <a href="#contact"><img src="../.github/readme/contents/en/contact.svg" width="100%" height="50" align="top" alt="09　WeChat" /></a><br>
  <a href="#support"><img src="../.github/readme/contents/en/support.svg" width="100%" height="50" align="top" alt="10　Leave a tip" /></a>
</p>

## <a name="recommended"></a><img src="../.github/readme/icons/recommended.svg" width="28" align="absmiddle" alt=""> 01　Sponsor · LinoRoute

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <a href="https://linoroute.com/"><img src="../assets/linoroute-gateway.svg" width="520" alt="LinoRoute · API gateway"></a>
      <h3><a href="https://linoroute.com/">API gateway</a></h3>
      <strong>Build AI into your app</strong><br>
      Use one API to call GPT, Claude and Gemini from a website, plugin or automation script.<br>
      <sub>Pay for usage. No AI subscription required.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <a href="https://shop.linoroute.com/"><img src="../assets/linoroute-membership.svg" width="520" alt="LinoRoute · AI subscriptions"></a>
      <h3><a href="https://shop.linoroute.com/">AI subscriptions</a></h3>
      <strong>Code with an AI assistant</strong><br>
      Start or renew a ChatGPT, Claude or Gemini plan to write code, read docs and debug in the official app.<br>
      <sub>Unavailable for purchase or use in mainland China.</sub>
    </td>
  </tr>
  <tr>
    <td align="center"><a href="https://linoroute.com/"><img src="../.github/readme/api-en.svg" width="132" alt="Explore the API"></a></td>
    <td align="center"><a href="https://shop.linoroute.com/"><img src="../.github/readme/plans-en.svg" width="132" alt="View plans"></a></td>
  </tr>
</table>

## <a name="books"></a><img src="../.github/readme/icons/books.svg" width="28" align="absmiddle" alt=""> 02　Bookshelf

<p align="center"><a href="https://github.com/taorobotics/AI_Education/releases/latest/download/bookshelf.zip">Download offline</a> &ensp;·&ensp; <a href="https://github.com/taorobotics/AI_Education/releases/latest">All releases</a></p>

[Textbook Shelf](https://edu.quizwink.com/) brings together textbooks for grades 1–9 in China. Pick a book, find a topic and change one thing in the diagram to see what happens. For English class, two teams can race on a shared screen using words their teacher has chosen.

The site is in Simplified Chinese. This guide includes the Chinese labels you'll see on screen.

[![Textbook Shelf with filters for grade, subject, edition and volume](../docs/images/bookshelf.webp)](https://edu.quizwink.com/)

Try comparing the first volume (上册) of the Chinese language textbook (语文) for [Grade 1](https://edu.quizwink.com/#books?g=1) and [Grade 8](https://edu.quizwink.com/#books?g=8). Select a subject to see the covers of different editions side by side. The catalog distinguishes school systems, publishers and volumes.

## <a name="skill"></a><img src="../.github/readme/icons/skill.svg" width="28" align="absmiddle" alt=""> 03　Course lookup skill

The search script uses only the Python 3.10+ standard library. It searches the catalog, original interactive lessons and Word Flight sample lists offline. It doesn't search the full text of textbooks. Only some topics have verified PDF page numbers.

**01　Install the skill**

Send this prompt to an AI assistant that can install skills, access GitHub and run Python. If it cannot write to the skills directory, follow the manual steps below.

```text
Install the textbook-shelf Skill from the link below using the method supported by this AI assistant. Install any required dependencies in an isolated environment and verify that the skill works. If a skill with the same name exists, let me know before overwriting it.
https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf
```

**02　Try the skill**

```text
Use the textbook-shelf Skill to find “Refraction of light” (光的折射) in Grade 8 Physics, Volume 1 (人教版). Give me the interactive lesson link and the verified page number in the PDF.
```

**Manual installation by platform**　·　[Download Skill ZIP](https://edu.quizwink.com/downloads/textbook-shelf-skill.zip)　·　[Website guide](https://edu.quizwink.com/?lang=en#skill)　·　[View source](https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf)

<details>
<summary><strong>Codex</strong></summary>

Unzip the archive and place `textbook-shelf/` in `~/.agents/skills/`. You can also ask `$skill-installer` to install it from the [source folder](https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf). Start a new chat and type `$textbook-shelf` followed by your question.

[Official guide](https://developers.openai.com/codex/skills/)

</details>

<details>
<summary><strong>Claude Code</strong></summary>

Unzip the archive and place `textbook-shelf/` in `~/.claude/skills/`. In a local Claude Code session, type `/textbook-shelf` followed by your question.

[Official guide](https://code.claude.com/docs/en/skills)

</details>

<details>
<summary><strong>Cursor</strong></summary>

Unzip the archive and place `textbook-shelf/` in the project’s `.cursor/skills/` folder. Send the sample query above in an Agent chat in that project.

[Official guide](https://cursor.com/docs/context/skills)

</details>

<details>
<summary><strong>Google Antigravity</strong></summary>

Unzip the archive and place `textbook-shelf/` in the project’s `.agents/skills/` folder. Open that workspace and send the sample query above.

[Official guide](https://antigravity.google/docs/skills/)

</details>

<details>
<summary><strong>WorkBuddy</strong></summary>

In Skills, choose Add Skill, then Upload Skill. Select the local package. If prompted for a folder, unzip the archive and select the `textbook-shelf/` folder containing `SKILL.md`. Check that the skill is enabled, then send the sample query.

[Official guide](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)

</details>

<details>
<summary><strong>ChatGPT</strong></summary>

If your workspace supports uploads, open Skills, select Add, then Upload from your computer and follow the prompts to upload the skill package. Your workspace must allow Python execution for queries to run.

[Official guide](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)

</details>

## <a name="labs"></a><img src="../.github/readme/icons/labs.svg" width="28" align="absmiddle" alt=""> 04　Interactive diagrams

| [Physics · Refraction of light](https://edu.quizwink.com/#read/g87a8088c1/lesson/1) | [Math · The sum of a triangle's interior angles](https://edu.quizwink.com/#read/gb5ca0b733/lesson/1) |
| --- | --- |
| [![A beam of light bends as it passes from air into water](../docs/images/refraction.webp)](https://edu.quizwink.com/#read/g87a8088c1/lesson/1) | [![The three interior angles of a triangle fit together to form a straight angle](../docs/images/triangle.webp)](https://edu.quizwink.com/#read/gb5ca0b733/lesson/1) |
| Set the flashlight to 45°. Select 水 (water) and note the angle of refraction. Switch to 玻璃 (glass). Which ray is closer to the dashed vertical line, called the normal? | Drag vertex A until the triangle has an obtuse angle. Click 拼一拼 to bring all three angles together. Once they form a straight angle, drag A again. What changes? |

Press `/` and search for `一年级语文上册` to see how the characters 山 (mountain), 水 (water) and 日 (sun) evolved. Turn pages with the arrow keys, swipe or type a page number. Copy the page link to send students straight to the same volume and page. The link never includes a file you opened from your device.

<details>
<summary>See the bookshelf on a phone</summary>

<img src="../docs/images/mobile.webp" width="320" alt="Grade and subject filters above textbook covers on a phone">

</details>

## <a name="flight"></a><img src="../.github/readme/icons/flight.svg" width="28" align="absmiddle" alt=""> 05　Word Flight

[Play Word Flight](https://edu.quizwink.com/pk.html) · [Download the standalone HTML lesson](https://github.com/taorobotics/AI_Education/releases/latest/download/word-race.html) · [Download a sample CSV](https://github.com/taorobotics/AI_Education/releases/latest/download/words.csv) · [Watch the demo](https://github.com/taorobotics/AI_Education/releases/latest/download/flight.mp4)

| Two teams, one screen | The teacher's word list editor |
| --- | --- |
| [![Two planes race as the answers appear, with the blue team ahead 4–3](../docs/images/flight.webp)](https://edu.quizwink.com/pk.html) | [![Edit English words, Chinese meanings and example sentences or paste them from a spreadsheet](../docs/images/editor.webp)](../docs/images/editor.webp) |

When you launch Word Flight from the bookshelf or an English textbook, it picks a word list for the current grade if available. The standalone version defaults to the Grade 5 list 在路上 (On the Road). The nine original sample lists include 120 words with example sentences. You can replace them with this week's vocabulary.

1. **Prepare a word list.** Open 我的词库 and select 新建词库 to create a list, or click 编辑词库 to adapt a sample. Paste three columns from Excel (English word, Chinese meaning, example sentence) or import a [UTF-8 CSV](../docs/words.csv). Example sentences are optional. Use at least four words with distinct meanings.
2. **Review the questions.** Choose the translation direction, number of questions and time limit. The default is eight questions with 12 seconds each. Click 预览题目 to check the answer choices. You can replace any incorrect option before clicking 使用这组题 to confirm the set.
3. **Play on a shared screen.** Click 试按键位 to test the keys, then 开始对战 to start. Each team gets one answer per question. Answers appear once both teams have responded or time runs out. Each correct answer earns one point. At the end, you can break a tie (加赛一题), switch sides for a rematch (换边再赛) or practice just the words either team missed (只练错词).
4. **Take the lesson to class.** Click 导出课件, copy the HTML file to another computer and double-click it to play offline. The file contains **the entire selected word list, example sentences, answers, team names, settings and confirmed question order**. Review all of it before sharing the file with students.

| Left team | Right team | Teacher |
| --- | --- | --- |
| `A` `S` `Z` `X` | `K` `L` `N` `M` | `P` to pause or resume, `Space` for the next question |

The four keys follow the choices from left to right across the top row, then the bottom row. On a touchscreen, both teams can tap at the same time.

Your browser stores custom word lists, bookmarks and reading progress. You may lose access to them if you switch devices, move a local file or clear site data. Export important word lists as CSV backups.

## <a name="catalog"></a><img src="../.github/readme/icons/catalog.svg" width="28" align="absmiddle" alt=""> 06　Catalog coverage

The current snapshot spans **9 grades and 22 categories**. Each entry identifies a school system, edition and volume. The bookshelf opens to Grade 8 textbooks marked as revised to align with the 2022 curriculum standards. Use the selector below a cover to switch editions for that subject. **The year of the curriculum standards and the book's publication year are recorded separately.** Check with your school to find out which edition it uses.

| Revision status | Entries | With a preview index | With a full PDF source |
| --- | ---: | ---: | ---: |
| Marked as revised for the 2022 standards | 1,385 | 1,091 | 177 |
| Revision status unverified | 50 | 27 | 44 |
| Total | 1,435 | 1,118 | 221 |

- **Interactive pages.** The collection includes 174 original topics, some of which share the same interactive model. Different editions for the same grade, subject and volume can share activities. So far, [eight locations in seven books](../tools/catalog/spots.md) have been checked against the corresponding PDF pages. All other activities are organized by topic only.
- **Covers.** The bookshelf matches covers by resource ID on China's national education platform. There are 1,410 entries with individual thumbnail URLs. The site includes low-resolution previews of 54 books shown in the first row across all grades and requests other covers from the platform as needed. Another 24 entries lack a verifiable resource ID, and one has only a video still. When a cover is missing or fails to load, including offline, the bookshelf shows a placeholder labeled 示意封面. Covers may vary between printings.
- **Page previews.** The reader loads images on demand from public indexes. Some pages may be missing, and some sources require sign-in. Music titles offer only static covers, original visualizations, links to sources and the option to read a local file.
- **PDF reader.** Open a file from your device or request a full PDF when an external source is listed. For online files, the reader checks the byte count and SHA-256 digest. Some entries have both a preview index and a full PDF source. Availability depends on the external services. The repository and offline package exclude third-party textbook files, page previews and user files.
- **Known gaps.** Revision status remains unverified for some Chinese language textbooks, including the second volumes (下册) for grades 4–6 and 9 in the system with six years of primary school and three years of junior secondary school. See [catalog sources, deduplication rules and build commands](../tools/catalog/README.md).

## <a name="setup"></a><img src="../.github/readme/icons/setup.svg" width="28" align="absmiddle" alt=""> 07　Setup and deployment

Download [bookshelf.zip](https://github.com/taorobotics/AI_Education/releases/latest/download/bookshelf.zip) from the [latest release](https://github.com/taorobotics/AI_Education/releases/latest), extract it and double-click `index.html`. The bookshelf, interactive diagrams, quizzes, local PDF reader and Word Flight all work offline. For Word Flight alone, open `pk.html`. The site uses plain HTML, CSS, JavaScript and SVG. No account or application server is required.

For development, start a local static server and open [127.0.0.1:8000](http://127.0.0.1:8000/).

```sh
git clone https://github.com/taorobotics/AI_Education.git
cd AI_Education
python -m http.server 8000 --bind 127.0.0.1
```

To deploy your own copy on GitHub, open **Pages** in your repository’s **Settings** and set **Source** to **GitHub Actions**. In the **Actions** tab, run **GitHub Pages** manually once. Subsequent pushes to `main` automatically check the catalog, run the Word Flight tests, verify the standalone lesson and publish the static site. See the [deployment workflow](https://github.com/taorobotics/AI_Education/actions/workflows/pages.yml).

<details>
<summary>Source files, rebuilding Word Flight and running tests</summary>

- `src/site.js` and `src/search.js` handle filters, bookmarks and Chinese search. `src/reader.js` and `src/pdf.js` handle page navigation, previews and the PDF reader, which loads on demand.
- `src/arts.js`, `src/stem.js` and [docs/living](../docs/living/README.md) contain the interactive diagrams. `src/spots.js` records verified links between activities and PDF pages.
- `src/classroom.js` opens Word Flight from the bookshelf. After editing `src/pk-*.js` or `src/pk.css`, run `python tools/pk/build.py` and commit the updated `pk.html` alongside your changes.
- The standalone lesson embeds a font subset. To add glyphs, install FontTools and Brotli, run `python tools/pk/font.py --font /path/to/NotoSansSC-VF.ttf` and rebuild the lesson.

Use Python 3.10 or later and a recent version of Node.js. Browser tests and screenshots also require Chrome and Playwright for Python. Run these commands from the repository root.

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

The build produces `output/bookshelf.zip`. To record the demo, install FFmpeg and run `python tools/pk/demo.py`. This generates `output/motion/flight.mp4` and a sample lesson.

</details>

## <a name="license"></a><img src="../.github/readme/icons/license.svg" width="28" align="absmiddle" alt=""> 08　Assets and licenses

[Six screenshots](../docs/images) · [Site icon](../assets/mark.svg) · [Bookshelf illustration](../assets/sky.webp) · [Placeholder covers](../assets/covers.webp) · [Word Flight background](../assets/flight.webp) · [Word list template](../docs/words.csv)

- The original code is available under the [MIT License](../LICENSE). You may modify and redistribute the code, including for commercial use, as long as you retain the copyright notice and full license text. The homepage illustration, placeholder covers and flight background were created with AI assistance. The planes, race tracks and interactive diagrams use SVG.
- The [first-row cover previews for each grade](../docs/images/grades) and textbook covers in the screenshots appear solely to identify the books. Their respective publishers and rights holders retain the copyright. The MIT License does not cover these images. See the [cover index](../src/grade-previews.js) or open 书目信息 (book details) for individual sources.
- [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC) is used under the [SIL Open Font License](../assets/fonts/noto-sans-sc/v41/OFL.txt). See the [font provenance record](../assets/fonts/noto-sans-sc/v41/provenance.json). [PDF.js](../vendor/pdfjs/LICENSE) uses Apache-2.0. Its fonts, character maps and decoders retain [their own licenses](../vendor/pdfjs).
- Catalog sources include [China's national platform for primary and secondary education](https://basic.smartedu.cn/tchMaterial) and [China-Textbook-New](https://github.com/NBrangerF/China-Textbook-New). Thanks to [livebook](https://github.com/derekfuture/livebook) and [ChinaTextbook](https://github.com/TapXWorld/ChinaTextbook) for inspiration. Textbooks, platform resources and third-party components remain the property of their respective rights holders and fall outside this project's MIT License.

We welcome [catalog corrections and new interactive pages](https://github.com/taorobotics/AI_Education/issues). When reporting a page reference, include the grade, subject, edition, volume and source link. Specify whether the number refers to the printed page or the page in the PDF file. Please keep student information and unauthorized textbook files out of submissions.

## <a name="contact"></a><img src="../.github/readme/icons/contact.svg" width="28" align="absmiddle" alt=""> 09　WeChat

Follow the official account for updates. To add me on WeChat, try the main account first and use the backup if needed.

<table>
  <tr>
    <th align="center" width="256">Official</th>
    <th align="center" width="256">Main</th>
    <th align="center" width="256">Backup</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="../docs/qrcodes/wechat-official.png"><img src="../docs/qrcodes/wechat-official.png" width="172" alt="Official"></a></td>
    <td align="center" valign="middle"><a href="../docs/qrcodes/wechat.jpg"><img src="../docs/qrcodes/wechat.jpg" width="214" alt="Main"></a></td>
    <td align="center" valign="middle"><a href="../docs/qrcodes/wechat-backup.jpg"><img src="../docs/qrcodes/wechat-backup.jpg" width="214" alt="Backup"></a></td>
  </tr>
</table>

## <a name="support"></a><img src="../.github/readme/icons/support.svg" width="28" align="absmiddle" alt=""> 10　Leave a tip

These two codes are for optional tips. Thank you for supporting the project.

<table>
  <tr>
    <th align="center" width="384">WeChat Pay</th>
    <th align="center" width="384">Alipay</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="../docs/qrcodes/wechat-pay.png"><img src="../docs/qrcodes/wechat-pay.png" width="286" alt="WeChat Pay"></a></td>
    <td align="center" valign="middle"><a href="../docs/qrcodes/alipay.jpg"><img src="../docs/qrcodes/alipay.jpg" width="262" alt="Alipay"></a></td>
  </tr>
</table>

[Back to contents](#contents)
