// Checks the built site. Run it with: npm run check
import fs from "node:fs";
import { createRequire } from "node:module";
import { club, files, pages, serve, openBrowser, pool } from "./browser.mjs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);
const read = (f) => fs.readFileSync(`_site/${f}`, "utf8");
const fileOf = (p) => p.slice(1) + (p.endsWith("/") ? "index.html" : "");

// ---- 1. Links, labels and words ----
const BANNED = [/guaranteed a\b/i, /easily memoriz/i, /photographic memory/i, /all research shows/i, /professors will have to change/i];
const TRACKERS = /google-analytics|googletagmanager|gtag\(|plausible|fathom|matomo|hotjar|facebook\.net|document\.cookie|localStorage|sessionStorage|sendBeacon/i;
const ids = Object.fromEntries(pages.map((p) => [p, new Set([...read(fileOf(p)).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
let links = 0;
for (const p of pages) {
  const html = read(fileOf(p));
  for (const [, tag, attr, raw] of html.matchAll(/<(\w+)[^>]*?\s(href|src)="([^"]*)"/g)) {
    links++;
    const href = raw.replaceAll("&amp;", "&");
    if (href.startsWith("mailto:")) continue;
    if (/^https?:/.test(href)) {
      const ownAddress = club.address && href.startsWith(club.address);
      if (tag !== "a" && !ownAddress) fail(p, `loads something from another site: ${href}`);
      continue;
    }
    const url = new URL(href, `http://x${club.pathPrefix}${p.slice(1)}`);
    if (!url.pathname.startsWith(club.pathPrefix)) { fail(p, `link misses the site's address: ${href}`); continue; }
    const target = `/${decodeURIComponent(url.pathname.slice(club.pathPrefix.length))}`;
    if (!files.includes(fileOf(target))) fail(p, `broken link: ${href}`);
    else if (url.hash && !ids[target]?.has(decodeURIComponent(url.hash.slice(1)))) fail(p, `link to a missing section: ${href}`);
  }
  const all = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(all.filter((x, i) => all.indexOf(x) !== i))) fail(p, `two parts share the name "${id}"`);
  for (const [, inside] of html.matchAll(/<(?:nav|ul|ol)\b[^>]*>([\s\S]*?)<\/(?:nav|ul|ol)>/g)) {
    if (!inside.replace(/<[^>]+>/g, "").trim()) fail(p, "a menu or list is empty");
  }
  const title = html.match(/<title>([^<]*)/)[1];
  if (!title.includes(club.fullName)) fail(p, `the page title doesn't include "${club.fullName}"`);
  if (!html.includes(club.disclaimer)) fail(p, "the disclaimer is missing");
  if (/name="robots" content="noindex/.test(html) === club.launched) fail(p, "the search engine setting doesn't match \"launched\"");
}
for (const f of files.filter((f) => /\.(html|css|js|svg|txt)$/.test(f))) {
  const text = read(f);
  for (const b of BANNED) if (b.test(text)) fail(f, `banned phrase: ${b.source}`);
  // The light and dark switch may remember a visitor's choice in their own browser. Nothing else may store anything.
  if (TRACKERS.test(f === "assets/theme.js" ? text.replaceAll(/localStorage\.(get|set)Item\("theme"/g, "") : text)) fail(f, `looks like a tracker or stored data: ${text.match(TRACKERS)[0]}`);
  if (f.endsWith(".css") && /url\(["']?(https?:)?\/\//.test(text)) fail(f, "loads something from another site");
}

// ---- 2. Every page in a real browser: accessibility, width, outside requests ----
const server = await serve();
const browser = await openBrowser();
const views = [
  { name: "phone, light", width: 320, height: 720, colorScheme: "light" },
  { name: "phone, dark", width: 320, height: 720, colorScheme: "dark" },
  { name: "laptop, light", width: 1280, height: 800, colorScheme: "light" },
  { name: "laptop, dark", width: 1280, height: 800, colorScheme: "dark" },
];
let runs = 0;
await pool(views.flatMap(({ name, width, height, colorScheme }) => pages.map((p) => async () => {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  await ctx.addInitScript((theme) => localStorage.setItem("theme", theme), colorScheme);
  const page = await ctx.newPage();
  const where = `${p} (${name})`;
  page.on("request", (r) => { if (!r.url().startsWith(server.origin)) fail(where, `outside request: ${r.url()}`); });
  page.on("response", (r) => { if (r.status() >= 400) fail(where, `failed to load: ${r.url()}`); });
  page.on("pageerror", (e) => fail(where, `script error: ${e.message}`));
  await page.goto(server.at(p));
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(where, "scrolls sideways");
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => (await axe.run(document, {
    runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
  })).violations.map((v) => `${v.id}: ${v.help} [${v.nodes.slice(0, 3).map((n) => n.target).join("; ")}]`));
  for (const v of violations) fail(where, v);
  if ((await ctx.cookies()).length) fail(where, "sets a cookie");
  runs++;
  await ctx.close();
})));

// The switch: light at first even on a dark device, then dark, remembered on the next page.
{
  const ctx = await browser.newContext({ colorScheme: "dark" });
  const page = await ctx.newPage();
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  await page.goto(server.at("/"));
  if (await theme() !== "light") fail("light and dark switch", "a new visitor doesn't start with light colors");
  await page.click(".theme");
  await page.goto(server.at("/about/"));
  if (await theme() !== "dark") fail("light and dark switch", "the choice isn't remembered on the next page");
  await page.emulateMedia({ media: "print" });
  if (await page.evaluate(() => getComputedStyle(document.body).backgroundColor) !== "rgb(255, 255, 255)") fail("light and dark switch", "dark pages don't print on white");
  await ctx.close();
}

// ---- 3. Printables fit one Letter page ----
const sheets = pages.filter((p) => /^\/templates\/.+/.test(p));
await pool(sheets.map((p) => async () => {
  const page = await browser.newPage();
  await page.goto(server.at(p));
  await page.emulateMedia({ media: "print" });
  // Letter paper minus half-inch margins is 7.5 by 10 inches. The spacing tracker prints sideways.
  const sideways = p.includes("spacing-tracker");
  await page.setViewportSize(sideways ? { width: 960, height: 720 } : { width: 720, height: 960 });
  await page.evaluate(() => document.fonts.ready);
  const cut = await page.evaluate(() => {
    const s = document.querySelector(".sheet"), box = s.getBoundingClientRect();
    return s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1 ||
      [...s.querySelectorAll("*")].some((e) => { const r = e.getBoundingClientRect(); return r.bottom > box.bottom + 1 || r.right > box.right + 1; });
  });
  if (cut) fail(p, "part of the sheet is cut off when printed");
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
  const count = (pdf.match(/\/Type\s*\/Page\b/g) ?? []).length;
  if (count !== 1) fail(p, `prints on ${count} pages, not 1`);
  if (!(sideways ? /\/MediaBox\s*\[0 0 792 612\]/ : /\/MediaBox\s*\[0 0 612 792\]/).test(pdf)) fail(p, "isn't US Letter size");
  await page.close();
}));

await browser.close();
server.close();

console.log(`Checked ${pages.length} pages, ${links} links, ${runs} accessibility runs and ${sheets.length} printables.`);
if (problems.length) {
  console.error(`\n${problems.length} problems:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log("No problems found.");
