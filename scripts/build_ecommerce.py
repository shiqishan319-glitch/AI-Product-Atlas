#!/usr/bin/env python3
"""Build the e-commerce topic using the course's shared visual style."""
# Running this file directly uses the repository's current Markdown sources.
from pathlib import Path
if __name__ == "__main__" and "__file__" in globals() and Path(__file__).resolve().parent.name == "scripts":
    import sys
    from export_pdf import main
    raise SystemExit(main(["ecommerce", *sys.argv[1:]]))

from pathlib import Path
import os

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
# Figures are already versioned under assets/images; use the staged copies.
template = (ROOT / 'build_agent.py').read_text(encoding='utf-8')
changes = {
    'Path("通用Agent产品的发展.md")': 'Path("AI Agent电商专项调研.md")',
    'Path("build_agent.html")': 'Path("build_ecommerce.html")',
    'Path("通用Agent产品的发展.pdf")': 'Path("AI Agent电商专项调研.pdf")',
    'General-Purpose Agents': 'AI Agents in Commerce',
    '<h1>通用 Agent<br>产品的发展</h1>': '<h1>AI Agent 电商<br>专项调研</h1>',
}
for old, new in changes.items():
    if template.count(old) != 1:
        raise RuntimeError(f'Template changed: {old}')
    template = template.replace(old, new)

insertion = '''
for heading in soup.find_all("h2"):
    if not heading.get_text().startswith("4.3 "):
        continue
    section=soup.new_tag("div", attrs={"class":"closing-section"})
    heading.insert_before(section)
    node=heading
    while node is not None:
        following=node.next_sibling
        if node is not heading and getattr(node,"name",None) in ("h1","h2"):
            break
        section.append(node.extract())
        node=following
for chapter in soup.find_all("h1"):
    if chapter.get_text().startswith(("一、", "六、")):
        chapter["class"]=chapter.get("class", [])+["major-title"]
for table in soup.find_all("table"):
    table["class"]=table.get("class", [])+["compact-table"]
    lead=table.find_previous_sibling("p")
    if lead and len(lead.get_text()) < 80:
        lead["class"]=lead.get("class", [])+["keep-with-table"]
for question in list(soup.find_all("p")):
    if not question.get_text().startswith("题目："):
        continue
    unit=soup.new_tag("div", attrs={"class":"question-unit"})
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
    if not img.get("src", "").startswith("images/ecommerce/"):
        continue
    paragraph=img.parent
    caption=paragraph.find_next_sibling("p")
    group=soup.new_tag("div", attrs={"class":"topic-figure"})
    paragraph.insert_before(group)
    group.append(paragraph.extract())
    if caption and any(c in caption.get("class",[]) for c in ("figure-note","paper-caption")):
        guide=caption.find_next_sibling("p")
        group.append(caption.extract())
        if guide and "paper-guide" in guide.get("class",[]):
            group.append(guide.extract())
'''
template=template.replace('content_html = str(soup)', insertion+'\ncontent_html = str(soup)')
template=template.replace('CSS = """', 'CSS = """\n.topic-figure, .question-unit, table.compact-table { break-inside:avoid; }\n.keep-with-table {break-after:avoid;}\n.question-unit {margin: 0 0 7mm;}\n.question-unit > p:first-child strong {color:#b45316;}\n.topic-figure img {border:none;}\n.topic-figure .paper-caption {font-size:8pt;line-height:1.5;color:#666;text-align:left;margin-bottom:2mm;}\n.topic-figure .paper-guide {font-size:10pt;line-height:1.65;padding:2.5mm 3mm;background:#f5f6fa;text-align:left;border-radius:1mm;}\n')
template=template.replace('CSS = """', 'CSS = """\n.closing-section > p {margin-bottom:1mm;line-height:1.6;}\n.closing-section .memory-points {margin-top:2mm;padding-top:1.5mm;}\n')
exec(compile(template, str(ROOT / 'build_agent.py'), 'exec'), {'__name__': '__main__'})
