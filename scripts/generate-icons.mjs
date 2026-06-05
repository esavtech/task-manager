// Генерирует PNG-иконки для PWA/Android из public/favicon.svg.
// Запуск: npm run icons
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "public", "favicon.svg");
const OUT = path.join(ROOT, "public", "icons");

const TARGETS = [
  { name: "icon-192.png", size: 192, maskable: false },
  { name: "icon-512.png", size: 512, maskable: false },
  { name: "icon-maskable-512.png", size: 512, maskable: true },
];

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const svg = await fs.readFile(SRC);

  for (const t of TARGETS) {
    const padding = t.maskable ? Math.round(t.size * 0.1) : 0;
    const inner = t.size - padding * 2;

    const rendered = await sharp(svg, { density: 512 })
      .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    const canvas = sharp({
      create: {
        width: t.size,
        height: t.size,
        channels: 4,
        background: t.maskable ? { r: 124, g: 106, b: 156, alpha: 1 } : { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: rendered, left: padding, top: padding }])
      .png();

    await canvas.toFile(path.join(OUT, t.name));
    console.log(`✓ ${t.name} (${t.size}x${t.size})`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
