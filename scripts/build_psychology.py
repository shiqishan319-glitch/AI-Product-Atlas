from pathlib import Path
import sys

if __name__ == "__main__" and Path(__file__).resolve().parent.name == "scripts":
    from export_pdf import main
    targets = ["psychology"]
    requested = [key for key in targets if key in sys.argv[1:]] or targets
    flags = [value for value in sys.argv[1:] if value not in targets]
    for key in requested:
        main([key, *flags])
    raise SystemExit(0)

import os
root=Path(__file__).resolve().parent
os.chdir(root)
s=Path("build_agent.py").read_text(encoding="utf-8")
s=s.replace('通用Agent产品的发展','AI产品背后的心理学').replace('build_agent.html','build_psychology.html')
s=s.replace('General-Purpose Agents','Psychology of AI Products').replace('通用 Agent<br>产品的发展','AI 产品背后的心理学')
s=s.replace('《AI 产品大师课》专题阅读材料','人为什么会相信、依赖、喜欢或拒绝 AI？<br>《AI 产品大师课》专题阅读材料')
s=s.replace('soup.find_all("h1"):', 'soup.find_all(["h1", "h2"]):',1)
s=s.replace("content_html = str(soup)", """
for h in soup.find_all("h1"):
    if h.get_text().startswith("六、"): h["class"].append("major-title")
for h in soup.find_all("h2"):
    if h.get_text().startswith("2.2 "): h["style"]="break-before:page"
for img in soup.find_all("img"):
    p=img.parent
    nxt=p.find_next_sibling()
    grp=soup.new_tag("div",attrs={"class":"pic"})
    p.insert_before(grp)
    grp.append(p.extract())
    if nxt.get_text().startswith("图注："):
        grp.append(nxt.extract())
for num,q in enumerate([x for x in soup.find_all("p") if x.get_text().startswith("题目：")]):
    grp=soup.new_tag("div",attrs={"class":"qa"})
    if num==3: grp["style"]="break-before:page"
    q.insert_before(grp)
    for item in [q]+list(q.find_next_siblings()):
        if item!=q and (item.name in ("h1","h2") or item.get_text().startswith("题目：")): break
        grp.append(item.extract())
content_html = str(soup)
""")
s=s.replace('full_html = f', '''CSS += """
p.source-note,.qa p.source-note{font:8.6pt/1.55 "Course Sans SC";color:#65667b; padding-left:2.2mm;border-left:1.4pt solid #c4c5db; text-align:left;break-inside:avoid}
.qa p{margin-bottom:2mm}
body p{text-align:left}
h1.chapter-title:has(+p){break-after:avoid}

.toc-list li.toc-h2{font-size:9pt;line-height:1.25}
.toc-list li.toc-h1{margin-top:1.5mm}

.pic,.qa,table,blockquote{break-inside:avoid}
.pic img{border:none;margin:3mm auto 2mm;width:100%}
.pic em{font-style:normal}
.pic p{margin-bottom:1mm}
.pic{margin-bottom:4mm}
.qa{margin:0 0 4mm}
.qa p:first-child strong{color:#b45316}
.toc-list li{padding:1.2mm 0}
.toc-list li.toc-h2{margin:0}
.toc-page-wrap h1{margin-bottom:3mm}
.cover h1{font-size:32pt}
.cover{height:297mm}

.qa{font-size:11.2pt;line-height:1.78}
p:has(+blockquote),p:has(+table){break-after:avoid}
.cover .sub{line-height:2}
h1.chapter-title{margin:5mm 0 3mm}
h2{margin:5mm 0 3mm}
body{line-height:1.61}
"""
full_html = f''')
exec(compile(s, "build_agent.py", "exec"), {"__name__": "__main__"})
