from pathlib import Path
import sys

if __name__ == "__main__" and Path(__file__).resolve().parent.name == "scripts":
    from export_pdf import main
    targets = ["browse","posttrain"]
    requested = [key for key in targets if key in sys.argv[1:]] or targets
    flags = [value for value in sys.argv[1:] if value not in targets]
    for key in requested:
        main([key, *flags])
    raise SystemExit(0)

import os
root=Path(__file__).resolve().parent
os.chdir(root)
topics=[["browse","AI浏览器与Computer Use","AI 浏览器与 Computer Use","AI Browsers & Computer Use","从读懂网页，到替人办完一件事"],["posttrain","AI产品的数据工程与模型后训练","AI 产品的数据工程与模型后训练","Data Engineering & Post-Training","从一条用户改稿记录，到一批可用的训练数据"]]
def build(k,f,t,en,sub):
    s=Path('build_agent.py').read_text(encoding='utf-8')
    s=s.replace('通用Agent产品的发展',f).replace('build_agent.html','build_'+k+'.html')
    s=s.replace('General-Purpose Agents',en).replace('通用 Agent<br>产品的发展',t)
    s=s.replace('《AI 产品大师课》专题阅读材料',sub+'<br>《AI 产品大师课》专题阅读材料')
    s=s.replace('soup.find_all("h1"):', 'soup.find_all(["h1", "h2"]):',1)
    s=s.replace("content_html = str(soup)", """
for h in soup.find_all("h1"):
    if h.get_text().startswith("五、"): h["class"].append("major-title")
    if h.get_text().startswith("三、从浏览器"): h["style"]="break-before:page"
for h in soup.find_all("h2"):
    if h.get_text().startswith("3.4 "): h["style"]="break-before:page"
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
    if num in (3,5): grp["style"]="break-before:page"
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
.cover h1{font-size:24pt}
.cover{height:297mm}

h2:not(:first-child){break-after:avoid}





.qa{font-size:10.8pt;line-height:1.66}
p:has(+blockquote),p:has(+table){break-after:avoid}
.cover .sub{line-height:2}
h1.chapter-title{margin:7mm 0 4mm}
h2{margin:5mm 0 3mm}
body{line-height:1.68;text-align:left}
p{text-align:left}
h2{break-after:avoid}
.qa p{margin-bottom:2mm}
"""
full_html = f''')
    exec(compile(s, "build_agent.py", "exec"), {"__name__": "__main__"})


for args in topics:
    if len(sys.argv)==1 or args[0] in sys.argv[1:]: build(*args)
