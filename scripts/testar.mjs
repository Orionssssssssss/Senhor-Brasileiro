// Regressão funcional do site estático. Uso: node scripts/testar.mjs [url]
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";

const url = process.argv[2] || "http://localhost:4600";
const root = resolve(import.meta.dirname, "..");
const outputDir = join(root, "verificacao");
await mkdir(outputDir, { recursive: true });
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
const results = [];
const expected = {
  burgers: ["R$ 38,90", "R$ 29,90", "R$ 20,90", "R$ 34,90"],
  combos: ["R$ 52,90", "R$ 34,90", "R$ 38,90", "R$ 42,90"],
  porcoes: ["R$ 22,90", "R$ 16,90"],
  bebidas: ["R$ 6,00", "R$ 5,00", "R$ 8,00", "R$ 14,00"]
};

function record(viewport, test, ok, detail = "") {
  results.push({ viewport, test, ok, detail });
  console.log(`${ok ? "OK" : "FALHA"} [${viewport}] ${test}${detail ? ` — ${detail}` : ""}`);
}

async function checkViewport(name, width, height, reducedMotion = "no-preference") {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await context.newPage();
  const errors = [];
  const failedRequests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("requestfailed", request => failedRequests.push(`${request.url()} — ${request.failure()?.errorText}`));
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(250);

  record(name, "título", (await page.title()).includes("Sr. Brasileiro"));
  const ids = await page.evaluate(() => [...document.querySelectorAll("[id]")].map(el => el.id));
  record(name, "IDs únicos", new Set(ids).size === ids.length);
  const linksOk = await page.evaluate(() => [...document.querySelectorAll("a[target='_blank']")].every(a => a.rel.includes("noopener") && a.rel.includes("noreferrer")));
  record(name, "links externos protegidos", linksOk);
  const orderLinks = await page.evaluate(() => [...document.querySelectorAll("a[href*='cardapioweb']")].every(a => a.href === "https://balcao.cardapioweb.com/sr_brasileiro"));
  record(name, "CTAs usam loja oficial", orderLinks);

  if (reducedMotion === "reduce") {
    const reduced = await page.evaluate(() => ({
      hero: document.querySelector(".burgers-stage").style.getPropertyValue("--progress"),
      oldSceneRemoved: !document.querySelector(".vicentao-scroll"),
      menuCutouts: [...document.querySelectorAll("#menu-grid .menu-photo")].every(el => getComputedStyle(el).backgroundColor === "rgba(0, 0, 0, 0)"),
      animations: document.getAnimations().length
    }));
    record(name, "Hero estático", reduced.hero === "1", reduced.hero);
    record(name, "cena antiga removida", reduced.oldSceneRemoved);
    record(name, "cards sem caixas duras", reduced.menuCutouts);
    record(name, "sem animações ativas", reduced.animations === 0, String(reduced.animations));
    await page.screenshot({ path: join(outputDir, `reduzido-${name}.png`), fullPage: true });
  } else {
    const start = Number(await page.locator(".burgers-stage").evaluate(el => el.style.getPropertyValue("--progress")));
    await page.evaluate(() => scrollTo(0, 160));
    await page.waitForTimeout(80);
    const moved = Number(await page.locator(".burgers-stage").evaluate(el => el.style.getPropertyValue("--progress")));
    record(name, "scrub do Hero", moved > start, `${start} → ${moved}`);
    if (name === "390") {
      record(name, "leque inicia aberto", Math.abs(start) < 0.01, String(start));
      await page.evaluate(() => scrollTo(0, 160));
      const mobileStart = Number(await page.locator(".burgers-stage").evaluate(el => el.style.getPropertyValue("--progress")));
      await page.evaluate(() => {
        Object.defineProperty(window, "innerHeight", { configurable: true, value: 760 });
        window.dispatchEvent(new Event("resize"));
      });
      await page.waitForTimeout(80);
      const afterBrowserBar = Number(await page.locator(".burgers-stage").evaluate(el => el.style.getPropertyValue("--progress")));
      record(name, "scrub estável com barra móvel", Math.abs(afterBrowserBar - mobileStart) < 0.01, `${mobileStart} → ${afterBrowserBar}`);
      await page.evaluate(() => scrollTo(0, 280));
      await page.waitForTimeout(80);
      const mobileEnd = Number(await page.locator(".burgers-stage").evaluate(el => el.style.getPropertyValue("--progress")));
      record(name, "scrub mobile progressivo", mobileStart > 0 && mobileStart < 1 && mobileEnd > mobileStart && mobileEnd < 1, `${mobileStart} → ${mobileEnd}`);
    }
    await page.evaluate(() => scrollTo(0, 0));

    for (const [category, prices] of Object.entries(expected)) {
      await page.locator(`[data-category='${category}']`).click();
      const actual = await page.locator("#menu-grid .menu-card__foot strong").allTextContents();
      record(name, `preços ${category}`, JSON.stringify(actual) === JSON.stringify(prices), actual.join(", "));
      record(name, `quantidade ${category}`, await page.locator("#menu-grid .menu-card").count() === prices.length);
    }
    await page.locator("[data-category='burgers']").click();
    await page.locator("[data-category='burgers']").focus();
    await page.keyboard.press("ArrowRight");
    record(name, "teclado nas abas", await page.locator("[data-category='combos']").getAttribute("aria-selected") === "true");

    if (width < 1024) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator(".nav__toggle").click();
      record(name, "menu móvel abre", await page.locator(".mobile-menu").isVisible());
      record(name, "ARIA do menu", await page.locator(".nav__toggle").getAttribute("aria-expanded") === "true");
      await page.keyboard.press("Escape");
      record(name, "Escape fecha menu", !(await page.locator(".mobile-menu").isVisible()));
      record(name, "foco retorna ao botão", await page.locator(".nav__toggle").evaluate(el => el === document.activeElement));
    }

    record(name, "cena do Vicentão removida", await page.locator(".vicentao-scroll").count() === 0);
    record(name, "logo transparente nova", await page.locator(".brand img").getAttribute("src") === "assets/img/logo-neon.webp");
    record(name, "visita usa recorte", (await page.locator(".visit-photo > img").getAttribute("src")) === "assets/img/combo-recorte.webp");
  }

  const heightTotal = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < heightTotal; y += Math.round(height * 0.75)) {
    await page.evaluate(next => scrollTo(0, next), y);
    await page.waitForTimeout(20);
  }
  await page.waitForTimeout(250);
  const broken = await page.evaluate(() => [...document.images].filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src));
  record(name, "imagens íntegras", broken.length === 0, broken.join(", "));
  const overflow = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: innerWidth }));
  record(name, "sem overflow horizontal", overflow.content <= overflow.viewport + 1, `${overflow.content}/${overflow.viewport}`);
  const status = await page.locator("[data-open-status]").innerText();
  record(name, "horário calculado", !status.includes("Consultando"), status.trim());
  record(name, "console limpo", errors.length === 0, errors.join(" | "));
  record(name, "requisições locais íntegras", failedRequests.filter(item => item.includes("localhost")).length === 0, failedRequests.join(" | "));
  await context.close();
}

try {
  await checkViewport("1440", 1440, 900);
  await checkViewport("1024", 1024, 768);
  await checkViewport("768", 768, 1024);
  await checkViewport("390", 390, 844);
  await checkViewport("320", 320, 700);
  await checkViewport("desktop", 1440, 900, "reduce");
  await checkViewport("celular", 390, 844, "reduce");
} finally {
  await browser.close();
}

const failures = results.filter(result => !result.ok);
const report = [
  "# Regressão funcional", "", `URL: ${url}`, `Data: ${new Date().toLocaleString("pt-BR")}`, "",
  `Testes: ${results.length}`, `Falhas: ${failures.length}`, "",
  ...results.map(result => `- ${result.ok ? "✅" : "❌"} **${result.viewport} — ${result.test}**${result.detail ? `: ${result.detail}` : ""}`)
].join("\n");
await writeFile(join(outputDir, "REGRESSAO.md"), report);
await writeFile(join(outputDir, "regressao.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length} testes, ${failures.length} falhas. Relatório: verificacao/REGRESSAO.md`);
if (failures.length) process.exitCode = 1;
