// Recorta somente margens transparentes dos assets autorizados e exporta WebP leve.
import { chromium } from "playwright-core";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..", "..");
const target = resolve(import.meta.dirname, "..", "assets", "img");
const files = [
  ["Banco de imagens/Indetidade visual/Logo Sr. Brasileiro® Neon Transparente.png", "logo-neon.webp", 560, false],
  ["Banco de imagens/Produtos/Imagem do ChatGPT 6 de dez. de 2026, 20_49_47.png", "combo-recorte.webp", 1100, false],
  ["Banco de imagens/Imagens necessarias/Imagem do ChatGPT 6 de dez. de 2026, 17_42_15.png", "bacon-recorte.webp", 900, true],
  ["Banco de imagens/Imagens necessarias/Imagem do ChatGPT 6 de dez. de 2026, 17_43_09.png", "salada-recorte.webp", 900, true],
  ["Banco de imagens/Imagens necessarias/Imagem do ChatGPT 6 de dez. de 2026, 17_43_25.png", "frango-recorte.webp", 900, true]
];
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
const page = await browser.newPage();
try {
  for (const [source, name, max, trim] of files) {
    const input = await readFile(join(root, source));
    const data = await page.evaluate(async ({ base64, max, trim }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      let x = 0, y = 0, w = image.naturalWidth, h = image.naturalHeight;
      if (trim) {
        const probe = document.createElement("canvas");
        probe.width = w; probe.height = h;
        const ctx = probe.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, 0, w, h).data;
        let left = w, right = 0, top = h, bottom = 0;
        for (let py = 0; py < h; py++) {
          for (let px = 0; px < w; px++) {
            if (pixels[(py * w + px) * 4 + 3] > 24) {
              left = Math.min(left, px); right = Math.max(right, px);
              top = Math.min(top, py); bottom = Math.max(bottom, py);
            }
          }
        }
        x = Math.max(0, left - 8); y = Math.max(0, top - 8);
        w = Math.min(image.naturalWidth - x, right - left + 17);
        h = Math.min(image.naturalHeight - y, bottom - top + 17);
      }
      const scale = Math.min(1, max / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
      canvas.getContext("2d").drawImage(image, x, y, w, h, 0, 0, canvas.width, canvas.height);
      return { data: canvas.toDataURL("image/webp", .86).split(",")[1], width: canvas.width, height: canvas.height };
    }, { base64: input.toString("base64"), max, trim });
    const output = Buffer.from(data.data, "base64");
    await writeFile(join(target, name), output);
    console.log(`${name}: ${data.width}x${data.height}, ${(output.length / 1024).toFixed(0)} KB`);
  }
} finally { await browser.close(); }
