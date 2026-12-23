#!/usr/bin/env node
/** Write public images from media/*.b64 so Git can store them as text. */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const media = join(root, "media");
const pub = join(root, "public");
mkdirSync(pub, { recursive: true });

let names = [];
try {
  names = readdirSync(media);
} catch {
  names = [];
}

for (const name of names) {
  if (!name.endsWith(".b64")) continue;
  const dest = join(pub, name.slice(0, -4));
  if (existsSync(dest)) continue;
  const b64 = readFileSync(join(media, name), "utf8").replace(/\s+/g, "");
  writeFileSync(join(pub, name.slice(0, -4)), Buffer.from(b64, "base64"));
}
