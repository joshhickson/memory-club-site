// Checks that Source Mode puts labels in the right place, and notices lines that changed. The pages here are made up.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { sourceMode } from "./source-mode.mjs";

const MarkdownIt = createRequire(import.meta.resolve("@11ty/eleventy"))("markdown-it"); // the site's own Markdown reader
const source = (name) => ({ "Short name": name, Kind: "memory teacher", Cost: "free", Link: `https://${name.toLowerCase()}.example/`, "Free copy": `https://${name.toLowerCase()}.example/` });
const sources = { ann: source("Ann"), bob: source("Bob"), "memory-club": { "Short name": "Memory Club", Kind: "our own", Cost: "free", Link: "https://memoryclub.org/" } };
const cite = (Source, Covers) => ({ Claim: "how to do it", Source, Says: "backs it", "Where in it": "the page", ...(Covers && { Covers }) });
const line = (text, ...links) => ({ page: "techniques/demo", section: "Demo", kind: "p", text, links });

/** Builds one made-up page. `parts` is what the source list says about it. */
function build(markdown, parts, { view = "sources", stem = "/techniques/demo", title = "Demo", description } = {}) {
  const mode = sourceMode({ sources, parts });
  const html = new MarkdownIt({ html: true }).use(mode.plugin).render(markdown, { view, title, description, page: { filePathStem: stem } });
  return { html, mode, changes: mode.changes() };
}
// Shows labels as [Ann] and leaves out notes and tags, so a test can say where a label is.
const read = (html) => html.replace(/<section class="note"[\s\S]*?<\/section>/g, "").replace(/<button[^>]*><span class="vh">.*?<\/span>(.*?)<\/button>/g, "[$1]").replace(/<span class="own">.*?<\/span>/g, "[ours]").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

test("a label goes right after the words it covers", () => {
  const { html, changes } = build("Take one step. Then rest.", { "demo.top.p1": line("Take one step. Then rest.", cite("bob", "Take one step."), cite("ann", "Then rest.")) });
  assert.equal(read(html), "Take one step. [Bob] Then rest. [Ann]");
  assert.deepEqual(changes, []);
});

test("a label goes after the full stop, even when the words end in bold or a link", () => {
  const { html } = build("See **the [list](/x/)**. More.", { "demo.top.p1": line("See the list. More.", cite("bob", "See the list.")) });
  assert.match(html, /<strong>the <a href="\/x\/">list<\/a><\/strong>\. <button/);
  assert.equal(read(html), "See the list. [Bob] More.");
});

test("a label never goes inside a link or a word", () => {
  const { html } = build("Read [a long story](/x/) now, e.g. today.", { "demo.top.p1": line("Read a long story now, e.g. today.", cite("bob", "Read a long"), cite("ann", "now")) });
  assert.match(html, /<a href="\/x\/">a long story<\/a> <button/);
  assert.equal(read(html), "Read a long story [Bob] now, [Ann] e.g. today.");
});

test("a label stays outside a blank to write on", () => {
  const { html } = build('Right: <span class="blank"><span class="vh">blank</span></span> of 10', { "demo.top.p1": line("Right: blank of 10", cite("bob", "Right: blank")) });
  assert.match(html, /blank<\/span><\/span> <button/);
});

