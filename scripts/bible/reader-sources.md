# On-site Bible source review

1 January 2027

The review compared the existing catalogue with the [HelloAO catalogue](https://bible.helloao.org/api/available_translations.json), [eBible metadata](https://ebible.org/Scriptures/translations.csv), [Door43 catalogues](https://git.door43.org/), [GetBible](https://api.getbible.net/v2/translations.json), [CrossWire](https://www.crosswire.org/sword/modules/), and [Bible SuperSearch](https://www.biblesupersearch.com/bible-downloads/). These inventories overlap. A public download, a language name or a book count alone does not establish eligibility.

## Included editions

All have Genesis through Revelation in the 39-book Old Testament and 27-book New Testament order. Each has text in all 1,189 chapters. The test checks chapter coverage and the source’s verse order. It does not impose the English verse numbering on other traditions or certify translation quality.

| Edition | Source | Distribution | Reader ID |
| --- | --- | --- | --- |
| Amharic Unlocked Literal Bible | Door43 v7.2 | CC BY-SA 4.0 | pack-am_ulb |
| Plateau Malagasy Unlocked Literal Bible | Door43 v7.2 | CC BY-SA 4.0 | pack-plt_ulb |
| Latin American Spanish Unlocked Literal Bible | Door43 v1.4 | CC BY-SA 4.0 | pack-es-419_ulb |
| Vietnamese Unlocked Literal Bible | Door43 v6.6 | CC BY-SA 4.0 | pack-vi_ulb |
| Brazilian Portuguese Unlocked Literal Bible | Door43 v6.9 | CC BY-SA 4.0 | pack-pt-br_ulb |
| Nepali Unlocked Literal Bible | Door43 v12.1 | CC BY-SA 4.0 | ao-npi_ulb |
| Hindi Unlocked Dynamic Bible | Door43 v5.7 | CC BY-SA 4.0 | pack-hi_udb |
| Russian Open Bible | Door43 v8 | CC BY-SA 4.0 | pack-ru_rob |
| English Unlocked Dynamic Bible | Wycliffe Associates v19-01 | CC BY-SA 4.0 | pack-en_udb_v19-01 |
| Geneva Bible 1587 | Bible SuperSearch 6.2.0 | Public domain | pack-geneva1587 |
| Danish OT 1931 and NT 1907 | CrossWire 1.0.2 via GetBible | Public domain per distributor | pack-danish |
| Korean Revised Version | CrossWire 2.0.1 via GetBible | Public domain per distributor | pack-korean |
| Biblia Sacra Evangelica, Latin | Oratio Press via eBible, 31 December 2026 | CC BY 4.0 | pack-latbse |

The [Door43 manifest](door43.json) records the authors, credit lines, release URLs, commit IDs and source hashes. The [reader index](../../data/bibles/reader-packs/index.json) records the credit and exact source for every edition. ScriptureID's presentation of each licensed text carries that text's licence. See [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- The original Nepali listing lacked Psalm 120. The complete release keeps its existing address and book codes.
- The English UDB uses a release with consistent verse numbering. Amharic Mark 9:44, 9:46 and Luke 23:17 have empty markers in the release. The reader skips those empty markers and leaves the numbering intact. No words were supplied from other versions.
- The Geneva edition differs from the existing 1599 edition across all 66 books. The [Danish source](https://ftp.crosswire.org/sword/modules/ModInfo.jsp?modName=DaOT1931NT1907) uses the 1931 Old Testament in an independent transcription. It differs from the existing 1871 edition. The [Korean Bible Society](https://bskorea.or.kr/bbs/content.php?co_id=subpage2_3_4_1) identifies the specific 1961 revision separately from later copyrighted editions.
- [Biblia Sacra Evangelica](https://ebible.org/latbse/copyright.htm) uses Sebastian Schmidt’s human Latin translation. The publisher describes scan recognition and editorial restorations. The reader includes the 66 requested books, omitting 14 additional books and the editorial apparatus.

## Seven additional language codes

Five historical public-domain editions, one licensed page edition and the corrected coverage of an existing licensed draft are included. All seven have 66 books with text in 1,189 chapters. The term “complete” describes coverage. It does not imply that the translation team has finished revisions. The reader identifies drafts and preserves the source’s numbering and notes where available.

| Language | Edition and source | Distribution | Reader ID |
| --- | --- | --- | --- |
| Eastern Armenian | [Ararat 1896](https://collections.museumofthebible.org/artifacts/44228-eastern-armenian-bible-ararat) | Public domain | pack-hye-ararat |
| Irish | Bedell 1817 | Public domain | pack-gle-bedell |
| Khmer | [Wycliffe Associates ULB](https://doc-files.bibleineverylanguage.org/1738137189_9524457.pdf) | CC BY-SA 4.0 | pdf-khm-ulb |
| S’gaw Karen | [Mason 1853](https://crosswire.org/sword/modules/ModInfo.jsp?modName=KswSKMB) | Public domain | pack-ksw-mason |
| Setswana | Moffat 1890 | Public domain | pack-tsn-moffat |
| Xhosa | Appleyard 1902 | Public domain | pack-xho-appleyard |
| Thado Chin | [Chongthu dialect, draft in progress](https://ebible.org/tczchongthu/copyright.htm) | CC BY-SA 4.0 | nl-tcz-tczchongthu |

- The Armenian file contains 31,098 verse blocks. A second transcription of the same historic edition supplied the endings of Genesis 35:22, Ezra 5:7, Nehemiah 9:5, Luke 9:44, Acts 10:23, Acts 15:23 and 1 John 3:10. The importer removes a duplicated verse from Job 31:17 and restores a dropped initial in 1 Samuel 23:28. The auxiliary transcription lacks Joshua and is used only for titles and these seven verified passages. Both original files and the restored fragments are checked by hash.
- The Setswana file lacked the end of Hebrews. The [1890 edition, Bahebera page 15](https://luna.dbs.org/bibles/TSNOLD/pdf/books/58_HEB.pdf#page=15) supplies 13:24–25 as one range. Xhosa includes the account of Joash’s age in 2 Kings 12:1. In the Mason source Matthew 17:21 and 23:13 are notes and Luke 17:36 has no text.
- The Chongthu source restores Malachi 4 and the opening of Luke 1 at its original address. Some verse numbers remain absent in the publisher’s draft. The importer preserves the notes and cross-references.
- The Khmer reader uses the original PDF, including the credit page. The chapter index uses bookmark titles, superscript verse labels and checks for Khmer text in each chapter. The publisher’s font shaping would be damaged by ordinary extraction. A page may contain portions of two chapters. Text search and individual verse selection are unavailable for this edition.

## Candidates held for review

The Albanian ALB, Spanish Sagradas and French Épée files had conflicting rights information. Two Chinese King James files had visibly damaged passages. Some other submissions were duplicates, partial texts, non-redistributable or under restrictive licences. OpenWoord describes language-model drafting and was excluded under ScriptureID’s human translation rule. This review covers the stated sources and editions at the review date. It is not a worldwide inventory of rights holders.

## Rebuild and verify

See [seven additional editions](expanded-sources.md) for the additional input files, longer Vulgate chapter counts and scanned Kikongo pages.

Use Node 22 and an empty working directory outside the repository for the originals. Keep the following file names.

- The nine Door43 archives use each key in `door43.json` plus `.zip`. The importer can retrieve an absent archive using curl. It checks the exact ZIP and uncompressed USFM hashes, then compares the words, headings and footnotes after removing markup.
- Save [danish.json](https://api.getbible.net/v2/danish.json), [korean.json](https://api.getbible.net/v2/korean.json), and [geneva.json](https://api.biblesupersearch.com/api/download?bible=geneva&format=json).
- Save [latbse_vpl.zip](https://ebible.org/Scriptures/latbse_vpl.zip) and [latbse_usfm.zip](https://ebible.org/Scriptures/latbse_usfm.zip). Verse text comes from the first and book titles from the second.
- Save `Irish1817Bible.xml`, `Xhosa1920Bible.xml`, `Tswana1890Bible.xml` and `ArmenianAraratBible.xml` from the [pinned Beblia sources](https://github.com/Beblia/Holy-Bible-XML-Format/tree/61622da8959f66266a977e50effd9534e9093384). The Xhosa filename differs from the 1902 edition identified in the source title. Save the [Ararat witness](https://raw.githubusercontent.com/haykshahnazaryan/bible-ararat/e0612548b606c727426776a565e924f6a7fde66f/src/bible_data.json) as `armenianMirror.json`.
- Save [KswSKMB.zip](https://crosswire.org/ftpmirror/pub/sword/packages/rawzip/KswSKMB.zip) and [tczchongthu_usfm.zip](https://ebible.org/Scriptures/tczchongthu_usfm.zip).
- The publisher’s Khmer file is checked in as `public/scripture/khmer-ulb.pdf`. To rebuild its index with Python and PyMuPDF run `(cd data/bibles && python ../../scripts/bible/khmer-index.py ../../public/scripture/khmer-ulb.pdf grid.json ../../scripts/bible/canon.mjs)`. The file is verified against its SHA-256 digest before import.

Run from the repository root with the directory of original files in `DIR`. The importer needs unzip. Routine builds and tests use the checked-in archives. If an original differs, review the new release and its rights before changing the hash.

```sh
node scripts/bible/package-reader.mjs "$DIR"
node scripts/facts.mjs
npm test
npm run build
```

Before committing, review the catalogue diff, confirm all indexed archives ship with the reader and check the first and last chapters, John 3 and Nepali Psalm 120 in the production build.
