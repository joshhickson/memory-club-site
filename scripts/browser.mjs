// Shared by the check and screenshot scripts: serves _site the way GitHub Pages will, and opens a browser.
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { loadSettings } from "./settings.mjs";

export const club = loadSettings();
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".pdf": "application/pdf" };

export const files = fs.readdirSync("_site", { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => fs.statSync(`_site/${f}`).isFile());
// An old address, such as /join/, sends people to a page's new address straight away, so there's nothing on it to look at.
const [old, current] = [true, false].map((yes) => files.filter((f) => f.endsWith(".html") && fs.readFileSync(`_site/${f}`, "utf8").includes('http-equiv="refresh"') === yes)
  .map((f) => `/${f.replace(/index\.html$/, "")}`).sort());
export { old as moved, current as pages };

export async function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let rel = url.startsWith(club.pathPrefix) ? url.slice(club.pathPrefix.length) : null;
    if (rel !== null && (rel === "" || rel.endsWith("/"))) rel += "index.html";
    if (rel === null || !files.includes(rel)) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "content-type": TYPES[path.extname(rel)] ?? "application/octet-stream" });
    res.end(fs.readFileSync(`_site/${rel}`));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const origin = `http://127.0.0.1:${server.address().port}`;
  return { origin, at: (p) => origin + club.pathPrefix + p.replace(/^\//, ""), close: () => server.close() };
}

export const openBrowser = () => chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));

// Runs jobs a few at a time.
export async function pool(jobs, size = Math.max(4, os.availableParallelism() - 2)) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await queue.shift()(); }));
}
