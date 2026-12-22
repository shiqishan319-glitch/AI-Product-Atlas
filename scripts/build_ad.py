from pathlib import Path
import sys

if __name__ == "__main__" and Path(__file__).resolve().parent.name == "scripts":
    from export_pdf import main
    targets = ["ad"]
    requested = [key for key in targets if key in sys.argv[1:]] or targets
    flags = [value for value in sys.argv[1:] if value not in targets]
    for key in requested:
        main([key, *flags])
    raise SystemExit(0)

s = Path("build_agent.py").read_text(encoding="utf-8")
s = s.replace("通用Agent产品的发展", "广告、推荐、达人数据平台")
s = s.replace("General-Purpose Agents", "Ads, Recommendation &amp; Creator Data Platforms")
s = s.replace("通用 Agent<br>产品的发展", "广告、推荐、<br>达人数据平台")
exec(compile(s, "build_agent.py", "exec"), {"__name__": "__main__"})
