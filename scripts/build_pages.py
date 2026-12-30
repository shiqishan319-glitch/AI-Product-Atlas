"""Build a portable GitHub Pages reading site from the release sources."""
from copy import copy
from pathlib import Path
import json
import re
import shutil
import hashlib
from urllib.parse import unquote, urlsplit

from PIL import Image, ImageDraw
import markdown
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build/pages"
COURSE = "AI产品大师课.pdf"
IMAGES = set()
PASSAGES = []


def content(source):
    source = re.sub(r'<!-- NAV:START -->.*?<!-- NAV:END -->', '', source, flags=re.S)
    source = source.replace("\\\n> ", "  \n> ")
    html = markdown.markdown(source, extensions=["tables", "fenced_code", "sane_lists"])
    soup = BeautifulSoup(html, "html.parser")
    for image in soup.find_all("img"):
        path = image["src"].removeprefix("../")
        if not (path.startswith("assets/images/") and (ROOT / path).resolve().is_relative_to(ROOT / "assets/images") and (ROOT / path).is_file()):
            raise ValueError(f"Missing or invalid illustration: {path}")
        IMAGES.add(path)
        image["src"] = path
        image["loading"] = "lazy"
        if path.endswith(".svg"):
            view = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', (ROOT / path).read_text(encoding="utf-8"))
            width, height = map(float, view.groups())
        else:
            with Image.open(ROOT / path) as source_image:
                width, height = source_image.size
        image["width"], image["height"] = str(round(width)), str(round(height))
        image.wrap(soup.new_tag("a", href=path, target="_blank", rel="noopener",
                                **{"aria-label": "查看大图：" + image.get("alt", "")}))
    for quote in soup.select("blockquote"):
        kind = {"🟠": "orange", "🔵": "blue", "🟡": "yellow", "🟢": "green"}.get(quote.get_text(strip=True)[:1])
        if kind:
            quote["class"] = kind
    for table in soup.find_all("table"):
        table.wrap(soup.new_tag("div", attrs={"class": "scroll"}))
    for a in soup.find_all("a", href=True):
        if urlsplit(a["href"]).scheme in ("http", "https"):
            a["target"], a["rel"] = "_blank", "noopener noreferrer"
    for p in soup.find_all("p"):
        if p.get_text().startswith(("主要来源", "图注", "来源：")):
            p["class"] = "source"
    return soup


def questions(soup, key):
    """Index explicit exercise blocks and retain an anchor in the original reading."""
    items = []

    def add(tag, title, answer="", problem=""):
        title = title.strip().removeprefix("「").removesuffix("」")
        original = title
        title = re.sub(r"」（原题：[^）]+）$", "", title)
        assert title, (key, tag)
        anchor = tag.get("id") or f"exercise{len(items)}"
        tag["id"] = anchor
        prompt = tag
        if tag.name == "h3":
            prompt = tag.find_next_sibling()
            if problem:
                prompt = prompt.find_next_sibling()
        prompt["data-prompt"] = anchor
        if answer:
            for part in following(prompt, mark=True):
                if not part.select_one('[id^="exercise"]'):
                    part["data-answer"] = anchor
        heading = tag.find_previous(["h1", "h2"])
        items.append(dict(title=title, book=key, anchor=anchor,
                          section=heading.get("id") if heading else None,
                          problem=problem, answer=answer))
        if title != original:
            items[-1]["storageTitle"] = original
        if re.match(r"^(?:给你|用)\s*(?:3|三)\s*分钟", title):
            items[-1]["seconds"] = 180

    def following(tag, mark=False):
        for sibling in tag.find_next_siblings():
            line = sibling.get_text(strip=True)
            if sibling.name in ("h1", "h2", "h3", "hr") or line.startswith(
                ("题目：", "读完记住", "主要来源：", "参考资料", "🟠", "🟡", "🔵", "🟢")
            ):
                break
            if sibling.find("a", href=re.compile("^https?://")) and line.startswith(
                ("技术机制见", "编程 Agent 横评见", "各案例来源", "来源见", sibling.a.text)
            ):
                break
            # Markdown can merge the last answer and a blue summary into one quote.
            if sibling.name == "blockquote" and "🔵" in line:
                if mark:
                    for child in sibling.find_all(recursive=False):
                        if child.get_text(strip=True).startswith("🔵"):
                            return
                        yield child
                    continue
                quote = copy(sibling)
                for paragraph in quote.find_all("p", recursive=False):
                    if paragraph.get_text(strip=True).startswith("🔵"):
                        for tail in paragraph.find_next_siblings():
                            tail.decompose()
                        paragraph.decompose()
                        if quote.get_text(strip=True):
                            yield quote
                        return
            yield sibling

    if key[:2].isdigit():
        for p in soup.select("blockquote > p"):
            label = p.get_text(strip=True)
            if "随堂提问 / 自答检验" in label:
                for li in p.find_next_sibling("ol").find_all("li", recursive=False):
                    add(li, li.get_text(strip=True))
            elif re.match(r"^[🟠🟡]\s*(面试场景|随堂提问|追问练习)\s*▸", label):
                add(p, label.split("▸", 1)[1], "".join(map(str, following(p))))
        if key.startswith("09-"):
            for h in soup.select("h3"):
                if not re.match(r"^9\.\d+\.\d+", h.text):
                    continue
                parts = list(following(h))
                prompt = parts.pop(0)
                title = prompt.get_text(strip=True).partition("：")[2]
                problem = ""
                if not title:
                    title = h.text.split(maxsplit=1)[1]
                    problem = str(parts.pop(0))
                answer = "".join(str(x) for x in parts if not x.select_one('[id^="exercise"]'))
                add(h, title, answer, problem)
    else:
        for p in soup.find_all("p"):
            label = p.get_text(strip=True)
            if label.startswith("题目："):
                add(p, label[3:], "".join(map(str, following(p))))
        for h in soup.select("h2"):
            if h.text.startswith("综合练习："):
                intro = h.find_next_sibling("p")
                add(intro, intro.strong.text, "".join(map(str, following(intro))))
        # Append after the existing topic exercises to preserve their reading anchors.
        for p in soup.select("blockquote > p"):
            label = p.get_text(strip=True)
            if re.match(r"^🟠\s*面试场景\s*▸", label):
                add(p, label.split("▸", 1)[1], "".join(map(str, following(p))))
                items[-1]["topicInterview"] = True
    return items


