#!/usr/bin/env python3
"""Build the topic with the course's shared figure and PDF styles."""
# Running this file directly uses the repository's current Markdown sources.
from pathlib import Path
if __name__ == "__main__" and "__file__" in globals() and Path(__file__).resolve().parent.name == "scripts":
    import sys
    from export_pdf import main
    raise SystemExit(main(["user-simulation", *sys.argv[1:]]))

from pathlib import Path
import os

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
# Figures are already versioned under assets/images; use the staged copies.

template = (ROOT/'build_agent.py').read_text(encoding='utf-8')
changes = {
    'Path("通用Agent产品的发展.md")': 'Path("User Simulation Agent专项调研.md")',
    'Path("build_agent.html")': 'Path("build_user_simulation.html")',
    'Path("通用Agent产品的发展.pdf")': 'Path("User Simulation Agent专项调研.pdf")',
    'General-Purpose Agents': 'User Simulation Agents',
    '<h1>通用 Agent<br>产品的发展</h1>': '<h1>用户模拟 Agent<br>专项调研</h1>',
}
for old,new in changes.items():
    if template.count(old) != 1:
        raise RuntimeError(f'Template changed; inspect replacement: {old}')
    template=template.replace(old,new)

# Only the new document: keep a diagram with its short caption, and paginate
# chapters consistently while retaining the established course styling.
insertion = '''
for chapter in soup.find_all("h1"):
    if chapter.get_text().startswith("六、"):
        chapter["class"]=chapter.get("class", [])+["major-title"]
for table in soup.find_all("table"):
    if len(table.find_all("tr")) <= 11:
        table["class"]=table.get("class", [])+["compact-table"]
    conclusion=table.find_next_sibling()
    if conclusion and conclusion.name == "p" and conclusion.get_text().startswith("回头看，"):
        unit=soup.new_tag("div", attrs={"class":"chapter-recap"})
        introduction=table.find_previous_sibling()
        if introduction and introduction.name == "p" and introduction.get_text().startswith("最后，可以用"):
            introduction.insert_before(unit)
            unit.append(introduction.extract())
        else:
            table.insert_before(unit)
        unit.append(table.extract())
        unit.append(conclusion.extract())
for recap in list(soup.select(".memory-points")):
    following=recap.find_next_sibling()
    if following and "interview-qa" in following.get("class", []):
        unit=soup.new_tag("div", attrs={"class":"chapter-recap"})
        recap.insert_before(unit)
        unit.append(recap.extract())
        unit.append(following.extract())
question_index = 0
for question in list(soup.find_all("p")):
    chapter=question.find_previous("h1")
    if chapter is None or not chapter.get_text().startswith("六、"):
        continue
    if not question.get_text().startswith("题目："):
        continue
    unit=soup.new_tag("div", attrs={"class":"question-unit"})
    question_index += 1
    question.insert_before(unit)
    node=question
    while node is not None:
        following=node.next_sibling
        if node is not question:
            if getattr(node,"name",None) in ("h1","h2"):
                break
            if getattr(node,"name",None) == "p" and node.get_text().startswith("题目："):
                break
        unit.append(node.extract())
        node=following
for img in list(soup.find_all("img")):
    if not img.get("src", "").startswith("images/user-simulation/"):
        continue
    paragraph=img.parent
    caption=paragraph.find_next_sibling("p")
    if img.get("src", "").startswith("images/user-simulation/papers/"):
        guide=caption.find_next_sibling("p") if caption else None
        if not (caption and "paper-caption" in caption.get("class", [])
                and guide and "paper-guide" in guide.get("class", [])):
            raise RuntimeError("Paper figure needs source attribution and reading guide")
        group=soup.new_tag("div", attrs={"class":"paper-figure"})
        paragraph.insert_before(group)
        for node in (paragraph, caption, guide):
            group.append(node.extract())
        continue
    group=soup.new_tag("div", attrs={"class":"topic-figure"})
    paragraph.insert_before(group)
    group.append(paragraph.extract())
    if caption and "figure-note" in caption.get("class", []):
        group.append(caption.extract())
'''
template=template.replace('content_html = str(soup)', insertion+'\ncontent_html = str(soup)')
template=template.replace('CSS = """', 'CSS = """\n.topic-figure, .chapter-recap, .question-unit, table.compact-table { break-inside: avoid; }\n.question-unit > p:first-child strong { color: #b45316; }\n.topic-figure img { border:none; }\n')
exec(compile(template, str(ROOT/'build_agent.py'), 'exec'), {'__name__':'__main__'})
