#!/usr/bin/env python3
"""Build checked, native-numbered, on-site USFX editions from pinned publisher packages.
Do not use for editions without explicit redistribution permission."""
import collections, gzip, hashlib, html, io, json, re, sys, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data/bibles/native-world"
CANON = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
COUNT = [50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22]
SOURCES = [
    ("eb-latbse", "latbse", "acc161c37330fb6bc6e52a3025b75d655f47d2c827a77587c2ae0bfe63542484", 31102),
    ("eb-nldow", "nldow", "d58b24c8f8725d9d752e426b24c879d0a24565b5ec4bd204502a60ed62bdd2f2", 31173),
    ("eb-zul", "zul", "a1a8dc61ec4329e790e86cff94b632fa194e12594c15d2cbe0f9fc98d17699a3", 31104),
    ("ao-npi_ulb", "npiulb", "59be07acb55ca6d102a5bbce9c5cb71caa779e50b4c8d4ebea5e120eea1d6abe", 31102),
]

def squash(s):
    return re.sub(r"[ \t\r\n]+", " ", s).strip(" \t\r\n")

def sha(data): return hashlib.sha256(data).hexdigest()

def encode(data): return json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf8")

def get_archive(id, expected):
    # Local archive supplied for reproducible builds, otherwise fetch the exact licensed source.
    local = Path(sys.argv[1]) / f"{id}_usfx.zip" if len(sys.argv) > 1 else None
    if local and local.is_file(): data = local.read_bytes()
    else:
        url=f"https://www.ebible.org/Scriptures/{id}_usfx.zip"
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0"}), timeout=60) as r:
            data = r.read(20 * 1024 * 1024 + 1)
        if len(data)>20*1024*1024: raise ValueError("Archive size cap")
        if local: local.write_bytes(data)
    if sha(data) != expected: raise ValueError(f"Unexpected source revision: {id}")
    return data

def convert_book(book):
    code = book.get("id")
    chapters, ch, verse, verse_raw, note_ids = [], None, None, [], []
    seen=[]
    def text(s):
        if verse is not None and s: verse_raw.append(s)
    def walk(e):
        nonlocal ch, verse, verse_raw, note_ids
        tag=e.tag
        if tag in {"id","ide","h","toc","cl"}: return
        if tag=="c":
            if verse is not None: raise ValueError(f"{code}: unclosed verse")
            n=int(e.get("id"))
            if (code in CANON and n!=len(chapters)+1) or (chapters and n!=chapters[-1]["number"]+1): raise ValueError(f"{code}: chapter sequence")
            ch={"number": n,"content":[],"footnotes":[]}; chapters.append(ch); seen.clear(); return
        if tag=="v":
            if ch is None or verse is not None: raise ValueError(f"{code}: unclosed or unscoped verse")
            label=e.get("id")
            m=re.fullmatch(r"(\d+)(?:-(\d+))?", label)
            if not m: raise ValueError(f"{code}: unexpected verse label {label}")
            a, b = int(m[1]), int(m[2]) if m[2] else int(m[1])
            if b<a or a in seen: raise ValueError(f"{code}: duplicate/range")
            seen.extend(range(a,b+1))
            verse={"type":"verse","number":a}
            if a!=b: verse["through"]=b
            verse_raw=[]; note_ids=[]; return
        if tag=="ve":
            if verse is None: raise ValueError(f"{code}: unexpected verse close")
            words=squash("".join(verse_raw))
            if not words: raise ValueError(f"{code} {ch['number']}:{verse['number']}: empty words")
            verse["content"]=[words]+note_ids
            ch["content"].append(verse)
            verse=None; verse_raw=[]; note_ids=[]; return
        if tag in {"s","d"} and ch is not None and verse is None:
            words=squash("".join(e.itertext()))
            if words: ch["content"].append({"type":"heading" if tag=="s" else "hebrew_subtitle","content":[words]})
            return
        if tag=="f":
            if verse is None or ch is None: raise ValueError(f"{code}: unscoped note")
            words=squash("".join(e.itertext())); noteId=len(ch["footnotes"])
            ch["footnotes"].append({"noteId":noteId,"text":words})
            note_ids.append({"noteId":noteId})
            return
        # Styling tags such as nd, add, it, w, qac retain all text and punctuation.
        text(e.text)
        for child in e:
            walk(child); text(child.tail)
    walk(book)
    if verse is not None: raise ValueError(f"{code}: unclosed final verse")
    if not chapters or any(not any(b["type"]=="verse" for b in c["content"]) for c in chapters):
        raise ValueError(f"{code}: missing chapter text")
    title=book.findtext("h") or book.findtext("toc") or code
    # Independent serialized XML check: every native v/ve span matches exactly
    # after ignoring markup and footnotes and normalizing layout whitespace only.
    xml=ET.tostring(book, encoding="unicode")
    def plain(s):
        return squash(html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<f\b[^>]*>.*?</f>", "", s, flags=re.S))))
    spans=[(m[1],plain(m[2])) for m in re.finditer(r'<v id="([^"]+)"[^>]*/>(.*?)<ve\b[^>]*/>', xml, re.S)]
    verses=[(str(v["number"])+(f"-{v['through']}" if "through" in v else ""),v["content"][0]) for c in chapters for v in c["content"] if v["type"]=="verse"]
    if spans!=verses: raise ValueError(f"{code}: source-text parity failed ({len(spans)} vs {len(verses)})")
    return {"id":code,"name":title,"chapters":chapters},len(verses)

def convert(source):
    key,id,source_hash,expected_verses=source
    z=zipfile.ZipFile(io.BytesIO(get_archive(id,source_hash)))
    member=z.getinfo(f"{id}_usfx.xml")
    if member.file_size>40*1024*1024: raise ValueError("XML size cap")
    xml=z.read(member)
    root=ET.fromstring(xml)
    if root.tag!="usfx": raise ValueError("Wrong format")
    books=[]; counts={}; output=OUT/key; output.mkdir(parents=True,exist_ok=True)
    for entry in root.iter("book"):
        if entry.get("id") == "FRT" and not list(entry.iter("v")): continue  # front matter, not a scripture book
        data,n=convert_book(entry)
        code=data["id"]
        if not re.fullmatch(r"[A-Z0-9]{3}", code) or code in counts: raise ValueError(f"Invalid/duplicate code {code}")
        counts[code]=(len(data["chapters"]),n)
        raw=encode(data); packed=gzip.compress(raw,compresslevel=9,mtime=0)
        (output/f"{code}.json.gz").write_bytes(packed)
        books.append({"id":code,"name":data["name"],"chapters":[c["number"] for c in data["chapters"]],"sha256":sha(raw)})
    if set(CANON)-counts.keys() or any(counts[c][0]!=n for c,n in zip(CANON,COUNT)) or sum(counts[c][1] for c in CANON)!=expected_verses:
        raise ValueError(f"Canonical integrity failed: {id}")
    index={"id":key,"sourceId":id,"sourceSha256":source_hash,"books":books}
    (output/"index.json").write_bytes(encode(index))
    print(f"{key}: {len(books)} actual books, {sum(n[0] for n in counts.values())} chapters; 66 canonical / 1189 chapters / {expected_verses} verse markers; all exact text parity",flush=True)
    return key

if __name__=="__main__":
    if len(sys.argv)>1: Path(sys.argv[1]).mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=2) as ex: list(ex.map(convert,SOURCES))
