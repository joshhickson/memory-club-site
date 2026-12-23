// Saves pictures of the site in the screenshots folder, at phone, tablet and laptop widths, light and dark,
// plus each printable as it prints. To take only some, add words from their names:
//   node scripts/screenshots.mjs home print
import fs from "node:fs";
import { pages, serve, openBrowser, pool } from "./browser.mjs";

fs.mkdirSync("screenshots", { recursive: true });
const server = await serve();
const browser = await openBrowser();
const name = (p) => p.replace(/^\/|\/$/g, "").replaceAll("/", "_") || "home";
const jobs = [];
const only = process.argv.slice(2);
const add = (file, job) => { if (!only.length || only.some((w) => file.includes(w))) jobs.push(job); };
for (const [size, width, height] of [["phone", 320, 720], ["tablet", 768, 1024], ["laptop", 1280, 800]]) {
  for (const colorScheme of ["light", "dark"]) {
    for (const p of pages) add(`${name(p)}-${size}-${colorScheme}`, async () => {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.addInitScript((theme) => localStorage.setItem("theme", theme), colorScheme);
      await page.goto(server.at(p));
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `screenshots/${name(p)}-${size}-${colorScheme}.png`, fullPage: true });
      await page.close();
    });
  }
}
for (const p of pages.filter((p) => /^\/templates\/(?!sources\/)./.test(p))) add(`print-${name(p)}`, async () => {
  const viewport = p.includes("spacing-tracker") ? { width: 960, height: 720 } : { width: 720, height: 960 };
  const page = await browser.newPage({ viewport });
  await page.goto(server.at(p));
  await page.emulateMedia({ media: "print" });
  await page.screenshot({ path: `screenshots/print-${name(p)}.png` });
  await page.pdf({ path: `screenshots/print-${name(p)}.pdf`, preferCSSPageSize: true });
  await page.close();
});
await pool(jobs);
await browser.close();
server.close();
console.log(`Saved ${jobs.length} pictures in the screenshots folder.`);
