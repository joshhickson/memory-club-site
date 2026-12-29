// Checks the built site. Run it with: npm run check
import fs from "node:fs";
import { createRequire } from "node:module";
import { club, files, pages, moved, serve, openBrowser, pool } from "./browser.mjs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);
const read = (f) => fs.readFileSync(`_site/${f}`, "utf8");
const fileOf = (p) => p.slice(1) + (p.endsWith("/") ? "index.html" : "");

// ---- 1. Links, labels and words ----
const BANNED = [/guaranteed a\b/i, /easily memoriz/i, /photographic memory/i, /all research shows/i, /professors will have to change/i,
  /proven to raise grades/i, /scientifically proven system/i, /doubles? your memory/i, /remember it for months/i, /\b50% better/i, /20 (to|–|-) ?30% better/i];
const TRACKERS = /google-analytics|googletagmanager|gtag\(|plausible|fathom|matomo|hotjar|facebook\.net|document\.cookie|localStorage|sessionStorage|sendBeacon/i;
const ids = Object.fromEntries([...pages, ...moved].map((p) => [p, new Set([...read(fileOf(p)).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
let links = 0;
for (const p of [...pages, ...moved]) {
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
    else if (target !== p && moved.includes(target)) fail(p, `link to an old address: ${href}`);
    else if (url.hash && !ids[target]?.has(decodeURIComponent(url.hash.slice(1)))) fail(p, `link to a missing section: ${href}`);
  }
  const all = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(all.filter((x, i) => all.indexOf(x) !== i))) fail(p, `two parts share the name "${id}"`);
  for (const [, inside] of html.matchAll(/<(?:nav|ul|ol)\b[^>]*>([\s\S]*?)<\/(?:nav|ul|ol)>/g)) {
    if (!inside.replace(/<[^>]+>/g, "").trim()) fail(p, "a menu or list is empty");
  }
  const title = html.match(/<title>([^<]*)/)[1];
  if (!title.includes(club.name)) fail(p, `the page title doesn't include "${club.name}"`);
  if (!html.includes(club.disclaimer)) fail(p, "the disclaimer is missing");
  if (/name="robots" content="noindex/.test(html) === club.launched) fail(p, "the search engine setting doesn't match \"launched\"");
}
for (const f of files.filter((f) => /\.(html|css|js|svg|txt)$/.test(f))) {
  const text = read(f);
  for (const b of BANNED) if (b.test(text)) fail(f, `banned phrase: ${b.source}`);
  // The site is for anyone. The college's label is only for a local club that has declared itself: on that club's own page,
  // and on the old addresses that lead to it.
  if (/interest group/i.test(text) && !(club.club_label && (f.startsWith("clubs/") || moved.some((p) => fileOf(p) === f)))) fail(f, "says “Interest Group”");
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

// The header: the light and dark button is never alone on a line, and above 352 pixels everything is on one line.
await pool(pages.filter((p) => /^\/([\w-]+\/)?$/.test(p)).map((p) => async () => {
  const page = await browser.newPage();
  await page.goto(server.at(p));
  await page.evaluate(() => document.fonts.ready);
  const bad = [];
  for (let width = 320; width <= 1440; width += 10) {
    await page.setViewportSize({ width, height: 700 });
    const ok = await page.evaluate(() => {
      const line = (css) => { const r = document.querySelector(css).getBoundingClientRect(); return r.height ? r : null; };
      const share = (a, b) => a && b && a.top < b.bottom && b.top < a.bottom;
      const button = line(".theme"), menu = line(".menu summary") ?? line(".nav");
      return share(button, menu) && (innerWidth <= 352 || share(button, line(".brand")));
    });
    if (!ok) bad.push(width);
  }
  if (bad.length) fail(p, `the header wraps badly between ${bad[0]} and ${bad.at(-1)} pixels wide`);
  await page.close();
}));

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

// Old addresses still lead somewhere, with JavaScript off too. The club's printed flyer has a code that opens /join/.
for (const p of ["/join/", "/meetings/"]) if (!moved.includes(p)) fail(p, "this old address doesn't lead to the page that replaced it");
await pool(moved.map((p) => async () => {
  const [, to] = /http-equiv="refresh" content="0; url=([^"]*)"/.exec(read(fileOf(p))) ?? [], [address, section] = (to ?? "").split("#");
  const target = `/${address.slice(club.pathPrefix.length)}`;
  if (!pages.includes(target) || (section && !ids[target].has(section))) return fail(p, `leads to a page or section that isn't there: ${to}`);
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(server.at(p));
  await page.waitForURL(server.origin + to, { timeout: 5000 }).catch(() => fail(p, `a visitor ends up at ${page.url()}, not ${to}`));
  await page.close();
}));

// ---- 3. Printables fit one Letter page ----
const sheets = pages.filter((p) => read(fileOf(p)).includes('<article class="sheet'));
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

// ---- 4. Source Mode ----
// Every line's labels are there, and links keep the mode as it is: on pages with sources showing they lead to more of them.
const { parts } = JSON.parse(fs.readFileSync("sources.json", "utf8"));
const addressOf = (line) => `/${line.page.replace(/\/index$/, "")}/`;
// Which page shows a line. A technique's or template's description shows in the list of them. The Exit Ticket isn't in the
// list, because it's for club meetings: the Clubs page links to it.
const listOf = (address) => (address === "/templates/exit-ticket/" ? null : /^\/(techniques|templates)\/(?=.)/.exec(address)?.[0]) ?? "nowhere";
const sourced = Object.groupBy(Object.entries(parts), ([id, line]) => (id.endsWith(".summary") ? listOf(addressOf(line)) : addressOf(line)));
if (!pages.includes("/clubs/") || !read("clubs/index.html").includes("/templates/exit-ticket/")) fail("/clubs/", "there's no link to the Exit Ticket");
const withSources = [...new Set(Object.values(parts).map(addressOf))];
let labels = 0;
const wording = (p) => /<main[\s\S]*<\/main>/.exec(read(fileOf(p)))[0]
  .replace(/<div class="source-mode"[\s\S]*?<\/div>|<section class="note"[\s\S]*?<\/section>|<p class="picture-source">[\s\S]*?<\/p>|<button [^>]*class="src [\s\S]*?<\/button>|<span class="(own|none)">[\s\S]*?<\/span>/g, "")
  .replace(/<[^>]*>/g, " ").replaceAll("&#39;", "'").replace(/\s+/g, " ");
for (const p of withSources) {
  if (!pages.includes(`${p}sources/`)) { fail(p, "has no second address with its sources showing"); continue; }
  if (!read(fileOf(p)).includes('<a class="switch" href="sources/">')) fail(p, "the Source Mode switch is missing");
  if (!read(fileOf(`${p}sources/`)).includes('<a class="switch on" href="../">')) fail(`${p}sources/`, "there is no way to turn Source Mode off");
  if (wording(p) !== wording(`${p}sources/`)) fail(`${p}sources/`, "with its labels taken out, it doesn't say the same words as the page without sources");
}
for (const p of pages) {
  const html = read(fileOf(p)).replace(/<div class="print-only"[\s\S]*?<\/article>/, ""), on = p.endsWith("/sources/"); // one template prints its card twice
  for (const [, href] of html.matchAll(/<a (?!class="switch)[^>]*?href="([^"#]*)[^"]*"/g)) {
    if (!href || /^\w+:/.test(href)) continue;
    const target = `/${new URL(href, `http://x${club.pathPrefix}${p.slice(1)}`).pathname.slice(club.pathPrefix.length)}`;
    if (on && pages.includes(`${target}sources/`)) fail(p, `this link turns Source Mode off: ${href}`);
    if (!on && target.endsWith("/sources/")) fail(p, `this link turns Source Mode on: ${href}`);
  }
  const count = (pattern) => (html.match(pattern) ?? []).length;
  const notes = new Map([...html.matchAll(/<section class="note" id="([^"]+)"[\s\S]*?<\/section>/g)].map((m) => [m[1], m[0]]));
  for (const [, id] of html.matchAll(/<button[^>]* popovertarget="([^"]+)"/g)) if (!/<a href="https?:/.test(notes.get(id) ?? "")) fail(p, `a label opens nothing: ${id}`);
  // Count the labels each line should have: one for each stretch of words with a source of its own, or none, or ours.
  const lines = on ? sourced[p.slice(0, -"sources/".length)] : [];
  const want = (test) => lines.reduce((n, [, line]) => n + new Set(line.links.filter(test).map((l) => (line.kind === "html" ? "picture" : l.Covers))).size, 0);
  const expected = { "source": want((l) => !["memory-club", "missing"].includes(l.Source)), "“Memory Club’s own”": want((l) => l.Source === "memory-club"), "“No source found yet”": want((l) => l.Source === "missing") };
  const found = { "source": count(/<button type="button" class="src /g), "“Memory Club’s own”": count(/<span class="own">/g) - (on ? 1 : 0), "“No source found yet”": count(/<span class="none">/g) - (on ? 1 : 0) }; // one of each is in the box that explains them
  for (const kind in expected) if (found[kind] !== expected[kind]) fail(p, `has ${found[kind]} ${kind} labels, not ${expected[kind]}`);
  labels += found.source;
}

// The longest note on four kinds of page: it opens and closes by keyboard with JavaScript off, stays inside the window,
// and passes the accessibility check while open.
const longest = () => [...document.querySelectorAll(".note")].reduce((a, b) => (b.querySelectorAll("li").length > a.querySelectorAll("li").length ? b : a)).id;
await pool([...views, { name: "tablet, light", width: 768, height: 600, colorScheme: "light" }].flatMap((view) => ["/techniques/link-method/sources/", "/templates/peg-sheet/sources/", "/techniques/sources/", "/evidence/sources/"].filter((p) => pages.includes(p)).map((p) => async () => {
  const where = `${p} (${view.name}, with a note open)`;
  for (const javaScriptEnabled of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: view.width, height: view.height }, reducedMotion: "reduce", javaScriptEnabled });
    if (javaScriptEnabled) await ctx.addInitScript((theme) => localStorage.setItem("theme", theme), view.colorScheme);
    const page = await ctx.newPage();
    await page.goto(server.at(p));
    const note = page.locator(".note:popover-open");
    await page.focus(`button.src[popovertarget="${await page.evaluate(longest)}"]`);
    await page.keyboard.press("Enter");
    if (!(await note.count())) { fail(where, "pressing Enter doesn't open the note"); await ctx.close(); continue; }
    const box = await note.boundingBox();
    if (box.x < 0 || box.y < 0 || box.x + box.width > view.width + 1 || box.y + box.height > view.height + 1 || box.height < 60) fail(where, `the note isn't inside the window: ${JSON.stringify(box)}`);
    if (javaScriptEnabled) {
      await page.addScriptTag({ path: axePath });
      for (const v of await page.evaluate(async () => (await axe.run(".note:popover-open", { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })).violations.map((v) => `${v.id}: ${v.help} [${v.nodes.slice(0, 3).map((n) => n.target).join("; ")}]`))) fail(where, v);
    } else {
      await page.keyboard.press("Tab");
      if (!(await page.locator(".note:popover-open :focus").count())) fail(where, "Tab doesn't move into the note");
      await page.keyboard.press("Escape");
      if (await note.count()) fail(where, "Escape doesn't close the note");
    }
    await ctx.close();
  }
})));

// The outlines of the switch, the notes and the plain labels stand out from what's behind them, in light and dark.
// The accessibility check above only looks at words, so new colors could hide the switch without anyone noticing.
await pool(["light", "dark"].flatMap((theme) => ["/techniques/link-method/", "/techniques/link-method/sources/", "/templates/peg-sheet/sources/"].filter((p) => pages.includes(p)).map((p) => async () => {
  const ctx = await browser.newContext();
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  await page.goto(server.at(p));
  const contrasts = await page.evaluate(() => {
    const light = (color) => { const [r, g, b] = color.match(/[\d.]+/g).map((x) => (x / 255 <= .04045 ? x / 255 / 12.92 : ((x / 255 + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b + .05; };
    const contrast = (a, b) => Math.max(light(a), light(b)) / Math.min(light(a), light(b));
    const behind = (e) => { for (; e; e = e.parentElement) { const color = getComputedStyle(e).backgroundColor; if (color !== "rgba(0, 0, 0, 0)") return color; } return "rgb(255, 255, 255)"; };
    document.querySelector(".note")?.showPopover();
    const parts = { "the switch": ".switch", "the switch's track": ".track", "a “Memory Club’s own” label": ".own", "a “No source found yet” label": ".none", "an open note": ".note:popover-open", "the Close button": ".note:popover-open > button" };
    const found = Object.entries(parts).flatMap(([what, css]) => [...document.querySelectorAll(css)].map((e) => [`the outline of ${what}`, contrast(getComputedStyle(e).borderTopColor, behind(e.parentElement))]));
    const track = document.querySelector(".track");
    return [...found, ["the switch's knob", contrast(getComputedStyle(track, "::before").backgroundColor, behind(track))]];
  });
  const worst = new Map();
  for (const [what, ratio] of contrasts) worst.set(what, Math.min(ratio, worst.get(what) ?? 21));
  for (const [what, ratio] of worst) if (ratio < 3) fail(`${p} (${theme})`, `${what} is hard to see: ${ratio.toFixed(1)} to 1, and it needs 3`);
  await ctx.close();
})));

// On paper, the switch is gone. Worksheets print exactly as they do without sources. Other pages print what the labels would open.
await pool(pages.filter((p) => p.endsWith("/sources/")).map((on) => async () => {
  const off = on.replace(/sources\/$/, ""), sheet = /^\/templates\/./.test(off), layout = [];
  for (const p of [off, on]) {
    const page = await browser.newPage();
    await page.goto(server.at(p));
    await page.emulateMedia({ media: "print" });
    const shown = await page.evaluate(() => Object.fromEntries([".source-mode", ".note", ".src"].map((s) => [s, [...document.querySelectorAll(s)].filter((e) => e.checkVisibility()).length])));
    if (shown[".source-mode"]) fail(p, "the Source Mode switch prints");
    if ((sheet || p === off) && (shown[".note"] || shown[".src"])) fail(p, "source labels print where they shouldn't");
    if (!sheet && p === on && !shown[".note"]) fail(p, "the sources don't print");
    layout.push(await page.evaluate(() => [...document.querySelectorAll(".sheet :is(h1, h2, p, li, th, td, .line, .blank)")].filter((e) => !e.closest(".note")).map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round).join(); }).join(" ")));
    await page.close();
  }
  if (sheet && layout[0] !== layout[1]) fail(on, "the worksheet doesn't print the same as without sources");
}));

await browser.close();
server.close();

console.log(`Checked ${pages.length} pages, ${links} links, ${labels} source labels, ${runs} accessibility runs and ${sheets.length} printables.`);
if (problems.length) {
  console.error(`\n${problems.length} problems:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log("No problems found.");
