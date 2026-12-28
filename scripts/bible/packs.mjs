// New editions travel as one file each in Git. Inside are the same 66
// Brotli-compressed book files as before, in canon order, each preceded
// by its length as an unsigned 32-bit big-endian integer. The archive
// contains no paths. Nothing is fetched during installation or reading.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliDecompressSync } from "node:zlib";
import { BOOKS } from "./canon.mjs";

const root = fileURLToPath(new URL("../../data/bibles/", import.meta.url));
const packs = join(root, "packs");
const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
const bookFile = (id, book) => join(root, id, book.id + ".json.br");

export function unpack(buffer, expected) {
  const hash = createHash("sha256");
  let pos = 0;
  const files = BOOKS.map(() => {
    const size = buffer.readUInt32BE(pos);
    pos += 4;
    if (!size || size > buffer.length - pos) throw new Error("Invalid Bible pack length");
    const piece = buffer.subarray(pos, pos + size);
    hash.update(brotliDecompressSync(piece, { maxOutputLength: 8 * 1024 * 1024 }));
    pos += size;
    return piece;
  });
  if (pos !== buffer.length || hash.digest("hex") !== expected) throw new Error("Bible pack differs from checked text");
  return files;
}

export function pack(files) {
  return Buffer.concat(files.flatMap((file) => {
    const size = Buffer.alloc(4);
    size.writeUInt32BE(file.length);
    return [size, file];
  }));
}

function writeChanged(path, bytes) {
  if (existsSync(path) && bytes.equals(readFileSync(path))) return;
  const tmp = path + "." + process.pid + ".tmp";
  writeFileSync(tmp, bytes);
  renameSync(tmp, path);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(packs, { recursive: true });
  const packing = process.argv[2] === "--pack";
  const sources = JSON.parse(readFileSync(new URL("./project-sources.json", import.meta.url), "utf8"));
  const ids = packing ? process.argv.slice(3) : Object.keys(sources);
  for (const id of ids) {
    if (!/^[A-Z0-9]+$/.test(id) || !sources[id]?.packed || !manifest[id]?.sha256) throw new Error("Unlisted Bible pack: " + id);
    const to = join(packs, id + ".pack");
    const data = packing ? pack(BOOKS.map((b) => readFileSync(bookFile(id, b)))) : readFileSync(to);
    const files = unpack(data, manifest[id].sha256);
    if (packing) writeChanged(to, data);
    else {
      mkdirSync(join(root, id), { recursive: true });
      files.forEach((bytes, i) => writeChanged(bookFile(id, BOOKS[i]), bytes));
    }
  }
  console.log(packing ? "Packed" : "Verified and unpacked", ids.length, "Bibles");
}
