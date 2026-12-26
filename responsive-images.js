const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

// Keep originals for high-density screens. Only resize from the source,
// and encode the resized pixels losslessly to preserve small lettering.
module.exports = async function responsive(src, sizes) {
  const input = path.join("src/assets", src);
  const original = await fs.stat(input);
  const { width } = await sharp(input).metadata();
  const candidates = [];
  for (const w of [400, 640, 800, 1024, 1280, 1600, 2048, 2560]) {
    if (w > width * 0.85) break;
    const url = "/responsive" + src.replace(/\.webp$/, "-" + w + ".webp");
    const file = path.join(this.eleventy.directories.output, url);
    const cached = await fs.stat(file).catch(() => null);
    if (!cached || cached.mtimeMs < original.mtimeMs) {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await sharp(input).resize(w).webp({ lossless: true, effort: 2 }).toFile(file);
    }
    if ((await fs.stat(file)).size >= original.size) {
      await fs.unlink(file);
      break;
    }
    candidates.push(url + " " + w + "w");
  }
  if (!candidates.length) return "";
  candidates.push(src + " " + width + "w");
  return `srcset="${candidates.join(", ")}" sizes="${sizes}"`;
};
