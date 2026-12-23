import fs from "node:fs";
import { EleventyHtmlBasePlugin, IdAttributePlugin } from "@11ty/eleventy";
import { loadSettings, unfinishedFiles, TBA } from "./scripts/settings.mjs";

const club = loadSettings();
// Used in Markdown pages: {club} is the club's name, {club and label} adds "Interest Group" while it applies,
// and {intro} is the sentence about who the club is for.
const fillNames = (text) => text.replaceAll("{club}", club.name).replaceAll("{club and label}", club.fullName).replaceAll("{intro}", club.intro);

function prepare(content, data) {
  let text = fillNames(content)
    .replace(/^\s*# .*\n/, "") // the layout already shows the title
    .replaceAll("[CHECK]", '<mark class="check">[CHECK]</mark>');
  // On the Evidence page, each technique's entry gets an address, so technique pages can link straight to it.
  if (data.page.inputPath.endsWith("/evidence.md")) {
    text = text.replace(/^(?=\*\*\[[^\]]+\]\(\/techniques\/([\w-]+)\/\))/gm, '<span id="$1"></span>');
  }
  if (data.page.inputPath.includes("/templates/")) {
    text = text
      .replace(/^( *)_{4,} *$/gm, '$1<span class="line"></span>')
      .replace(/_{4,}/g, (m) => `<span class="blank ${m.length < 10 ? "short" : m.length < 25 ? "medium" : ""}"><span class="vh">blank</span></span>`);
  }
  return text;
}

// The three quick wins on the home page come from the "## Quick win" headings in start-here.md.
const quickWins = [...fs.readFileSync("content/start-here.md", "utf8").matchAll(/^## (Quick win \d+: (.+?) \((.+?)\))\s*$/gm)]
  .map(([, heading, title, time]) => ({ heading, title, time }));

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());

export default function (config) {
  config.addWatchTarget("./theme/");

  config.addGlobalData("club", club);
  config.addGlobalData("quickWins", quickWins.map((w) => ({ ...w, id: config.getFilter("slugify")(w.heading) })));
  config.addGlobalData("upcoming", club.meetings.filter((m) => m.date >= today));
  config.addGlobalData("past", club.meetings.filter((m) => m.date < today).reverse());

  // Makes links work at both /repo-name/ and a custom domain.
  config.addPlugin(EleventyHtmlBasePlugin);
  // Gives every heading an address, for links like /evidence/#spacing
  config.addPlugin(IdAttributePlugin);

  config.addPassthroughCopy({ "theme/assets": "assets", "content/slides": "slides" });

  config.addPreprocessor("page-text", "md", (data, content) => prepare(content, data));
  config.amendLibrary("md", (md) => {
    // Wide tables scroll inside their own box on small screens, and can be scrolled with the keyboard.
    md.renderer.rules.table_open = (tokens, i) => {
      let columns = 0;
      for (let n = i; tokens[n].type !== "thead_close"; n++) if (tokens[n].type === "th_open") columns++;
      return `<div class="table-scroll"${columns > 2 ? ' tabindex="0" role="group" aria-label="Table, scrolls sideways"' : ""}>\n<table class="columns-${columns}">\n`;
    };
    md.renderer.rules.table_close = () => "</table>\n</div>\n";
    md.renderer.rules.th_open = () => '<th scope="col">';
  });

  config.addFilter("tba", (v) => v || TBA);
  config.addFilter("niceDate", (d) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", {
      weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
    }));
  config.addFilter("absolute", (p) => (club.address ? new URL(p.replace(/^\//, ""), club.address).href : ""));
  // The page before (-1) or after (1) the one with this file name.
  config.addFilter("beside", (pages, slug, step) => pages[pages.findIndex((p) => p.fileSlug === slug) + step]);
  config.addFilter("bySlug", (pages, slug) => pages.find((p) => p.fileSlug === slug));

  for (const kind of ["techniques", "templates"]) {
    config.addCollection(kind, (api) =>
      api.getFilteredByGlob(`content/${kind}/*.md`)
        .filter((p) => p.fileSlug !== kind)
        .sort((a, b) => a.data.order - b.data.order));
  }

  config.addFilter("sentences", (t) => t.split(/(?<=[.!?])\s+/));
  config.addFilter("withoutIds", (html) => html.replace(/ id="[^"]*"/g, ""));
  config.addFilter("card", (html) => html.match(/<div class="card">[\s\S]*?<!-- end card -->/)?.[0] ?? "");

  // Each template also gets a plain text version, for filling in on a device.
  config.on("eleventy.after", ({ dir }) => {
    for (const f of fs.readdirSync("content/templates").filter((f) => f.endsWith(".md") && f !== "index.md")) {
      const text = fillNames(fs.readFileSync(`content/templates/${f}`, "utf8"))
        .replace(/^---[\s\S]*?\n---\s*/, "")
        .replace(/^<.*>\n+/gm, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*\*|(?<=^)\*|\*(?=$)/gm, "");
      fs.writeFileSync(`${dir.output}/templates/${f.replace(".md", ".txt")}`, `\uFEFF${text}`);
    }
    const left = unfinishedFiles();
    if (left.length) console.log(`Built. Not ready to publish yet: ${left.length} pages have placeholders or [CHECK] marks.`);
  });

  return {
    pathPrefix: club.pathPrefix,
    dir: { input: "content", includes: "../theme/layouts", output: "_site" },
    markdownTemplateEngine: false,
    templateFormats: ["md"],
  };
}
