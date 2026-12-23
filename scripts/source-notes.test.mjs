// Checks what a label in Source Mode says, and the note it opens. The sources here are made up.
import test from "node:test";
import assert from "node:assert/strict";
import { labelsFor, labelHtml, noteHtml } from "./source-notes.mjs";

const sources = {
  kit: { "Short name": "Kit, 1990", Kind: "memory teacher", Cost: "free", Link: "https://video.example/a", "Free copy": "https://video.example/a" },
  dom: { "Short name": "Dom, 2011", Title: "A Good Memory", Kind: "memory teacher", Cost: "buy or borrow", Link: "https://shop.example/dom" },
  art: { "Short name": "Art, 2026", Kind: "memory teacher", Cost: "free with a free account", Link: "https://art.example/", "Free copy": "https://art.example/" },
  unc: { "Short name": "UNC: memorizing", Kind: "college study guide", Cost: "free", Link: "https://unc.example/m", "Free copy": "https://unc.example/m" },
  wol: { "Short name": "Wol & others, 1972", Kind: "lab experiment", Cost: "free summary, paid paper", Link: "https://doi.example/wol" },
  roe: { "Short name": "Roe, 2006", Kind: "lab experiment", Cost: "free", Link: "https://doi.example/roe", "Free copy": "https://college.example/roe.pdf" },
  "memory-club": { "Short name": "Memory Club", Kind: "our own", Cost: "free", Link: "https://memoryclub.org/" },
  missing: { "Short name": "No source found", Kind: "our own", Cost: "free", Link: "https://memoryclub.org/" },
};
const cite = (Source, Says = "backs it", more = {}) => ({ Claim: "how to do it", Source, Says, "Where in it": "the page", ...more });
const at = (time, url) => ({ "Where in it": time, "Direct link": url });
const labels = (text, ...links) => labelsFor({ text, links }, sources);
const plain = (html) => html.replace(/<[^>]+>/g, " ").replaceAll("&amp;", "&").replaceAll("&nbsp;", " ").replace(/\s+/g, " ").replace(/ ([,.])/g, "$1").trim();
const seen = (html) => plain(html.replace(/<span class="vh">.*?<\/span>/g, "")); // what a sighted visitor reads
const rows = (label) => [...noteHtml(label, "n").matchAll(/<li>(.*?)<\/li>/g)].map((m) => plain(m[1]));

