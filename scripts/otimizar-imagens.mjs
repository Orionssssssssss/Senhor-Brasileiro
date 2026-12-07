// Otimização local: Chrome canvas converte as fotos reais para WebP sem alterar os originais.
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { resolve, basename, extname, join } from "node:path";

const root = resolve(import.meta.dirname, "..");
const sourceDir = join(root, "assets", "img");
const names = [
  "vicentao.jpg", "vicentao-detalhe.jpg", "fenomeno.jpg", "combo-cheeseburger.png",
  "combo-classicao.jpg", "batata-suprema.jpg", "chicken-salada.png", "suco-maracuja.jpeg",
  "pudim.png", "ojuara.png", "nuggets.jpg", "coca-ks.jpeg", "agua-mac.png"
];
const chromePaths = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  process.env.LOCALAPPDATA + "/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"
];
const executablePath = chromePaths.find(path => path && existsSync(path));
if (!executablePath) throw new Error("Chrome/Edge não encontrado.");

const browser = await chromium.launch({ executablePath, headless: true });
const page = await browser.newPage();
let before = 0;
let after = 0;
try {
  for (const name of names) {
    const source = join(sourceDir, name);
    const input = await readFile(source);
    before += input.length;
    const data = await page.evaluate(async ({ base64, type }) => {
      const image = new Image();
      image.src = `data:${type};base64,${base64}`;
      await image.decode();
      const scale = Math.min(1, 900 / image.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/webp", 0.84).split(",")[1];
    }, { base64: input.toString("base64"), type: name.endsWith(".png") ? "image/png" : "image/jpeg" });
    const output = Buffer.from(data, "base64");
    const targetName = `${basename(name, extname(name))}.webp`;
    await writeFile(join(sourceDir, targetName), output);
    after += output.length;
    console.log(`${name} → ${targetName}: ${(input.length / 1024).toFixed(0)} KB → ${(output.length / 1024).toFixed(0)} KB`);
  }
} finally {
  await browser.close();
}
console.log(`Total: ${(before / 1024 / 1024).toFixed(2)} MB → ${(after / 1024 / 1024).toFixed(2)} MB`);
