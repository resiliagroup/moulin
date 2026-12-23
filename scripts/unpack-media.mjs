#!/usr/bin/env node
/** Write public images from media/chunks and any real media/*.b64. */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const media = join(root, "media");
const pub = join(root, "public");
mkdirSync(pub, { recursive: true });

function writeJpeg(name, b64) {
  const clean = b64.replace(/\s+/g, "");
  if (clean.length < 1000) return;
  const buf = Buffer.from(clean, "base64");
  if (buf.length < 1000) return;
  writeFileSync(join(pub, name), buf);
}

const chunksRoot = join(media, "chunks");
if (existsSync(chunksRoot)) {
  for (const name of readdirSync(chunksRoot)) {
    const dir = join(chunksRoot, name);
    if (!statSync(dir).isDirectory()) continue;
    const parts = readdirSync(dir)
      .filter((part) => /^\d+$/.test(part))
      .sort();
    if (!parts.length) continue;
    const b64 = parts.map((part) => readFileSync(join(dir, part), "utf8")).join("");
    writeJpeg(name, b64);
  }
}

let names = [];
try {
  names = readdirSync(media);
} catch {
  names = [];
}
for (const name of names) {
  if (!name.endsWith(".b64")) continue;
  const destName = name.slice(0, -4);
  if (existsSync(join(pub, destName))) continue;
  writeJpeg(destName, readFileSync(join(media, name), "utf8"));
}
