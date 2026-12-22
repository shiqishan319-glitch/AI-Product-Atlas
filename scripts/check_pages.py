"""Fail the Pages build if a course, exercise target or local asset is missing."""
import json
from pathlib import Path
from urllib.parse import unquote, urlsplit

from bs4 import BeautifulSoup

out = Path(__file__).resolve().parents[1] / "build/pages"
data = json.loads((out / "library.json").read_text(encoding="utf-8"))
books = data["chapters"] + data["topics"]
anchors = {}


def check_assets(page):
    for item in page.select("[src], [href]"):
        url = urlsplit(item.get("src") or item["href"])
        if url.scheme or not url.path:
            continue
        path = (out / unquote(url.path)).resolve()
        assert path.is_relative_to(out) and path.is_file(), url.path


check_assets(BeautifulSoup((out / "index.html").read_text(encoding="utf-8"), "html.parser"))
for book in books:
    key = book["key"]
    assert key not in anchors, key
    with (out / book["pdf"]).open("rb") as pdf:
        assert pdf.read(5) == b"%PDF-", book["pdf"]
    doc = BeautifulSoup((out / "text" / f"{key}.html").read_text(encoding="utf-8"), "html.parser")
    check_assets(doc)
    ids = anchors[key] = {tag["id"] for tag in doc.select("[id]")}
    for index in range(len(book["sections"])):
        assert f"s{index}" in ids, (key, index)

for item in data["cases"]:
    ids = anchors[item["book"]]
    for field in ("anchor", "section"):
        if item.get(field):
            assert item[field] in ids, (item["book"], item[field])

print(f"Checked {len(books)} readings, {len(data['cases'])} exercises, "
      f"{len({b['pdf'] for b in books})} PDFs.")
