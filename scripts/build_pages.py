"""Build a portable GitHub Pages reading site from the release sources."""
from pathlib import Path
import json
import re
import shutil
from urllib.parse import unquote, urlsplit

from PIL import Image
import markdown
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build/pages"
COURSE = "AI产品大师课.pdf"
IMAGES = set()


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
        assert title, (key, tag)
        anchor = tag.get("id") or f"exercise{len(items)}"
        tag["id"] = anchor
        heading = tag.find_previous(["h1", "h2"])
        items.append(dict(title=title, book=key, anchor=anchor,
                          section=heading.get("id") if heading else None,
                          problem=problem, answer=answer))

    def following(tag):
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
    (OUT / "text" / f"{key}.html").write_text(str(soup), encoding="utf-8")
    assert (ROOT / pdf).is_file()
    return dict(key=key, title=title, pdf=pdf, sections=sections, group=group, intro=intro)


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


def build():
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "text").mkdir(exist_ok=True)
    for name in ("index.html", "style.css", "art.js", "graph.css", "symbols.svg", "studies.svg", "paper.svg", "sketch.svg", "manuscript.css", "lucide.LICENSE.txt", "d3.min.js", "d3.LICENSE.txt", "graph.js", "app.js", "mark.svg"):
        shutil.copy2(ROOT / "site" / name, OUT)
    bank = exercises()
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
    data = dict(chapters=chapters, topics=topics, cases=bank)
    (OUT / "library.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    for path in IMAGES:
        (OUT / path).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / path, OUT / path)
    (OUT / ".nojekyll").touch()
    for f in ["LICENSE-MIT", "LICENSE-CC-BY-NC-SA-4.0.txt", COURSE, "错误分析练习·40段会议.csv", *(t["pdf"] for t in topics)]:
        shutil.copy2(ROOT / f, OUT)
    print("Built", OUT)


if __name__ == "__main__":
    build()
