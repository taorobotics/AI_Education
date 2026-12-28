---
name: textbook-shelf
description: "查询中国一至九年级教材书目、版本、书架原创互动课、知识点、自测题和英语 PK 示范词库，提供教材来源、课程直达链接及已核对的 PDF 文件页。适用于查找义务教育课本或课程内容。"
---

# 九年义务教育·书架

用本 Skill 自带的离线索引查询。以本文件所在目录为基准定位 `scripts/query.py`，可在任意目录通过脚本的绝对路径调用。需要 Python 3.10+ 标准库。不要把整份索引读进对话。

## 按提问选择查询方式

把自然语言中的年级、学科、册次和版本拆成参数，其余只保留有区分度的关键词。多个关键词按交集查询。命令示例在 Skill 目录下运行，系统使用 `python3` 时替换解释器名即可。

```sh
python -X utf8 scripts/query.py books --grade 一年级 --subject 语文 --term 上 --publisher 统编版 --revised
python -X utf8 scripts/query.py lessons 光的折射 --grade 初二 --subject 物理 --term 上 --publisher 人教版
python -X utf8 scripts/query.py lessons 回声 --id g87a8088c1 --quiz
python -X utf8 scripts/query.py words --grade 5
```

- `books` 查教材，关键词可用于书名、版本和主编。版本用 `--publisher` 传简称，学制用 `--system 六三制` 或 `--system 五四制`。只有明确要修订版时才加 `--revised`。2022 指课标年份，`platformYear` 是平台标签，均不能当作出版年份。
- `lessons` 查原创课的标题、讲解、操作和自测题。需要题目或解析时加 `--quiz`。学生想先练习时保留答案。不同版本可共用一课，`exampleBook` 只代表其中一册。比较版本时先查 `books`，再按 `--id` 逐册定位。
- `words` 查英语 PK 原创示范词库，可加英文或中文关键词。不能据此声称某个单元包含这些词。用户在浏览器自建的词库需由用户导出后另行提供。
- 每次默认返回 5 条。若有 `nextOffset`，可用 `--offset` 续查，`--limit` 最大为 50。没有结果时可改用核心词，或查对应教材入口。不要偷偷更换用户指定的学科、年级、版本或册次。

## 如何回答

先回答问题，用返回的实际链接标注教材版本和出处。查课时优先给出简短讲解和 `interactive`，按需附 `selfTest` 或 `classroom`。教材 `urlKind` 的 official、reference、catalog 分别代表国家平台、第三方书目、源目录。预览和在线阅读依赖外部书源，可能需要登录。

书架的互动内容由项目独立编写，不能当成教材原文或出版社目录。只有 `verifiedPDF` 可以作为该书目 ID 对应文件的页码证据，注明“PDF 文件第 N 页（含封面）”。印刷页、预览序号、互动页和其他版本的页码须独立核实。[页码核对记录](https://github.com/taorobotics/AI_Education/blob/main/tools/catalog/spots.md)列出了文件摘要。需要核对具体课文、单元或印刷页时，明确索引覆盖范围，优先利用用户提供的对应教材或给出可核对的来源。