def book(path, title, pdf, group, bank, intro=""):
    raw = path.read_text(encoding="utf-8")
    soup = content(raw)
    if group == "主课":
        title = soup.h1.get_text().strip()
        soup.h1.decompose()
    else:
        if soup.p and soup.p.strong:
            soup.p.decompose()
    sections = []
    for h in soup.select("h1, h2"):
        h["id"] = f"s{len(sections)}"
        sections.append([h.name, h.get_text().strip()])
    key = path.stem
    bank.extend(questions(soup, key))
    # Stable, public links: never put personal notes or selection text in the URL.
    ids = set()
    for block in soup.select("p, li, h3, h4, tr, pre"):
        text = block.get_text().strip()
        if not text:
            continue
        anchor = block.get("id") or "p-" + hashlib.sha256(text.encode()).hexdigest()[:14]
        while anchor in ids:
            anchor += "-2"
        ids.add(anchor)
        block["id"] = anchor
        PASSAGES.append((key, anchor, text))
    minutes = max(1, round(len(soup.get_text(strip=True)) / 400))
    (OUT / "text" / f"{key}.html").write_text(str(soup), encoding="utf-8")
    assert (ROOT / pdf).is_file()
    return dict(key=key, title=title, pdf=pdf, sections=sections, group=group, intro=intro, minutes=minutes)


def exercises():
    raw = (ROOT / "专题查阅与练习.md").read_text(encoding="utf-8")
    picks = set(re.findall(r'#case(\d+)', raw.split("| 想解决")[0]))
    items = []
    for block in re.split(r'^## ', raw, flags=re.M)[1:]:
        group = block.splitlines()[0]
        for q in re.split(r'^### ', block, flags=re.M)[1:]:
            title, body = q.split("\n", 1)
            num, title = title.split(maxsplit=1)
            problem, solution = body.split("**参考解法**")
            solution = solution.split('<a id=')[0]
            solution = re.sub(r'\]\(topics/([^)]+)\.md\)', r'](#read/\1)', solution)
            book_key = unquote(re.search(r'\]\(#read/([^)]+)\)', solution)[1])
            items.append(dict(title=title, book=book_key, group=group, pick=str(int(num)) in picks,
                              problem=str(content(problem.strip())), answer=str(content(solution.strip()))))
    assert len(items) == 27 and sum(i["pick"] for i in items) == 9
    return items


def complete_self_checks(bank):
    """Match the standalone worked examples by prompt, independently of question order."""
    source = (ROOT / "site" / "主课自测解答.md").read_text(encoding="utf-8")
    answers = {}
    for chapter in re.split(r"^## ", source, flags=re.M)[1:]:
        for block in re.split(r"^### ", chapter, flags=re.M)[1:]:
            title, body = block.strip().split("\n", 1)
            assert title not in answers and body.strip(), title
            answers[title] = str(content(body.strip()))
    for item in bank:
        if not item["answer"]:
            item["answer"] = answers.pop(item["title"])
            item["example"] = True
    assert not answers, f"Unmatched self-checks: {list(answers)}"


