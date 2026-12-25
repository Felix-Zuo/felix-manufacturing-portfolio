import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

// Prepack the existing renders. Limit parallel work on local preview machines.
sharp.concurrency(1);
const dir = join(process.cwd(), "public", "portfolio", "folio");

// Use the same light and camera position as the tour. Jumping straight to
// the contact sheet should never require decoding five 1080p photos.
const film = join(dir, "factory-film-75");
for (let i = 0; i < 5; i++) {
  await sharp(join(film, "stop-" + i + ".webp"))
    .resize(320).webp({quality: 82, effort: 3})
    .toFile(join(film, "rail-" + i + ".webp"));
}

function writeStrip(name, pictures) {
  // Offsets are little-endian. Each frame starts with its original frame ID.
  const offsets = Buffer.alloc(4 * (pictures.length + 1));
  let tail = offsets.length;
  for (const [i, frame] of pictures.entries()) {
    offsets.writeUInt32LE(tail, i * 4);
    tail += frame.length;
  }
  offsets.writeUInt32LE(tail, pictures.length * 4);
  writeFileSync(join(dir, name + ".frames"), Buffer.concat([offsets, ...pictures], tail));
}

for (const [kind, count] of [["orbit", 91], ["motion", 76]]) {
  const folder = "hub-" + kind;
  const order = [0, count - 1];
  // A sparse first pass gives slow connections both endpoints and intermediate poses.
  for (const step of [8, 4, 2, 1]) {
    for (let n = step; n < count - 1; n += step) if (!order.includes(n)) order.push(n);
  }
  const full = [], light = [];
  for (const n of order) {
    const frame = readFileSync(join(dir, folder, "hub-" + String(n).padStart(3, "0") + ".webp"));
    if (frame.toString("ascii", 8, 12) !== "WEBP") throw Error("Unexpected frame " + n);
    const id = Buffer.from([n]);
    full.push(Buffer.concat([id, frame]));
    // The shared poses must match the adjacent hero and resting plate byte for byte.
    const compact = n === 0 || n === count - 1 ? frame :
      await sharp(frame).resize(640).webp({quality:76, alphaQuality:88, effort:3}).toBuffer();
    light.push(Buffer.concat([id, compact]));
  }
  writeStrip(folder, full);
  writeStrip(folder + "-lite", light);
}
