// Spike driver: inject a ResumeData JSON into the render-template route
// and print one A4 PDF per template layout with Chromium.
// Usage: node scripts/render-resume.mjs <data.json> <outDir> <baseUrl> <namePrefix>
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const [dataPath, outDir, baseUrl, prefix] = process.argv.slice(2);
const data = JSON.parse(readFileSync(dataPath, "utf8"));
mkdirSync(outDir, { recursive: true });

const layouts = [
  "classic",
  "modern",
  "left-right",
  "timeline",
  "minimalist",
  "elegant",
  "creative",
  "editorial",
  "swiss",
];

const executablePath = process.env.MAGIC_CHROME_PATH || undefined;
const browser = await chromium.launch({ executablePath });
for (const layout of layouts) {
  const context = await browser.newContext({
    viewport: { width: 900, height: 1200 },
  });
  await context.addCookies([
    { name: "NEXT_LOCALE", value: "en", url: baseUrl },
  ]);
  const page = await context.newPage();
  await page.addInitScript((d) => {
    window.__RESUME_DATA__ = d;
  }, data);
  await page.goto(`${baseUrl}/app/render-template/${layout}?locale=en`, {
    waitUntil: "networkidle",
    timeout: 60000,
  });
  await page.waitForSelector('[data-render-ready="1"]', { timeout: 20000 });
  const out = path.join(outDir, `${prefix}_magic-${layout}.pdf`);
  await page.pdf({ path: out, format: "A4", printBackground: true });
  console.log("done", layout, out);
  await context.close();
}
await browser.close();