def tag_questions(bank):
    # Editorial labels follow prompts, never the order of a build.
    rows = (ROOT / "site/exercises.tsv").read_text(encoding="utf-8").splitlines()[1:]
    labels = {}
    for row in rows:
        level, kind, title = row.split("\t")
        assert title not in labels, title
        assert level in ("了解", "掌握", "熟练"), title
        assert kind in ("概念辨析", "产品设计", "问题诊断", "数据评估", "行业判断", "经历表达"), title
        labels[title] = (level, kind)
    for item in bank:
        item["level"], item["kind"] = labels.pop(item["title"])
    assert not labels, f"Unmatched labels: {list(labels)}"


def offline(books):
    # The compass mark is drawn at high resolution for launcher icons.
    for size in (192, 512):
        icon = Image.new("RGB", (1024, 1024), "#faf8f0")
        pen = ImageDraw.Draw(icon)
        ink = "#a44329"
        pen.ellipse((113, 113, 911, 911), outline=ink, width=33)
        pen.line([(184,780),(512,173),(840,780),(184,780)], fill=ink, width=36, joint="curve")
        pen.line([(512,60),(512,964)], fill=ink, width=19)
        pen.line([(242,582),(780,556)], fill=ink, width=23)
        icon.resize((size,size), Image.Resampling.LANCZOS).save(OUT / f"atlas-{size}.png")
    core = sorted(p for p in OUT.iterdir() if p.suffix in {".js",".css",".html",".svg",".json",".webmanifest",".png",".csv"} and p.name != "sw.js")
    core += [OUT / "text" / (b["key"] + ".html") for b in books]
    script = (ROOT / "site/sw.js").read_text(encoding="utf-8")
    digest = hashlib.sha256(script.encode())
    for path in core:
        digest.update(path.name.encode())
        digest.update(path.read_bytes())
    config = {"version": digest.hexdigest()[:16], "files": [p.relative_to(OUT).as_posix() for p in core]}
    (OUT / "sw.js").write_text("const build=" + json.dumps(config) + ";\n" + script, encoding="utf-8")


def build():
    PASSAGES.clear()
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "text").mkdir(exist_ok=True)
    for name in ("index.html", "style.css", "art.js", "graph.css", "symbols.svg", "studies.svg", "paper.svg", "sketch.svg", "manuscript.css", "lucide.LICENSE.txt", "d3.min.js", "d3.LICENSE.txt", "graph.js", "app.js", "mark.svg", "study.js", "study.css"):
        shutil.copy2(ROOT / "site" / name, OUT)
    bank = exercises()
    for name in ("atlas.js","practice.js","reader.js","tools.css","learning.js","learning.css","desk.js","desk.css","manifest.webmanifest"):
        shutil.copy2(ROOT / "site" / name, OUT)
    chapters = [book(p, "", COURSE, "主课", bank) for p in sorted(ROOT.glob("course/0*.md"))]
    topics = []
    index = (ROOT / "topics/README.md").read_text(encoding="utf-8")
    groups = {}
    for row in (ROOT / "README.md").read_text(encoding="utf-8").splitlines():
        if row.startswith("| **") and "(topics/" in row:
            for key in re.findall(r'\(topics/([^)]+)\.md\)', row):
                groups[unquote(key)] = row.split('**')[1]
    for title, filename, intro in re.findall(r'^\| \[(.*?)\]\((.*?)\.md\) \| (.*?) \|', index, re.M):
        key = unquote(filename)
        topics.append(book(ROOT / "topics" / (key+".md"), title, key+".pdf", groups[key], bank, intro))
    assert len(chapters) == 10 and len(topics) == 23
    # Keep published #practice/<index> links intact across all books.
    bank.sort(key=lambda item: item.get("topicInterview", False))
    complete_self_checks(bank)
    tag_questions(bank)
    for i, item in enumerate(bank):
        PASSAGES.append((i, "", BeautifulSoup(item["problem"] + item["answer"], "html.parser").get_text(" ", strip=True)))
    (OUT / "search.json").write_text(json.dumps(PASSAGES, ensure_ascii=False), encoding="utf-8")
    (OUT / "pictures.json").write_text(json.dumps(sorted(IMAGES), ensure_ascii=False), encoding="utf-8")
    data = dict(chapters=chapters, topics=topics, cases=bank)
    (OUT / "library.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    for path in IMAGES:
        (OUT / path).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / path, OUT / path)
    (OUT / ".nojekyll").touch()
    for f in ["LICENSE-MIT", "LICENSE-CC-BY-NC-SA-4.0.txt", COURSE, "错误分析练习·40段会议.csv", *(t["pdf"] for t in topics)]:
        shutil.copy2(ROOT / f, OUT)
    offline(chapters + topics)
    print("Built", OUT)


if __name__ == "__main__":
    build()
