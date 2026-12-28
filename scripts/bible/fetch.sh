#!/usr/bin/env bash
# Downloads the texts scripts/bible/build.mjs reads, each at the exact commit it
# was made from. Nothing here runs when the site is built: data/bibles is in the
# repository. Usage: scripts/bible/fetch.sh DIR BSB_JSON_DIR
set -euo pipefail
D=${1:?where to put the downloads}; BSB=${2:?folder of the Berean reading files, one JSON per book}
HERE=$(cd "$(dirname "$0")" && pwd); mkdir -p "$D" && cd "$D"
ln -sfn "$BSB" bsb
raw() { mkdir -p "$(dirname "$3")"; curl -fsSL "https://raw.githubusercontent.com/$1/$2" -o "$3"; }

OB=seven1m/open-bibles OBC=3c3298f0e12b14f279c3080851e07745d8403d0a
for f in eng-kjv.osis eng-asv.zefania eng-darby.zefania eng-dra.usfx spa-rv1909.usfx spa-vbl.usfx por-arc1911.usfx \
         por-onbv.usfx deu-luther1912.osis rus-synodal.zefania lat-clementine.usfx chi-cuv.usfx chi-cuv-simp.usfx tgl-tagalog.osis; do
  raw $OB "$OBC/$f.xml" "open-bibles/$f.xml"
done
CC=christos-c/bible-corpus CCC=44e5fca1bfb369a5da2ee23ebc6f421c88489c5c
for f in French Arabic; do raw $CC "$CCC/bibles/$f.xml" "cc-$f.xml"; done
SM=scrollmapper/bible_databases SMC=59b18c5af5845728c275d5b7178ad0d024172b1f
raw $SM "$SMC/sources/en/YLT/YLT.json" sm/YLT/YLT.json
raw $SM "$SMC/sources/mg/Mg1865/Mg1865.json" sm/Mg1865/Mg1865.json

# Two commits, both older than January 2025: later ones lost about 131 verses of
# every Bible numbered the English way (Malachi 4 among them).
EB=BibleNLP/ebible A=062b7b4e5b970493d1ef94f7b3bfce76052e7361 B=b9b126cc8d269b70d7b2c113b0823a6079c5302a
for f in hin-hincv twi-twiasante ibo-ibo sna-sna nde-nde gaz-gaz ben-benobcv tam-tamtcv pes-pesopcb; do raw $EB "$A/corpus/$f.txt" "c0724/$f.txt"; done
for f in arb-arb-vd swh-swhonen twi-twi ewe-ewe hau-hausa yor-yor lin-lin lug-lug nya-nya kik-kik luo-luo vie-vieovcb; do raw $EB "$B/corpus/$f.txt" "c24/$f.txt"; done
[ -d ebible ] || git clone --depth 1 --filter=blob:none --sparse https://github.com/$EB ebible
git -C ebible sparse-checkout set metadata
cp ebible/metadata/vref.txt vref.txt

# Pinned open editions. Keep the destination paths aligned with readSource.
while IFS=$'\t' read -r repo resource dest; do
  raw "$repo" "$resource" "$dest"
done < <(node -e '
  for (const s of Object.values(require(process.argv[1]))) {
    console.log([s.repo.slice("github.com/".length), s.commit + "/" + s.path, s.dir + "/" + (s.file ?? s.path)].join("\t"));
  }
' "$HERE/project-sources.json")

[ -d web-src ] || git clone https://github.com/TehShrike/world-english-bible web-src
git -C web-src checkout -q 68669ba3be9719ae4d1135b19d9e0b6587b7c356

# the second copies (Digital Bible Library), used only to put back a lost verse and to check
mkdir -p wldeh; cd wldeh
[ -d .git ] || git clone --filter=blob:none --no-checkout https://github.com/wldeh/bible-api .
node -p 'Object.entries(require(process.argv[1])).flatMap(([id, books]) => Object.values(books).map(([folder]) => "bibles/" + id + "/books/" + folder)).join("\n")' "$HERE/dbl-books.json" | git sparse-checkout set --stdin
git checkout -q 1d6987e268fcadb1e96ceb487e3d365a5e837f4a
