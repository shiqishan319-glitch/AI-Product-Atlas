#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Convert AI产品大师课.md into a styled PDF:
- title page
- generated TOC with page numbers (weasyprint target-counter)
- colored boxes for 面试场景/随堂提问/关键认知/总结/骨架/note blockquotes
- styled tables, headers, images
"""
# Running this file directly uses the repository's current Markdown sources.
from pathlib import Path
if __name__ == "__main__" and "__file__" in globals() and Path(__file__).resolve().parent.name == "scripts":
    import sys
    from export_pdf import main
    raise SystemExit(main(["course", *sys.argv[1:]]))

import re
import html as htmllib
from pathlib import Path
import markdown
from bs4 import BeautifulSoup, NavigableString
from weasyprint import HTML
from weasyprint.text.fonts import FontConfiguration

SRC = Path("AI产品大师课.md")
OUT_HTML = Path("build.html")
OUT_PDF = Path("AI产品大师课.pdf")

EMOJI_CLASS = {
    "🟠": ("box-orange", "面试场景"),
    "🟡": ("box-yellow", "随堂提问"),
    "🔵": ("box-blue", "关键认知"),
    "🟢": ("box-green", "总结"),
    "📐": ("box-teal", "答题骨架"),
    "📎": ("box-gray", "参考"),
    "📖": ("box-teal", "术语补充"),
}

if not Path("fonts/DejaVuSansMono.ttf").is_file():
    raise FileNotFoundError("缺少 fonts/DejaVuSansMono.ttf；请保留完整 fonts 目录。")

if not Path("fonts/DejaVuSans.ttf").is_file():
    raise FileNotFoundError("缺少 fonts/DejaVuSans.ttf；请保留完整 fonts 目录。")

for family in ("Sans", "Serif"):
    for style in ("Regular", "Bold"):
        font_path = Path("fonts") / f"Course{family}SC-{style}.ttf"
        if not font_path.is_file():
            raise FileNotFoundError(f"缺少随文档提供的字体：{font_path}；请保留 fonts 目录。")

text = SRC.read_text(encoding="utf-8")

# --- Split off cover lines (very first two lines: title + date) ---
lines = text.split("\n")
cover_title = lines[0].strip().strip("*").strip()
cover_date = ""
for l in lines[1:6]:
    if l.strip():
        cover_date = l.strip()
        break
# remove first two lines + following blank line(s) up to first heading
rest_idx = 0
for i, l in enumerate(lines):
    if l.startswith("# 写在前面"):
        rest_idx = i
        break
body_md = "\n".join(lines[rest_idx:])

# --- Strip pandoc-style {width="..."} / {height="..."} attribute blocks after images/headers ---
body_md = re.sub(r'\)\{[^}]*\}', ')', body_md)

# --- Prevent python-markdown from merging two adjacent blockquotes (separated by one
#     blank line) into a single <blockquote>. Insert an HTML-comment separator whenever
#     a blank line sits between two '>'-prefixed lines. ---
_lines = body_md.split("\n")
_out = []
for i, l in enumerate(_lines):
    _out.append(l)
    if l.strip() == "":
        prev_q = _out[-2].startswith(">") if len(_out) >= 2 else False
        j = i + 1
        while j < len(_lines) and _lines[j].strip() == "":
            j += 1
        next_q = j < len(_lines) and _lines[j].startswith(">")
        if prev_q and next_q:
            _out.append("<!--boxsep-->")
            _out.append("")
body_md = "\n".join(_out)

# --- Convert to HTML ---
md = markdown.Markdown(extensions=["extra", "toc", "sane_lists"], extension_configs={
    "toc": {"permalink": False, "baselevel": 1}
})
body_html = md.convert(body_md)

soup = BeautifulSoup(body_html, "html.parser")

# Keep each recovery rule together when this table crosses a page boundary.
for table in soup.find_all("table"):
    if [cell.get_text(strip=True) for cell in table.select("thead th")] == ["故障", "典型信号", "常见恢复方式"]:
        table["class"] = table.get("class", []) + ["recovery-table"]

# Keep the two compact comparison tables readable as complete units.
for table in list(soup.find_all("table")):
    first = table.find("th")
    if first and first.get_text(strip=True) in {"架构", "记忆组织方式"}:
        table["class"] = table.get("class", []) + ["compact-comparison"]

# Keep model-price comparison rows intact after section pagination changes.
for table in soup.find_all("table"):
    headers = [cell.get_text(strip=True) for cell in table.select("thead th")]
    if headers and headers[0] == "模型" and any("API 定价" in h for h in headers):
        table["class"] = table.get("class", []) + ["recovery-table"]

# Keep product comparison rows intact across page breaks.
for table in soup.find_all("table"):
    headers = [cell.get_text(strip=True) for cell in table.select("thead th")]
    if headers and headers[0] == "产品":
        table["class"] = table.get("class", []) + ["recovery-table"]

# Keep the training-stage comparison on one page.
for table in soup.find_all("table"):
    if [cell.get_text(strip=True) for cell in table.select("thead th")] == ["阶段", "主要目标", "常见做法"]:
        table["class"] = table.get("class", []) + ["compact-comparison"]

# Keep the concise chapter-four comparison tables together.
for table in list(soup.find_all("table")):
    chapter = table.find_previous("h1")
    if not chapter or not chapter.get_text().startswith("第四章"):
        continue
    table["class"] = table.get("class", []) + ["compact-comparison"]

# Keep the concise chapter's short comparison tables together with their lead-ins.
for table in list(soup.find_all("table")):
    chapter = table.find_previous("h1")
    if not chapter or not chapter.get_text().startswith("第五章"):
        continue
    nodes = [table]
    prev = table.find_previous_sibling()
    if prev and prev.name == "p" and len(prev.get_text()) < 55:
        nodes.insert(0, prev)
        prev = prev.find_previous_sibling()
    if prev and prev.name == "h3":
        nodes.insert(0, prev)
    wrapper = soup.new_tag("div", attrs={"class": "ch5-table-group"})
    nodes[0].insert_before(wrapper)
    for node in nodes:
        wrapper.append(node.extract())

# --- Post-process blockquotes into colored boxes ---
for bq in soup.find_all("blockquote"):
    first_p = bq.find("p")
    if not first_p:
        continue
    first_text = first_p.get_text()
    matched = None
    for emoji, (cls, label) in EMOJI_CLASS.items():
        if first_text.strip().startswith(emoji):
            matched = (emoji, cls, label)
            break
    if not matched:
        continue
    emoji, cls, label = matched
    # remove the emoji from the text (first text node in first_p)
    for node in first_p.descendants:
        if isinstance(node, NavigableString) and emoji in node:
            new_text = node.replace(emoji, "", 1).lstrip()
            node.replace_with(new_text)
            break
    bq["class"] = bq.get("class", []) + ["box", cls]
    badge = soup.new_tag("div")
    badge["class"] = "box-badge"
    badge.string = label
    bq.insert(0, badge)

# --- Style tables: wrap in div for horizontal scroll safety (not needed for PDF, skip) ---

# --- Add ids to headings for TOC (markdown toc ext already adds ids) ---

# --- Build TOC from h1/h2 ---
toc_entries = []
for h in soup.find_all(["h1", "h2"]):
    if not h.get("id"):
        continue
    level = int(h.name[1])
    toc_entries.append((level, h.get("id"), h.get_text()))

toc_html_parts = []
for level, _id, txt in toc_entries:
    cls = "toc-h1" if level == 1 else "toc-h2"
    toc_html_parts.append(
        f'<li class="{cls}"><a href="#{_id}">{htmllib.escape(txt)}</a>'
        f'<span class="toc-dots"></span></li>'
    )
toc_html = '<ul class="toc-list">' + "\n".join(toc_html_parts) + "</ul>"

# add page-break class to h1 (chapters)
for h in soup.find_all("h1"):
    h["class"] = h.get("class", []) + ["chapter-title"]

content_html = str(soup)

CSS = """
@font-face {
    font-family: "Course Code";
    src: url("fonts/DejaVuSansMono.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
}
pre, code { font-family: "Course Code", "Course Sans SC", "Course Symbols", monospace; }

@font-face {
    font-family: "Course Symbols";
    src: url("fonts/DejaVuSans.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
}

@font-face {
    font-family: "Course Sans SC";
    src: url("fonts/CourseSansSC-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
}
@font-face {
    font-family: "Course Sans SC";
    src: url("fonts/CourseSansSC-Bold.ttf") format("truetype");
    font-weight: 700;
    font-style: normal;
}
@font-face {
    font-family: "Course Serif SC";
    src: url("fonts/CourseSerifSC-Regular.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
}
@font-face {
    font-family: "Course Serif SC";
    src: url("fonts/CourseSerifSC-Bold.ttf") format("truetype");
    font-weight: 700;
    font-style: normal;
}

.ch5-table-group { break-inside: avoid; }
.compact-comparison { break-inside: avoid; }
@page {
    size: A4;
    margin: 20mm 18mm 22mm 18mm;
    @bottom-center {
        content: counter(page);
        font-size: 9pt;
        color: #999;
        font-family: "Course Sans SC";
    }
}
@page cover {
    margin: 0;
    @bottom-center { content: ""; }
}
@page toc {
    @bottom-center { content: ""; }
}

* { box-sizing: border-box; }

body {
    margin: 0;
    font-family: "Course Sans SC", "Course Serif SC", "Course Symbols", sans-serif;
    font-size: 10.5pt;
    line-height: 1.75;
    color: #2b2b2b;
}

/* ---------- Cover page ---------- */
.cover {
    page: cover;
    height: 297mm;
    width: 210mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    padding: 0 24mm;
    background: linear-gradient(160deg, #1b1f3b 0%, #2c2f6b 45%, #4a3f8f 100%);
    color: white;
    break-after: page;
}
.cover .kicker {
    font-size: 12pt;
    letter-spacing: 4px;
    opacity: 0.75;
    margin-bottom: 14mm;
    text-transform: uppercase;
}
.cover h1 {
    font-size: 40pt;
    font-weight: 700;
    margin: 0 0 8mm 0;
    line-height: 1.3;
}
.cover .sub {
    font-size: 13pt;
    opacity: 0.85;
    margin-bottom: 4mm;
}
.cover .date {
    font-size: 11pt;
    opacity: 0.6;
    margin-top: 16mm;
}
.cover .bar {
    width: 46mm;
    height: 2.4mm;
    background: linear-gradient(90deg,#ff9d5c,#ffd75c);
    margin: 10mm 0 10mm 0;
    border-radius: 2mm;
}

/* ---------- TOC page ---------- */
.toc-page-wrap {
    page: toc;
    break-after: page;
}
.toc-page-wrap h1 {
    font-size: 20pt;
    border: none;
    margin-bottom: 10mm;
}
.toc-list { list-style: none; margin: 0; padding: 0; }
.toc-list li {
    display: block;
    margin: 0;
    padding: 2.2mm 0;
}
.toc-list .toc-h1 { font-weight: 700; font-size: 12pt; margin-top: 4mm; color: #1b1f3b; }
.toc-list .toc-h2 { font-size: 10pt; color: #444; padding-left: 6mm; }
.toc-list a { display: block; color: inherit; text-decoration: none; }
.toc-dots {
    flex: 1;
    border-bottom: 1px dotted #bbb;
    margin: 0 2mm 1.4mm 2mm;
}
.toc-list li a::after {
    content: leader(".") target-counter(attr(href), page);
    color: #888;
    font-weight: normal;
}

/* ---------- Headings ---------- */
h1.chapter-title {
    font-size: 21pt;
    font-weight: 700;
    color: #1b1f3b;
    border-bottom: 2.6pt solid #ff9d5c;
    padding-bottom: 4mm;
    margin: 0 0 8mm 0;
    break-before: page;
}
body > h1.chapter-title:first-of-type { break-before: avoid; }

h2 {
    font-size: 14.5pt;
    font-weight: 700;
    color: #2c2f6b;
    margin: 9mm 0 4mm 0;
    padding-left: 3mm;
    border-left: 4pt solid #4a3f8f;
    break-after: avoid;
}
h3 {
    font-size: 12pt;
    font-weight: 700;
    color: #3a3a3a;
    margin: 7mm 0 3mm 0;
    break-after: avoid;
}
h4 {
    font-size: 11pt;
    font-weight: 700;
    color: #555;
    margin: 6mm 0 2.5mm 0;
}

p { margin: 0 0 3mm 0; text-align: justify; orphans: 3; widows: 3; }

strong { color: #1b1f3b; }

a { color: #4a3f8f; }

hr { border: none; border-top: 1px solid #ddd; margin: 6mm 0; }

/* ---------- Lists ---------- */
ul, ol { margin: 0 0 3mm 0; padding-left: 6mm; }
li { margin: 1mm 0; }

/* ---------- Images ---------- */
img {
    max-width: 100%;
    display: block;
    margin: 4mm auto;
    border-radius: 2mm;
    border: 1px solid #eee;
}

/* ---------- Tables ---------- */
table {
    width: 100%;
    border-collapse: collapse;
    margin: 4mm 0;
    font-size: 9pt;
    break-inside: auto;
}
th, td {
    border: 0.6pt solid #ddd;
    padding: 2.4mm 3mm;
    text-align: left;
    vertical-align: top;
}
thead th {
    background: #2c2f6b;
    color: white;
    font-weight: 700;
}
thead th strong { color: inherit; }
.recovery-table tr { break-inside: avoid; }
tbody tr:nth-child(even) { background: #f5f5fa; }

/* ---------- Plain (uncolored) blockquotes: answer-skeleton style ---------- */
blockquote:not(.box) {
    margin: 3mm 0 3mm 0;
    padding: 1mm 0 1mm 5mm;
    border-left: 2.6pt solid #d8d8e2;
    color: #4a4a55;
}
blockquote:not(.box) p { margin: 0 0 2mm 0; }

/* ---------- Colored callout boxes (blockquotes) ---------- */
blockquote.box {
    position: relative;
    margin: 5mm 0;
    padding: 9mm 5mm 4mm 6mm;
    border-radius: 2.5mm;
    break-inside: avoid;
    font-size: 9.8pt;
}
blockquote.box p { margin: 0 0 2.2mm 0; text-align: left; }
blockquote.box p:last-child { margin-bottom: 0; }
.box-badge {
    position: absolute;
    left: 6mm;
    top: -3mm;
    font-size: 8pt;
    font-weight: 700;
    color: white;
    padding: 1mm 3.4mm;
    border-radius: 999px;
    letter-spacing: 0.5px;
}

.box-orange { background: #fff2e6; border-left: 3.4pt solid #ff8a3d; }
.box-orange p:first-child strong { color: #c65b00; }
.box-orange .box-badge { background: #ff8a3d; }

.box-yellow { background: #fffbe6; border-left: 3.4pt solid #f0c419; }
.box-yellow p:first-child strong { color: #8a6d00; }
.box-yellow .box-badge { background: #dda600; }

.box-blue { background: #e8f0ff; border-left: 3.4pt solid #4a7dff; }
.box-blue p:first-child strong { color: #1b3fa0; }
.box-blue .box-badge { background: #4a7dff; }

.box-green { background: #e9f9ee; border-left: 3.4pt solid #34b569; }
.box-green p:first-child strong { color: #1c7a40; }
.box-green .box-badge { background: #34b569; }

.box-teal { background: #e6f7f6; border-left: 3.4pt solid #2bb3ac; }
.box-teal p:first-child strong { color: #12716c; }
.box-teal .box-badge { background: #2bb3ac; }

.box-gray { background: #f2f2f5; border-left: 3.4pt solid #9494a6; }
.box-gray p:first-child strong { color: #55556b; }
.box-gray .box-badge { background: #9494a6; }

code {
    background: #f0f0f5;
    padding: 0.3mm 1.2mm;
    border-radius: 1mm;
    font-size: 9pt;
}
"""

full_html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>{htmllib.escape(cover_title)}</title>
<style>{CSS}</style>
</head>
<body>

<div class="cover">
  <div class="kicker">AI Product Master Class</div>
  <h1>{htmllib.escape(cover_title)}</h1>
  <div class="bar"></div>
  <div class="sub">从体感到方法论 —— AI 产品知识与实践手册</div>
  <div class="date">{htmllib.escape(cover_date)}</div>
</div>

<div class="toc-page-wrap">
  <h1>目录</h1>
  {toc_html}
</div>

{content_html}

</body>
</html>
"""

OUT_HTML.write_text(full_html, encoding="utf-8")
print("HTML written:", OUT_HTML, len(full_html), "chars")

HTML(filename=str(OUT_HTML), base_url=".").write_pdf(str(OUT_PDF), font_config=FontConfiguration())
print("PDF written:", OUT_PDF)
