# Seven historical Bibles for the on-site reader

1 January 2027

Each entry adds the same 39 Old Testament and 27 New Testament books. Basque and Koongo gain full-book coverage. Five languages gain distinct historical editions. These counts describe the available source material. They do not certify the translation or every spelling.

| Language | On-site edition ID | Source | Chapters | Text or page verification |
| --- | --- | --- | ---: | --- |
| Basque | pack-eus-duvoisin | Duvoisin, 1859–1865 | 1,197 | 31,433 verse blocks |
| French | pack-fra-bbb | Bovet and Bonnet, 1900 | 1,189 | 31,102 verse blocks |
| German | pack-de-allioli-1839 | Allioli, 1839 | 1,197 | 31,434 verse blocks |
| Koongo | pdf-kng-1905 | Kikongo, 1905 | 1,189 | 1,210 scanned pages including front and end matter |
| Polish | pack-pl-wujek-1911 | Wujek, 1911 | 1,197 | 31,430 verse blocks |
| Portuguese | pack-pt-figueiredo-1791 | Figueiredo, 1791–1803 | 1,197 | 31,433 verse blocks |
| Spanish | pack-es-torres-amat-1884 | Torres Amat, 1883–1884 | 1,197 | 31,434 verse blocks |

## French

The [Digital Bible Society entry FREBBB](https://arc.dbs.org/data/scripture/FREBBB/) identifies the public-domain French translation from La Bible annotée. Save the pinned [FrenchBBBBible.xml](https://raw.githubusercontent.com/Beblia/Holy-Bible-XML-Format/61622da8959f66266a977e50effd9534e9093384/FrenchBBBBible.xml) with the other originals. The file identifies the work and its public-domain status. ScriptureID uses its exact verses without commentary and the French navigation labels already available in the reader. All 31,102 reference and text tuples matched the XML when decoded from the finished pack. The separate FreBA module omitted the last verse of Revelation in the file inspected and was excluded.

## German, Polish, Portuguese and Spanish

[Emendatio](https://emendatio.reverdin.eu/en/bibles/) publishes these historical translations as [CC0 transcriptions](https://emendatio.reverdin.eu/en/licenza/). The [methods and sample results](https://emendatio.reverdin.eu/en/metodo/) describe OCR, language-model-assisted checking and comparison with printed page images. Transcription errors remain possible. Torres Amat has 19 reported errors in a 35,320-word test sample. Figueiredo includes 24 unresolved readings in the full source. The reader preserves the supplied wording.

The source JSON and publisher’s plain-text exports matched across all 73 books for each of these editions. Only the requested 66 books appear in ScriptureID, with the longer forms of Esther (16 chapters) and Daniel (14 chapters). Their Vulgate chapter and Psalm numbering are retained. The printed Figueiredo text combines 1 Thessalonians 4:11–12 and 2 Thessalonians 2:10–11. The reader represents each as one range. The importer verifies exact source digests and a second digest over chapter, verse and text tuples.

Save the four originals without changing their names alongside the files in [the source review](reader-sources.md).

- [de-allioli-1839.json](https://emendatio.reverdin.eu/scarica/de-allioli-1839.json)
- [es-torres-amat-1884.json](https://emendatio.reverdin.eu/scarica/es-torres-amat-1884.json)
- [pl-wujek-1911.json](https://emendatio.reverdin.eu/scarica/pl-wujek-1911.json)
- [pt-figueiredo-1791.json](https://emendatio.reverdin.eu/scarica/pt-figueiredo-1791.json)

## Basque source review

The Klasikoen Gordailua archive provides [volume I](https://klasikoak.armiarma.eus/idazlanak/D/DuvoisinBibleaI.htm), [volume II](https://klasikoak.armiarma.eus/idazlanak/D/DuvoisinBibleaII.htm) and [volume III](https://klasikoak.armiarma.eus/idazlanak/D/DuvoisinBibleaIII.htm) of *Bible Saindua*, translated from the Vulgate by Jean Pierre Duvoisin in 1859–1865. Josu Landa Ijurko prepared this electronic edition from the 1973 facsimile. The [archive’s reproduction notice](https://klasikoak.armiarma.eus/kgriburuz.htm) places its work in the public domain, subject to any surviving rights in the original. The [Bibliothèque nationale de France](https://catalogue.bnf.fr/ark%3A/12148/cb33261270b) dates Duvoisin’s life to 1810–1891.

The importer selects 66 complete book files. It omits seven other books and retains all 16 chapters of Esther and 14 of Daniel. The 1,197 chapter counts match the [Vulgate reference](https://api.getbible.net/v2/vulgate.json) across all 66 selected books. The importer returns 31,433 numbered verse blocks and five headings. A second check parsed every source page independently and compared the letter sequences of the body, including titles and excluding chapter markers, with the resulting reader data. All 66 matched. This checks the transcription against the digital files, without certifying accuracy against the 19th-century printing.

- The importer labels the passage between Deuteronomy 6:17 and 6:19 as verse 18. The source labels it 28. The chapter between Luke 22 and Luke 24 is labelled XXIIL in the source.
- Psalm 9 restarts at verse 1 after 21. Psalm 113 restarts at verse 1 after 8. These two chapters use continuous reader addresses, preserving the heading and all text. Psalms 115 and 147 start at 10 and 12 respectively in this tradition. The text follows those divisions.
- The chapter verse counts differ from the comparison Vulgate in Psalm 22, Isaiah 45, 1 Corinthians 16, 1 Thessalonians 4 and 2 Thessalonians 2. The [HTML publication](https://klasikoak.armiarma.eus/idazlanak/D/DuvoisinBibleaIII008.htm) and [volume III PDF, page 173](https://klasikoak.armiarma.eus/pdf/DuvoisinBibleaIII.pdf#page=173) both end 1 Corinthians 16 at verse 23 without the separate grace greeting found in some Bibles. The two Thessalonians chapters have 17 and 16 verse blocks, matching the [Douay-Rheims reference](https://api.getbible.net/v2/douayrheims.json).
- The HTML source includes unusual characters at 2 Samuel 15:21 (±) and Mark 4:40 (ð). They are retained as published. No wording was supplied from another translation.

For rebuilding, download the files listed by `duvoisinFiles` from `duvoisinBase` and retain their original filenames. The SHA-256 digest of their concatenated bytes in source order is `646e4872ad2842f89cff2a0ce09a90444ca7c2c7d076614e23c236ffd577a7ed`. The SHA-256 digest of the result of `JSON.stringify(importDuvoisin(dir))` is `d54ed75dffe7ad26f54a2da29024415468e8ec0b21fdfbe5d0bb931e6198457e`.

## Kikongo Bible (1905)

The [Digital Bible Society KNGK05 record](https://arc.dbs.org/data/scripture/KNGK05/) identifies the full Protestant Bible in the Fioti dialect of Koongo (Kikongo, ISO 639-3 kng). It credits Swedish Missionary Society translators and marks the text as public domain. The [archived original](https://archive.org/details/KNGK05_DBS_HS) names the British and Foreign Bible Society, London, as publisher on its title page. Page 930 identifies the New Testament language as Fioti.

### Source and navigation

- [Kongo (1905) Bible PDF](https://archive.org/download/KNGK05_DBS_HS/Kongo-(1905)-Bible.pdf) has 78,342,272 bytes and SHA-256 `1371033ecd4684ab97abfe813cfb4b5f17f6ad0bb5c0a61d2f90b81af0bdc88c`.
- The 1,210 pages retain the title and preliminary matter (1–4), Old Testament (5–927), separator and New Testament title matter (928–930), New Testament (931–1208) and end matter (1209–1210). Revelation 22 starts on page 1207 and ends with verse 21 on page 1208.
- Page 3 gives 66 short book titles, chapter counts and opening pages. These were checked against the 39 Old Testament and 27 New Testament books. The reviewed chapter index records 1,189 chapter starts. Numbers in the index are one-based absolute PDF pages. A page shared by two chapters can appear in both. To find the page in a part, subtract its first page from the absolute page and add one.
- Image matching located 1,178 printed chapter markers headed KAPU or LUMBU. These were ordered by book and column, cross-checked with the printed numbers and inspected visually for 48 numbering discrepancies in the OCR. Six further headings were confirmed directly from the scan at Exodus 28 (90), Numbers 14 (162), Judges 5 (264), 1 Samuel 4 (294), Mark 12 (980) and Revelation 20 (1205). The five one-chapter books were located by title at Obadiah (897), Philemon (1160), 2 John (1187), 3 John (1188) and Jude (1189). Esther 10 shares page 529 with Job 1, Psalm 150 shares page 639 with Proverbs 1, and Lamentations 5 shares page 804 with Ezekiel 1.
- The printed image is the reading text. The archive's error-prone, invisible OCR layer is removed. The checks verify chapter coverage and reproduction of the scanned source. They do not independently certify every word or supply searchable verses.

### Rebuild

Use Python 3.12 and PyMuPDF 1.26.6. The source file must be the exact PDF identified above. From a directory containing the splitter, run the command below.

```sh
python kikongo-split.py Kongo-1905.pdf output-directory
```

The script verifies the original hash and exports 14 image-only PDFs plus `kikongo-parts.json`. It verifies every page in order against the original embedded image hashes, drawing instructions, dimensions and rotation. It retains front matter, blank pages, watermarks and maps. All 1,210 pages were also rendered in grayscale at 72 dpi and compared pixel for pixel with their source pages. The split was reproduced independently with the same file hashes.

The parts total 72,235,749 bytes. Manifest SHA-256 is `f45843fa509a09c0e5456e0574de22f6f6b43d1976d8a33610f413c0b120072e`. The separately reviewed `kikongo-index.json` is held at SHA-256 `a61dbf9ecef8dabccb2f371009b62080f9bedd51ae258197c6f54c03950986e6`. A replacement scan would require a fresh chapter review.

Use the resulting PDF parts under `public/scripture/` and the manifest and chapter index under `data/bibles/`. Run the existing reader build and checks in [the source review](reader-sources.md).
