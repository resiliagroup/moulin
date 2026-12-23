#!/usr/bin/env node
/** Turn x-kit/images/*.jpg.b64 back into JPEG. Safe to run twice. */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const images = join(dirname(fileURLToPath(import.meta.url)), "images");
for (const name of readdirSync(images)) {
  if (!name.endsWith(".jpg.b64")) continue;
  const dest = join(images, name.slice(0, -4));
  const b64 = readFileSync(join(images, name), "utf8").replace(/\s+/g, "");
  writeFileSync(dest, Buffer.from(b64, "base64"));
  console.log(dest);
}
