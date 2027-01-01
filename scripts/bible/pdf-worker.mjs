// PDF.js is loaded only in the original-page reader. Host the matching worker
// on ScriptureID so no chapter data or requests need to leave the site.
import { mkdirSync, copyFileSync, cpSync } from "node:fs";
mkdirSync("public/pdfjs", { recursive: true });
copyFileSync("node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", "public/pdfjs/pdf.worker.min.mjs");
copyFileSync("node_modules/pdfjs-dist/LICENSE", "public/pdfjs/LICENSE.txt");
// Serve the image decoders and their licences alongside the matching worker.
cpSync("node_modules/pdfjs-dist/wasm", "public/pdfjs/wasm", { recursive: true });
