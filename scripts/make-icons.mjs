// Tạo icon PNG từ một hình SVG duy nhất: npm run icons
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const svg = (scale, radius) => {
  const s = 512 * scale;
  const o = (512 - s) / 2;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
    <rect width="512" height="512" rx="${radius}" fill="#2370cd"/>
    <g transform="translate(${o} ${o}) scale(${s / 24})" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="2" width="6" height="13" rx="3" fill="#fff"/>
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>
    </g></svg>`);
};

const out = new URL("../public/icons/", import.meta.url);
await mkdir(out, { recursive: true });
const make = (name, size, scale, radius) =>
  sharp(svg(scale, radius)).resize(size, size).png().toFile(decodeURIComponent(new URL(name, out).pathname).replace(/^\/([A-Z]:)/, "$1"));

await Promise.all([
  make("icon-192.png", 192, 0.6, 112),
  make("icon-512.png", 512, 0.6, 112),
  make("icon-maskable-512.png", 512, 0.48, 0),
  make("apple-touch-icon.png", 180, 0.56, 0),
]);
