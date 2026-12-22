#!/usr/bin/env python3
"""Prepare a self-contained working copy, then run a retained PDF renderer."""
from __future__ import annotations

import argparse
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PDF_TOOLS = ROOT / "scripts"
CHAPTERS = (
    "00-preface.md", "01-product-landscape.md", "02-technical-foundations.md",
    "03-agent-and-harness.md", "04-product-design.md", "05-evaluation.md",
    "06-memory.md", "07-industry-and-practice.md", "08-interview-expression.md",
    "09-interview-questions.md",
)
# key: repository source (None means merge chapters), original name, renderer
TARGETS = {
    "course": (None, "AI产品大师课.md", "build_pdf.py"),
    "agent": ("topics/通用Agent产品的发展.md", "通用Agent产品的发展.md", "build_agent.py"),
    "harness": ("topics/Agent Harness应知应会.md", "Agent Harness应知应会.md", "build_harness.py"),
    "creation": ("topics/AI创作工具产品的发展.md", "AI创作工具产品的发展.md", "build_creation.py"),
    "research": ("topics/AI科研前沿热点阅读材料.md", "AI科研前沿热点阅读材料.md", "build_reading.py"),
    "search": ("topics/AI搜索与知识工作.md", "AI搜索与知识工作.md", "build_search.py"),
    "interaction": ("topics/AI原生交互与人机协作.md", "AI原生交互与人机协作.md", "build_interaction.py"),
    "user-simulation": ("topics/User Simulation Agent专项调研.md", "User Simulation Agent专项调研.md", "build_user_simulation.py"),
    "coding": ("topics/AI Coding笔试心法.md", "AI Coding笔试心法.md", "build_aicoding.py"),
    "ecommerce": ("topics/AI Agent电商专项调研.md", "AI Agent电商专项调研.md", "build_ecommerce.py"),
    "pmf": ("topics/AI产品的需求发现与PMF验证.md", "AI产品的需求发现与PMF验证.md", "build_business_topics.py"),
    "psychology": ("topics/AI产品背后的心理学.md", "AI产品背后的心理学.md", "build_psychology.py"),
    "growth": ("topics/AI产品的增长、留存与商业化.md", "AI产品的增长、留存与商业化.md", "build_business_topics.py"),
    "enterprise": ("topics/AI产品的组织落地与商业交付.md", "AI产品的组织落地与商业交付.md", "build_business_topics.py"),
    "diagnosis": ("topics/AI产品的错误分析与回归测试.md", "AI产品的错误分析与回归测试.md", "build_diagnosis_topic.py"),
    "ambient": ("topics/AI硬件与环境智能（Ambient AI）.md", "AI硬件与环境智能（Ambient AI）.md", "build_sector_topics.py"),
    "learning": ("topics/AI教育与个性化学习.md", "AI教育与个性化学习.md", "build_sector_topics.py"),
    "playworld": ("topics/AI游戏、互动娱乐与生成式世界.md", "AI游戏、互动娱乐与生成式世界.md", "build_sector_topics.py"),
    "embodied": ("topics/具身智能与机器人.md", "具身智能与机器人.md", "build_sector_topics.py"),
    "companion": ("topics/AI陪伴、社交与情感型产品.md", "AI陪伴、社交与情感型产品.md", "build_field_topics.py"),
    "rollout": ("topics/企业级AI Agent：从试点到真正落地.md", "企业级AI Agent：从试点到真正落地.md", "build_field_topics.py"),
    "browse": ("topics/AI浏览器与Computer Use.md", "AI浏览器与Computer Use.md", "build_browser_data.py"),
    "posttrain": ("topics/AI产品的数据工程与模型后训练.md", "AI产品的数据工程与模型后训练.md", "build_browser_data.py"),
    "ad": ("topics/广告、推荐、达人数据平台.md", "广告、推荐、达人数据平台.md", "build_ad.py"),
}


def source_text(path: Path) -> str:
    text = path.read_text(encoding="utf-8")
    for label in ("NAV", "REPO"):
        text = re.sub(rf"<!--\s*{label}:START\s*-->.*?<!--\s*{label}:END\s*-->", "", text, flags=re.S)
    # Standalone PDFs must not expose local filesystem targets for Markdown pages.
    def local_document_label(match):
        label, destination = match.groups()
        if destination.startswith(("http://", "https://", "mailto:", "#")):
            return match.group(0)
        return label
    text = re.sub(r"(?<!!)\[([^\]\n]+)\]\(([^)\n]+\.md(?:#[^)\n]*)?)\)", local_document_label, text)
    text = text.replace("\\\n> ", "  \n> ")
    return text.replace("../assets/images/", "images/").strip() + "\n"


def prepare(target: str) -> tuple[Path, str]:
    source, filename, renderer = TARGETS[target]
    stage = ROOT / "build" / "pdf" / target
    stage.mkdir(parents=True, exist_ok=True)
    if source is None:
        text = "\n".join(source_text(ROOT / "course" / chapter) for chapter in CHAPTERS)
    else:
        text = source_text(ROOT / source)
    (stage / filename).write_text(text, encoding="utf-8")
    # Copy real files, not symlinks: the prepared folder is movable as a unit.
    shutil.copytree(ROOT / "assets" / "images", stage / "images", dirs_exist_ok=True)
    shutil.copytree(PDF_TOOLS / "fonts", stage / "fonts", dirs_exist_ok=True)
    for filename in sorted({entry[2] for entry in TARGETS.values()}):
        shutil.copy2(PDF_TOOLS / filename, stage / filename)
    return stage, renderer


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", nargs="?", choices=(*TARGETS, "all"))
    parser.add_argument("--list", action="store_true", help="list available documents")
    parser.add_argument("--prepare-only", action="store_true", help="stage files without importing PDF dependencies")
    args = parser.parse_args(argv)
    if args.list:
        for key, (_, filename, _) in TARGETS.items():
            print(f"{key:16} {filename}")
        return 0
    if args.target is None:
        parser.error("choose a target, or use --list")
    targets = TARGETS if args.target == "all" else [args.target]
    for target in targets:
        stage, renderer = prepare(target)
        print(f"Prepared {target}: {stage.relative_to(ROOT)}", flush=True)
        if not args.prepare_only:
            subprocess.run([sys.executable, renderer, target], cwd=stage, check=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