test("a source cited in two places is listed once, with a link to each place", () => {
  const [label] = labels("Do it.", cite("kit", "backs it", at("1:34", "https://video.example/a?t=94")), cite("kit", "backs it", at("2:04", "https://video.example/a?t=124")));
  assert.deepEqual(rows(label), ["Teacher Kit, 1990, at 1:34 and 2:04 · free"]);
  assert.deepEqual([...noteHtml(label, "n").matchAll(/href="([^"]*)"/g)].map((m) => m[1]), ["https://video.example/a?t=94", "https://video.example/a?t=124"]);
});

test("the note shows both sides, even when one source is on both", () => {
  const [label] = labels("Be clear.", cite("kit", "disagrees", at("14:19", "https://video.example/a?t=859")), cite("kit", "backs it", at("15:50", "https://video.example/a?t=950")), cite("wol"));
  assert.deepEqual(rows(label), ["Teacher Kit, 1990, at 15:50 · free", "Study Wol & others, 1972, free summary · paid paper", "Disagrees Kit, 1990, at 14:19 · free"]);
  assert.equal(seen(labelHtml(label, "n")), "Kit, 1990 +1 · 1 disagrees");
});

test("the label names one source, then counts the others on each side", () => {
  assert.equal(seen(labelHtml(labels("Do it.", cite("kit"))[0], "n")), "Kit, 1990");
  assert.equal(seen(labelHtml(labels("Do it.", cite("kit"), cite("dom"), cite("unc"))[0], "n")), "Kit, 1990 +2");
  assert.equal(seen(labelHtml(labels("Do it.", cite("kit"), cite("dom", "disagrees"), cite("art", "disagrees"))[0], "n")), "Kit, 1990 · 2 disagree");
  assert.equal(seen(labelHtml(labels("Do it.", cite("kit", "disagrees"))[0], "n")), "No source backs this · 1 disagrees");
});

test("a source that backs all of it comes before one that backs some of it", () => {
  const [label] = labels("Do it.", cite("kit", "backs some of it"), cite("unc"));
  assert.equal(seen(labelHtml(label, "n")), "UNC: memorizing +1");
  assert.deepEqual(rows(label), ["Guide UNC: memorizing · free", "Teacher Kit, 1990 (backs part of it) · free"]);
});

test("the label says so when nothing backs all of it", () => {
  assert.equal(seen(labelHtml(labels("Do it.", cite("kit", "backs some of it"), cite("wol", "background"))[0], "n")), "Partly Kit, 1990");
  assert.equal(seen(labelHtml(labels("Do it.", cite("wol", "background"))[0], "n")), "Background: Wol & others, 1972");
});

test("a free copy at another address gets its own link", () => {
  const [label] = labels("Do it.", cite("roe", "backs it", { "Where in it": "Abstract", "Direct link": "https://doi.example/roe" }));
  assert.deepEqual(rows(label), ["Study Roe, 2006, summary · free copy"]);
  assert.match(noteHtml(label, "n"), /<a href="https:\/\/college\.example\/roe\.pdf">free copy<\/a>/);
});

test("a paid paper's note says when the free summary is enough", () => {
  const rowsFor = (where) => rows(labels("Do it.", cite("wol", "backs it", { "Where in it": where }))[0]);
  assert.deepEqual(rowsFor("Abstract"), ["Study Wol & others, 1972, free summary · paid paper"]);
  assert.deepEqual(rowsFor("the page"), ["Study Wol & others, 1972, free summary · paid paper"]);
  assert.deepEqual(rowsFor("p. 5"), ["Study Wol & others, 1972, p. 5 · free summary, paid paper"]);
});

test("a page in a free PDF opens at that page", () => {
  const link = (where, url) => { const [label] = labels("Do it.", cite("roe", "backs it", { "Where in it": where, "Direct link": url })); return [rows(label)[0], ...[...noteHtml(label, "n").matchAll(/href="([^"]*)"/g)].map((m) => m[1])]; };
  assert.deepEqual(link("p. 252 (PDF p. 4)", "https://doi.example/roe"), ["Study Roe, 2006, p. 252 (PDF p. 4) · free", "https://college.example/roe.pdf#page=4"]);
  assert.deepEqual(link("pp. 250-252 (PDF pp. 2-4)", "https://college.example/roe.pdf"), ["Study Roe, 2006, pp. 250-252 (PDF pp. 2-4) · free", "https://college.example/roe.pdf#page=2"]);
  assert.deepEqual(link("p. 252", "https://doi.example/roe"), ["Study Roe, 2006, p. 252 · free copy", "https://doi.example/roe", "https://college.example/roe.pdf"]);
});

test("a PDF is recognized even when its address doesn't end in .pdf", () => {
  const link = (url) => /href="([^"]*)"/.exec(noteHtml(labels("Do it.", cite("roe", "backs it", { "Where in it": "PDF p. 3", "Direct link": url }))[0], "n"))[1];
  assert.equal(link("https://arxiv.example/pdf/2012.00794"), "https://arxiv.example/pdf/2012.00794#page=3");
  assert.equal(link("https://journal.example/article/45/_pdf/-char/en"), "https://journal.example/article/45/_pdf/-char/en#page=3");
  assert.equal(link("https://doi.example/roe"), "https://college.example/roe.pdf#page=3");
});

test("the free copy is linked unless every place in the note is in it", () => {
  const [label] = labels("Do it.", cite("roe", "backs it", { "Where in it": "PDF p. 4", "Direct link": "https://doi.example/roe" }), cite("roe", "backs it", { "Where in it": "Abstract", "Direct link": "https://doi.example/roe" }));
  assert.deepEqual(rows(label), ["Study Roe, 2006, PDF p. 4 and summary · free copy"]);
});

test("a free copy is linked even when both addresses are on doi.org", () => {
  const doi = (free) => ({ mur: { "Short name": "Mur, 2025", Kind: "review of studies", Cost: "free", Link: "https://doi.org/10.1/Paid", "Free copy": `https://doi.org/${free}` } });
  const row = (free) => plain(/<li>(.*?)<\/li>/.exec(noteHtml(labelsFor({ text: "Do it.", links: [cite("mur", "backs it", { "Direct link": "https://doi.org/10.1/Paid" })] }, doi(free))[0], "n"))[1]);
  assert.equal(row("10.2/free"), "Review Mur, 2025 · free copy");
  assert.equal(row("10.1/paid"), "Review Mur, 2025 · free"); // the same paper: capitals don't matter in these
});

test("a background source is in the note, but doesn't count as one more that backs the words", () => {
  const [label] = labels("Do it.", cite("kit"), cite("unc"), cite("wol", "background"));
  assert.equal(seen(labelHtml(label, "n")), "Kit, 1990 +1");
  assert.equal(rows(label).length, 3);
  assert.equal(seen(labelHtml(labels("Do it.", cite("wol", "background"), cite("unc", "background"))[0], "n")), "Background: UNC: memorizing +1");
});

test("a long stretch of words shows where it starts and where it ends", () => {
  const quote = (text) => /<p>“(.*?)”<\/p>/.exec(noteHtml(labels(text, cite("kit"))[0], "n"))[1];
  assert.equal(quote("Short enough."), "Short enough.");
  assert.equal(quote(`It starts here and goes on. ${"It keeps going for a while. ".repeat(5)}Then it ends there.`), "It starts here and goes on. It keeps going for a while. It … keeps going for a while. Then it ends there.");
});

test("a table row's bars don't show in the quote", () => {
  const [label] = labels("8 | Shape | | Eighth Amendment | Fair bail", cite("kit", "backs it", { Covers: "| Eighth Amendment | Fair bail" }));
  assert.match(noteHtml(label, "n"), /<p>“Eighth Amendment · Fair bail”<\/p>/);
  assert.match(noteHtml(labels("8 | Shape | | Eighth", cite("kit"))[0], "n"), /<p>“8 · Shape · Eighth”<\/p>/);
});

test("a place with no link of its own opens the source, once", () => {
  const [label] = labels("Do it.", cite("dom", "backs it", { "Where in it": "chapter 6" }), cite("dom", "backs it", { "Where in it": "chapter 10" }), cite("art", "backs it", { "Where in it": "p. 6" }));
  assert.deepEqual(rows(label), ["Teacher Dom, 2011, A Good Memory, chapter 6 and chapter 10 · buy or borrow", "Teacher Art, 2026, p. 6 · free with a free account"]);
  assert.deepEqual([...noteHtml(label, "n").matchAll(/href="([^"]*)"/g)].map((m) => m[1]), ["https://shop.example/dom", "https://art.example/"]);
});

test("each stretch of words gets its own label, in the order they end, and the shorter one first", () => {
  const found = labels("One step. Then two.", cite("unc"), cite("kit", "backs it", { Covers: "Then two." }), cite("dom", "backs it", { Covers: "One step." }));
  assert.deepEqual(found.map((l) => [l.words, l.end]), [["One step.", 7], ["Then two.", 14], ["One step. Then two.", 14]]);
});

test("words are still found after their punctuation changes on the page", () => {
  assert.equal(labels("Say “one – two”, then stop", cite("kit", "backs it", { Covers: "Say \"one - two\"," }))[0].end, 9);
});

test("our own work and words with no source get plain labels that open nothing", () => {
  const own = labels("A made-up duck.", { Claim: "our own work", Source: "memory-club" })[0];
  const none = labels("Always do this.", { Claim: "how to do it", Source: "missing" })[0];
  assert.equal(seen(labelHtml(own, "n")), "Memory Club’s own");
  assert.equal(seen(labelHtml(none, "n")), "No source found yet");
  for (const label of [own, none]) { assert.doesNotMatch(labelHtml(label, "n"), /<button/); assert.equal(noteHtml(label, "n"), ""); }
});

test("an example of ours that also has a source gets both labels", () => {
  const [label] = labels("A bottle, then a duck.", { Claim: "our own work", Source: "memory-club" }, cite("kit"));
  assert.equal(seen(labelHtml(label, "n")), "Kit, 1990 Memory Club’s own");
  assert.deepEqual(rows(label), ["Teacher Kit, 1990 · free"]);
});

test("a name or a quoted line can't break the page", () => {
  const [label] = labels('Is 3 < 4 & "so on"?', cite("wol", "backs it", { "Direct link": 'https://x.example/?a=1&b="2"' }));
  assert.match(labelHtml(label, "n"), /Wol &amp; others/);
  assert.match(noteHtml(label, "n"), /3 &lt; 4 &amp; &quot;so on&quot;/);
  assert.match(noteHtml(label, "n"), /href="https:\/\/x\.example\/\?a=1&amp;b=&quot;2&quot;"/);
});