test("in a table, a label goes in the box its words end in, even after empty boxes", () => {
  const table = "| No. | Shape | Mine | Item |\n|---|---|---|---|\n| Example: 8 | Snowman | | The snowman is in a sauna |\n| 1 | Pencil | | |";
  const { html, changes } = build(table, {
    "demo.top.head1": line("No. | Shape | Mine | Item"),
    "demo.top.row1": line("Example: 8 | Snowman | | The snowman is in a sauna", cite("bob", "Snowman"), cite("ann", "The snowman is in a sauna")),
    "demo.top.row2": line("1 | Pencil | |", { Claim: "our own work", Source: "memory-club", Covers: "Pencil" }),
  });
  assert.deepEqual(changes, []);
  assert.deepEqual([...html.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((m) => read(m[1])), ["Example: 8", "Snowman [Bob]", "", "The snowman is in a sauna [Ann]", "1", "Pencil [ours]", "", ""]);
  assert.match(html, /<\/table>\s*<section class="note"/); // notes can't go between a table's rows
});

test("each label opens its own note, and a list item keeps its note inside", () => {
  const { html } = build("- One.\n- Two.", { "demo.top.item1": line("One.", cite("bob")), "demo.top.item2": line("Two.", cite("ann")) });
  const opens = [...html.matchAll(/<button type="button" class="src[^>]*popovertarget="([^"]+)"[^>]*>.*?<\/span>(\w+)/g)].map((m) => [m[1], m[2]]);
  assert.equal(new Set(opens.map(([id]) => id)).size, 2);
  for (const [id, name] of opens) assert.match(html, new RegExp(`<li[^>]*>${name === "Bob" ? "One" : "Two"}\\.(?:(?!</li>)[\\s\\S])*<section class="note" id="${id}"(?:(?!</section>)[\\s\\S])*>${name}<`));
});

test("a picture gets one label under it, for its description and its caption together", () => {
  const figure = '<figure>\n<img src="/a.jpg" alt="A cat asleep">\n<figcaption>Cat, <cite><a href="https://x.example/">Nap</a></cite>, 1630.</figcaption>\n</figure>';
  const { html, changes } = build(figure, { "demo.top.html1": line("A cat asleep Cat, Nap , 1630.", cite("bob", "A cat asleep"), cite("ann", "Cat, Nap , 1630."), cite("bob", "Cat, Nap , 1630.")) });
  assert.deepEqual(changes, []);
  assert.match(html, /<\/figure>\s*<p class="picture-source">\s*<button/);
  assert.equal(read(html), "Cat, Nap, 1630. [Bob +1]");
  assert.match(html, /<p>“Cat, Nap, 1630\.”<\/p>/);
});

test("a block of code gets its label under it, like a picture", () => {
  const { html, changes } = build("```\nTake one step.\n```\n\nRest.", { "demo.top.p1": line("Take one step.", cite("bob")), "demo.top.p2": line("Rest.", cite("ann")) });
  assert.deepEqual(changes, []);
  assert.equal(read(html), "Take one step. [Bob] Rest. [Ann]");
  assert.match(html, /<\/pre>\s*<p class="picture-source">/);
});

test("with sources off, the page is exactly as it was", () => {
  const markdown = "Take **one** step.\n\n1. Rest.\n\n| A |\n|---|\n| B |";
  const { html, changes } = build(markdown, { "demo.top.p1": line("Take one step.", cite("bob")) }, { view: "plain" });
  assert.equal(html, new MarkdownIt({ html: true }).render(markdown));
  assert.deepEqual(changes.map((c) => c.what), ["page"]); // it was never built with sources
});

test("a page that isn't built with sources is left alone", () => {
  const { html, changes } = build("We meet on Tuesdays.", { "demo.top.p1": line("Take one step.", cite("bob")) }, { stem: "/about", view: null });
  assert.equal(html, "<p>We meet on Tuesdays.</p>\n");
  assert.deepEqual(changes.filter((c) => c.page === "about"), []);
});

test("a line whose words changed is reported, and gets no label", () => {
  const { html, changes } = build("Take two steps.", { "demo.top.p1": line("Take one step.", cite("bob")) });
  assert.equal(read(html), "Take two steps.");
  assert.deepEqual(changes, [{ page: "techniques/demo", what: "line", was: "Take one step.", now: "Take two steps." }]);
});

test("when a line is deleted, the others keep their labels", () => {
  const { html, changes } = build("1. Two.\n2. Three.", { "demo.top.step1": line("One.", cite("bob")), "demo.top.step2": line("Two.", cite("ann")), "demo.top.step3": line("Three.", cite("bob")) });
  assert.deepEqual(changes, [{ page: "techniques/demo", what: "line", was: "One.", now: undefined }]);
  assert.equal(read(html), "Two. [Ann] Three. [Bob]");
});

test("table headings, the page's title and blocks of code count too", () => {
  const parts = { "demo.top.head1": line("Test | Reread | Recalled"), "demo.top.row1": line("After a week | 40% | 61%", cite("bob")) };
  const table = (a, b) => `| Test | ${a} | ${b} |\n|---|---|---|\n| After a week | 40% | 61% |`;
  const what = (...args) => build(...args).changes.map(({ what, was, now }) => [what, was, now]);
  assert.deepEqual(what(table("Reread", "Recalled"), parts), []);
  assert.deepEqual(what(table("Recalled", "Reread"), parts), [["line", "Test | Reread | Recalled", "Test | Recalled | Reread"]]);
  assert.deepEqual(what(table("Reread", "Recalled"), parts, { title: "Demo doubles your grade" }), [["heading", "Demo", "Demo doubles your grade"]]);
  assert.deepEqual(what(`${table("Reread", "Recalled")}\n\n\`\`\`\nEvery study agrees.\n\`\`\``, parts), [["line", undefined, "Every study agrees."]]);
  assert.deepEqual(what(`${table("Reread", "Recalled")}\n\n## Doubles your grade`, parts), [["heading", undefined, "Doubles your grade"]]);
});

test("crossed-out words and pictures in a line count too, and labels still land in the right place", () => {
  const now = (markdown) => build(markdown, { "demo.top.p1": line("It doesn't work.") }).changes.map((c) => c.now);
  assert.deepEqual(now("It ~~doesn't~~ work."), ["It ~~doesn't~~ work."]);
  assert.deepEqual(now('It doesn\'t work. ![This doubles your grade](/x.png)'), ["It doesn't work. This doubles your grade"]);
  assert.deepEqual(now('It doesn\'t work. <img src="/x.png" alt="This doubles your grade">'), ["It doesn't work. This doubles your grade"]);
  const { html, changes } = build("See ![a red cat](/cat.png) sleep. Then rest.", { "demo.top.p1": line("See a red cat sleep. Then rest.", cite("bob", "See a red cat sleep."), cite("ann", "Then rest.")) });
  assert.deepEqual(changes, []);
  assert.equal(read(html), "See sleep. [Bob] Then rest. [Ann]");
});

test("a heading with only blanks, a picture or smaller headings under it can be in the list", () => {
  const markdown = 'One.\n\n## My > questions\n\n<span class="line"></span>\n\n### Picture\n\n<img src="/x.png">\n\n## Big\n\n### Small\n\n#### Smaller\n\nTwo.';
  const listed = build(markdown, { x: { ...line("x"), page: "other" } }).mode; // nothing is listed for this page yet
  new MarkdownIt({ html: true }).use(listed.plugin).render(markdown, { view: "sources", title: "Demo", page: { filePathStem: "/techniques/demo" } });
  const lines = listed.lines();
  assert.deepEqual(lines.map((l) => [l.id, l.kind, l.section, l.text]), [
    ["demo.top.p1", "p", "Demo", "One."],
    ["demo.my-questions.picture.heading1", "heading", "My > questions › Picture", "Picture"],
    ["demo.big.small.smaller.p1", "p", "Big › Small › Smaller", "Two."],
  ]);
  const parts = Object.fromEntries(lines.map(({ id, ...l }) => [id, { ...l, links: [] }]));
  assert.deepEqual(build(markdown, parts).changes, []);
  assert.deepEqual(build("One.\n\n## Big\n\n### Small\n\n#### Smaller\n\nTwo.", parts).changes.map((c) => [c.what, c.was]), [["heading", "My > questions"], ["heading", "Picture"]]);
});

test("a title or description that's only a number doesn't break anything", () => {
  const { mode, changes } = build("One.", { "demo.summary": { ...line("2027"), section: "Summary" }, "demo.top.p1": { ...line("One."), section: "2028" } }, { title: 2028, description: 2027 });
  assert.deepEqual(changes, []);
  assert.equal(mode.summaryHtml("techniques/demo", 2027), "<p>2027</p>");
});

test("a whole new page and a deleted page are reported", () => {
  const parts = { "demo.top.p1": line("One.") }, gone = { page: "techniques/demo", what: "page", was: "techniques/demo" };
  assert.deepEqual(build("Two.\n\nThree.", parts, { stem: "/techniques/brand-new" }).changes, [{ page: "techniques/brand-new", what: "page", now: "techniques/brand-new" }, gone]);
});

test("each build is judged on its own", () => {
  const { mode, changes } = build("Two.", { "demo.top.p1": line("One.") });
  assert.equal(changes.length, 1);
  new MarkdownIt().use(mode.plugin).render("One.", { view: "sources", title: "Demo", page: { filePathStem: "/techniques/demo" } });
  assert.deepEqual(mode.changes(), []);
});

test("a page's description is checked too", () => {
  const parts = { "demo.summary": { ...line("How to rest.", cite("bob")), section: "Summary" }, "demo.top.p1": line("One.") };
  assert.deepEqual(build("One.", parts, { description: "How to rest." }).changes, []);
  assert.deepEqual(build("One.", parts, { description: "How to sleep." }).changes, [{ page: "techniques/demo", what: "line", was: "How to rest.", now: "How to sleep." }]);
  assert.deepEqual(build("One.", parts).changes, [{ page: "techniques/demo", what: "line", was: "How to rest.", now: undefined }]);
});

test("only spacing, bold or punctuation changed: nothing to report, and the label stays", () => {
  const { html, changes } = build("Take *one* step – then, rest!", { "demo.top.p1": line("Take one step - then rest.", cite("bob", "Take one step")) });
  assert.deepEqual(changes, []);
  assert.equal(read(html), "Take one step [Bob] – then, rest!");
});

test("a list page can show a description with its labels", () => {
  const { mode } = build("One.", { "demo.summary": line("Rest. With 2 < 3 examples.", cite("bob", "Rest.")), "demo.top.p1": line("One.") }, { description: "Rest. With 2 < 3 examples." });
  const html = mode.summaryHtml("techniques/demo", "Rest. With 2 < 3 examples.");
  assert.equal(read(html), "Rest. [Bob] With 2 &lt; 3 examples.");
  assert.match(html, /<section class="note"/);
});

test("a list page shows a new or changed description without labels", () => {
  const { mode } = build("One.", { "demo.summary": line("Rest.", cite("bob", "Rest.")), "demo.top.p1": line("One.") }, { description: "Rest." });
  assert.equal(mode.summaryHtml("techniques/demo", "Sleep & eat."), "<p>Sleep &amp; eat.</p>");
  assert.equal(mode.summaryHtml("techniques/brand-new", "Run."), "<p>Run.</p>");
  assert.equal(mode.summaryHtml("techniques/demo", undefined), "");
});

test("links to pages with sources keep Source Mode on, and other links don't change", () => {
  const { mode } = build("One.", { "demo.top.p1": line("One."), "evidence.top.p1": { ...line("Two."), page: "evidence" }, "techniques.top.p1": { ...line("Three."), page: "techniques/index" } });
  for (const [from, to] of [
    ["/techniques/demo/", "/techniques/demo/sources/"],
    ["/techniques/demo/#steps", "/techniques/demo/sources/#steps"],
    ["/evidence/#demo", "/evidence/sources/#demo"],
    ["/techniques/", "/techniques/sources/"], // the list of techniques
    ...["/about/", "/", "#steps", "../", "/techniques/demo.txt", "/templates/", "https://other.example/techniques/demo/", "/techniques/demo/sources/"].map((url) => [url, url]),
  ]) assert.equal(mode.withSources(from), to);
});
