#!/usr/bin/env python3
"""Render the coding guide with the shared topic template and code blocks."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
if __name__ == "__main__" and ROOT.name == "scripts":
    import sys
    from export_pdf import main
    raise SystemExit(main(["coding", *sys.argv[1:]]))

template = (ROOT / "build_agent.py").read_text(encoding="utf-8")
changes = {
    'Path("通用Agent产品的发展.md")': 'Path("AI Coding笔试心法.md")',
    'Path("build_agent.html")': 'Path("build_aicoding.html")',
    'Path("通用Agent产品的发展.pdf")': 'Path("AI Coding笔试心法.pdf")',
    'General-Purpose Agents': 'AI Coding Written Test Playbook',
    '<h1>通用 Agent<br>产品的发展</h1>': '<h1>AI Coding<br>笔试心法</h1>',
    'EMOJI_CLASS = {': 'EMOJI_CLASS = {\n    "💡": ("box-teal", "设计说明"),',
    'CSS = """': '''CSS = """
pre {
    background: #f4f6fb;
    border-left: 1.2mm solid #1d4fd8;
    border-radius: 1.5mm;
    padding: 3mm 4mm;
    margin: 3mm 0 4mm 0;
    white-space: pre-wrap;
    page-break-inside: avoid;
    line-height: 1.6;
}
pre code {
    background: none;
    padding: 0;
    font-size: 9pt;
    color: #24304f;
}
h2[id="51"] + table td, h2[id="52"] + table td, h2[id="53"] + table td {
    padding-top: 1.1mm;
    padding-bottom: 1.1mm;
}
''',
}
for old, new in changes.items():
    if template.count(old) != 1:
        raise RuntimeError(f"Template changed: {old}")
    template = template.replace(old, new)
exec(compile(template, str(ROOT / "build_agent.py"), "exec"), {"__name__": "__main__"})
