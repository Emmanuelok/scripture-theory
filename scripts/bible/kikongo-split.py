"""Build the Kikongo (1905) facsimile. Python 3.12 and PyMuPDF 1.26.6.

python kikongo-split.py Kongo-1905.pdf output-directory
Source https://archive.org/download/KNGK05_DBS_HS/Kongo-(1905)-Bible.pdf
DBS public-domain record https://arc.dbs.org/data/scripture/KNGK05/
The chapter index is a separate, manually reviewed transcription of printed locations.
"""
from pathlib import Path
import hashlib
import json
import sys
import fitz

SOURCE = '1371033ecd4684ab97abfe813cfb4b5f17f6ad0bb5c0a61d2f90b81af0bdc88c'
BREAKS = [1, 91, 181, 271, 361, 451, 541, 631, 721, 811, 901, 991, 1081, 1151, 1211]


def sha(data):
    return hashlib.sha256(data).hexdigest()


def image_signature(doc, page):
    return [
        (img[2:9], sha(doc.xref_stream_raw(img[0])))
        for img in page.get_images()
    ]


def artwork(page):
    # The archive has an unreliable, invisible OCR layer. Retain the complete
    # original drawing instructions, including any color plates and watermarks.
    image, marker, ocr = page.read_contents().partition(b'BT')
    if marker:
        assert b'3 Tr' in ocr and b' Do' not in ocr
        if ocr.rstrip().endswith(b'Q'):
            assert page.number + 1 == 929 and image.rstrip().endswith(b'q')
            image += b'Q\n'
        else:
            assert ocr.rstrip().endswith(b'ET')
    assert image.count(b' Do') == len(page.get_images()) > 0
    return image


def split(source, out):
    assert __debug__, 'Run with assertions enabled'
    assert sha(source.read_bytes()) == SOURCE
    assert fitz.VersionBind == '1.26.6'
    out.mkdir(exist_ok=True, parents=True)
    manifest = []
    sequence = []
    with fitz.open(source) as original:
        assert len(original) == 1210
        for number, (start, stop) in enumerate(zip(BREAKS, BREAKS[1:]), 1):
            path = out / f'kikongo-{number:02d}.pdf'
            with fitz.open() as subset:
                subset.insert_pdf(original, from_page=start-1, to_page=stop-2,
                                  links=False, annots=False, widgets=False)
                for i, page in enumerate(subset):
                    refs = page.get_contents()
                    assert refs
                    if len(refs) > 1:
                        page.set_contents(refs[0])
                    subset.update_stream(refs[0], artwork(original[start-1+i]))
                    subset.xref_set_key(page.xref, "Resources/Font", "null")
                subset.save(path, garbage=4, deflate=True, no_new_id=True)
            assert path.stat().st_size <= 7_000_000
            with fitz.open(path) as saved:
                assert len(saved) == stop-start
                for i, page in enumerate(saved):
                    old = original[start-1+i]
                    assert old.rect == page.rect and old.rotation == page.rotation
                    assert page.read_contents() == artwork(old)
                    assert image_signature(saved, page) == image_signature(original, old)
                    assert not page.get_text().strip()
                    sequence.append(old.number + 1)
            manifest.append(dict(file=path.name, first=start, last=stop-1,
                                 bytes=path.stat().st_size, sha256=sha(path.read_bytes())))
            print(path, start, stop-1, path.stat().st_size, flush=True)
    assert sequence == list(range(1, 1211))
    (out / 'kikongo-parts.json').write_text(json.dumps(manifest, indent=2)+'\n')


if __name__ == '__main__':
    split(Path(sys.argv[1]), Path(sys.argv[2]))
