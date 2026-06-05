// Готовит assets/icon-only.png (1024) для @capacitor/assets из public/favicon.svg.
// Запуск: npm run assets:prepare
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "public", "favicon.svg");
const ASSETS = path.join(ROOT, "assets");

async function main() {
  await fs.mkdir(ASSETS, { recursive: true });
  const svg = await fs.readFile(SRC);

  // Foreground (logo only, transparent bg) for adaptive icon
  const fg = await sharp(svg, { density: 1024 })
    .resize(820, 820, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({
      top: 102,
      bottom: 102,
      left: 102,
      right: 102,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
  await fs.writeFile(path.join(ASSETS, "icon-only.png"), fg);

  // Background (solid color for adaptive icon)
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: { r: 124, g: 106, b: 156, alpha: 1 },
    },
  })
    .png()
    .toFile(path.join(ASSETS, "icon-background.png"));

  // Foreground used by capacitor/assets as the inner logo for adaptive icon
  await fs.writeFile(path.join(ASSETS, "icon-foreground.png"), fg);

  // Splash (icon centered on background)
  const splashCanvas = sharp({
    create: {
      width: 2732,
      height: 2732,
      channels: 4,
      background: { r: 26, g: 24, b: 32, alpha: 1 },
    },
  });
  const splashLogo = await sharp(svg, { density: 2048 })
    .resize(900, 900, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await splashCanvas
    .composite([{ input: splashLogo, gravity: "center" }])
    .png()
    .toFile(path.join(ASSETS, "splash.png"));

  // Dark splash variant
  const splashDark = sharp({
    create: {
      width: 2732,
      height: 2732,
      channels: 4,
      background: { r: 26, g: 24, b: 32, alpha: 1 },
    },
  });
  await splashDark
    .composite([{ input: splashLogo, gravity: "center" }])
    .png()
    .toFile(path.join(ASSETS, "splash-dark.png"));

  console.log("✓ assets/ ready (icon-only, icon-background, icon-foreground, splash, splash-dark)");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
