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
    assert item["answer"].strip(), item["title"]
    check_assets(BeautifulSoup(item["problem"] + item["answer"], "html.parser"))
    for field in ("anchor", "section"):
        if item.get(field):
            assert item[field] in ids, (item["book"], item[field])

search = json.loads((out / "search.json").read_text(encoding="utf-8"))
assert {k for k, _, _ in search if isinstance(k, str)} == set(anchors)
assert {k for k, _, _ in search if isinstance(k, int)} == set(range(len(data["cases"])))
for key, anchor, text in search:
    if isinstance(key, str):
        assert anchor in anchors[key], (key, anchor)
    assert text.strip(), (key, anchor)
worker = (out / "sw.js").read_text(encoding="utf-8").splitlines()[0]
files = json.loads(worker.removeprefix("const build=").removesuffix(";"))["files"]
assert {"text/" + key + ".html" for key in anchors} <= set(files)
assert {"index.html", "search.json", "library.json", "manifest.webmanifest"} <= set(files)
for name in files + json.loads((out / "pictures.json").read_text(encoding="utf-8")):
    assert (out / name).is_file(), name
assert all(b["minutes"] >= 1 for b in books)
print(f"Checked {len(search)} search targets, {len(files)} offline files.")
print(f"Checked {len(books)} readings, {len(data['cases'])} exercises, "
      f"{len({b['pdf'] for b in books})} PDFs.")
