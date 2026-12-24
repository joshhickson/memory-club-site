import fs from "node:fs";
import { EleventyHtmlBasePlugin, IdAttributePlugin } from "@11ty/eleventy";
import temml from "temml";
import { loadSettings, unfinishedFiles, TBA } from "./scripts/settings.mjs";
import { sourceMode } from "./scripts/source-mode.mjs";
import { explain } from "./scripts/compare-lines.mjs";

const club = loadSettings();
// The source list is made from the lines of these pages. Its script sets LIST_LINES to a file name, and the build writes
// the lines there, exactly as it sees them. {club} stays as it is, so a new club name in settings.yml doesn't change a line.
const listTo = process.env.LIST_LINES;
// Used in Markdown pages: {club} is the club's name, {club and label} adds "Interest Group" while it applies,
// and {intro} is the sentence about who the club is for.
const fillNames = (text) => (listTo ? text : text.replaceAll("{club}", club.name).replaceAll("{club and label}", club.fullName).replaceAll("{intro}", club.intro));

// Where each line comes from. The list is made in the private memory-club-hq repo; don't edit it by hand.
function readSources() {
  if (listTo) return sourceMode({ sources: {}, parts: {} });
  try {
    const list = JSON.parse(fs.readFileSync("sources.json", "utf8"), (key, value) => (typeof value === "string" ? fillNames(value) : value));
    const lines = Object.values(list.parts);
    if (lines.length && lines.every((line) => line.page && line.section && line.text && line.links.every((link) => list.sources[link.Source]))) return sourceMode({ ...list, club: club.name });
  } catch {}
  console.error(`
Stopped. sources.json, the list of where each line comes from, is missing, damaged or too old.
To fix it, go back to the last version that worked: on GitHub, open the file's History. Don't edit the file by hand.`);
  process.exit(1);
}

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

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());

export default function (config) {
  const sources = readSources();
  config.addWatchTarget("./theme/");

  config.addGlobalData("club", club);
  config.addGlobalData("upcoming", club.meetings.filter((m) => m.date >= today));
  config.addGlobalData("past", club.meetings.filter((m) => m.date < today).reverse());

  // Makes links work at both /repo-name/ and a custom domain.
  config.addPlugin(EleventyHtmlBasePlugin);
  // Gives every heading an address, for links like /evidence/#spacing
  config.addPlugin(IdAttributePlugin);

  // Source Mode. A page that has "pagination" in its data file is built twice: as usual, and at <page>/sources/ with
  // source labels showing. The switch is a link between the two, so it needs no script and saves nothing.
  config.addWatchTarget("./sources.json", { resetConfig: true });
  config.addGlobalData("views", ["plain", "sources"]);
  config.addGlobalData("permalink", () => ({ view, page }) => (view === "sources" ? `${page.filePathStem.replace(/\/index$/, "")}/sources/` : undefined));
  config.addFilter("withoutSources", (url) => url.replace(/\/sources\/$/, "/"));
  config.addFilter("summaryWithSources", (p) => sources.summaryHtml(p.page.filePathStem.slice(1), p.data.description));
  // With sources showing, links lead to other pages with sources showing.
  config.htmlTransformer.addUrlTransform("html", function (url) {
    return this.url?.endsWith("/sources/") ? sources.withSources(url) : url;
  });

  config.addPassthroughCopy({ "theme/assets": "assets", "content/slides": "slides", "content/student-resources/files": "student-resources/files" });

  config.addPreprocessor("page-text", "md", (data, content) => prepare(content, data));
  config.amendLibrary("md", (md) => {
    // Wide tables scroll inside their own box on small screens, and can be scrolled with the keyboard.
    md.renderer.rules.table_open = (tokens, i, options, env) => {
      // On phones, each row of a course page's fact table becomes a block, with its column names inside.
      if (env?.page?.inputPath.includes("/student-resources/")) {
        const names = [];
        let column = 0;
        for (let n = i; tokens[n].type !== "table_close"; n++) {
          if (tokens[n].type === "th_open") names.push(tokens[n + 1].content);
          if (tokens[n].type === "tr_open") column = 0;
          if (tokens[n].type === "td_open") tokens[n].attrSet("data-name", names[column++]);
        }
        return `<div class="table-scroll">\n<table class="${names[0] === "Study day" ? "plan" : "fact-table"}">\n`;
      }
      let columns = 0;
      for (let n = i; tokens[n].type !== "thead_close"; n++) if (tokens[n].type === "th_open") columns++;
      return `<div class="table-scroll"${columns > 2 ? ' tabindex="0" role="group" aria-label="Table, scrolls sideways"' : ""}>\n<table class="columns-${columns}">\n`;
    };
    md.renderer.rules.table_close = () => "</table>\n</div>\n";
    md.renderer.rules.th_open = () => '<th scope="col">';
    // On the course pages, $x^2$ becomes MathML, which browsers and screen readers can read without a script.
    md.inline.ruler.before("escape", "math", (state, silent) => {
      if (state.src[state.pos] !== "$" || !state.env?.page?.inputPath.includes("/student-resources/")) return false;
      const end = state.src.indexOf("$", state.pos + 1);
      if (end < 0) throw new Error(`A formula in ${state.env.page.inputPath} has no closing $: ${state.src.slice(state.pos, state.pos + 60)}`);
      // A full stop or comma stays on the same line as the formula before it. A prime mark is already raised, so it isn't a power.
      const after = /^[.,;:?!)”"]*/.exec(state.src.slice(end + 1))[0];
      if (!silent) {
        const math = temml.renderToString(state.src.slice(state.pos + 1, end), { throwOnError: true })
          .replace(/<msup>(<m[in][^>]*>[^<]*<\/m[in]>)<mo[^>]*>′<\/mo><\/msup>/g, '<mrow>$1<mo lspace="0" rspace="0.05em">′</mo></mrow>');
        state.push("html_inline", "", 0).content = after ? `<span class="keep">${math}${after}</span>` : math;
      }
      state.pos = end + 1 + after.length;
      return true;
    });
    md.use(sources.plugin);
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

  if (listTo) config.on("eleventy.after", () => fs.writeFileSync(listTo, JSON.stringify(sources.lines())));

  // Each template also gets a plain text version, for filling in on a device.
  if (!listTo) config.on("eleventy.after", ({ dir }) => {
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

  // When a line on these pages changes, somebody has to look at its source again.
  if (!listTo) config.on("eleventy.after", () => {
    const changes = sources.changes();
    if (!changes.length) return;
    process.exitCode = 1;
    console.error(`
Stopped. These words don't match sources.json, the list of where each line comes from.

${explain(changes)}

To fix it, either put the old words back, or have the list updated: follow "When a page changes" in
sources/README.md in the private memory-club-hq repo. That makes a new sources.json.`);
  });

  return {
    pathPrefix: club.pathPrefix,
    dir: { input: "content", includes: "../theme/layouts", output: "_site" },
    markdownTemplateEngine: false,
    templateFormats: ["md"],
  };
}
