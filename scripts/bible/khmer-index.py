"""Validate the Wycliffe Khmer ULB PDF without reconstructing its shaped text.
Run with Python 3.11+ and PyMuPDF: python khmer-index.py book.pdf data/bibles/grid.json scripts/bible/canon.mjs
"""
from pathlib import Path
import fitz
import json
import hashlib
import re
import sys

source, grid_path, canon_path = map(Path, sys.argv[1:])
expected = "0f74b9ccff19f44ce64507ecddcc7f2fc1d3699435b20348d93f11bae07e2729"
assert hashlib.sha256(source.read_bytes()).hexdigest() == expected
document = fitz.open(source)
assert len(document) == 1348
titles = document.get_toc()[2:]
canon = re.findall(r'\["(\w+)", "(\w+)", "\w+", (\d+)\]', canon_path.read_text())
grid = json.loads(grid_path.read_text())
assert len(titles) == len(canon) == 66

# Source pages use 4.5 point numeric superscripts for verse numbers. A new
# chapter starts at every verse 1. Ignore all Khmer text except presence
# checks. Copy bookmark names directly, retaining the original PDF for display.
verses = []
for i in range(2, len(document)):
    for block in document[i].get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            for span in line["spans"]:
                text = span["text"].strip()
                y = span["origin"][1]
                if not text or not 40 < y < 755:
                    continue
                if round(span["size"], 1) == 4.5:
                    assert span["font"] == "Noto-Serif" and text.isnumeric()
                    verses.append([int(text), i+1, y, 0])
                elif verses and span["font"]=="Noto-Sans-Khmer":
                    verses[-1][3] += len(re.findall(r"[\u1780-\u17ff]", text))
starts = [j for j, v in enumerate(verses) if v[0] == 1]
assert len(starts) == 1189 and len(verses) == 31104
assert verses[0][1] == 3 and verses[-1][1] == len(document)
locations = [(v[1], v[0]) for v in verses if not v[3]]
print("Markers without following Khmer text", len(locations), locations[:24])
assert not locations
index = []
position = 0
for (book, code, chapter_count), (level, name, page) in zip(canon, titles, strict=True):
    assert level == 1 and name.strip() and len(grid[book]) == int(chapter_count)
    pages = []
    for number, count in enumerate(grid[book], 1):
        if (code, number) in {("3JN", 1), ("REV", 12)}:
            count += 1
        subset = verses[starts[position]:starts[position+1] if position < 1188 else len(verses)]
        assert [v[0] for v in subset] == list(range(1, count+1)), (code, number)
        assert sum(v[3] for v in subset) > 10, (code, number)
        pages.append(subset[0][1])
        position += 1
    assert 0 <= pages[0] - page <= 1, (code, page, pages[0])
    index.append({"id": code, "name": name, "pages": pages})

assert position == 1189
Path("khmer-index.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n")
print(len(index), position, len(verses), min(v[3] for v in verses))
