// Puts source labels on a page, and notices when a page no longer matches its list of sources.
// A page is built twice: as usual, and at a second address, <page>/sources/, with the labels showing.
import { partsOf, wordsOf, tidy } from "./parts.mjs";
import { compareLines, plain } from "./compare-lines.mjs";
import { labelsFor, labelHtml, noteHtml, escape } from "./source-notes.mjs";

// What a page's lines are called after: its file, or its folder for the lists of techniques and templates.
const nameOf = (page) => page.replace(/\/index$/, "").split("/").pop();
const isText = (t) => t.type === "text" || t.type === "code_inline";
const raw = (type, content) => ({ type, content, nesting: 0 });

/** Moves a spot to the end of its word and punctuation, past closing tags, and out of any link. */
function settle(children, n, at) {
  const inLink = () => { const types = children.slice(0, n + 1).map((t) => t.type); return types.lastIndexOf("link_open") > types.lastIndexOf("link_close"); };
  for (;;) {
    const t = children[n], next = children[n + 1];
    if (isText(t)) at += /^\S*/.exec(t.content.slice(at))[0].length;
    if (inLink()) { n = children.findIndex((c, i) => i > n && c.type === "link_close"); at = 0; continue; }
    if (isText(t) && at < t.content.length) return [n, at];
    const goesOn = next && (next.nesting === -1 || next.content.startsWith("</") || (isText(next) && !/^\s/.test(next.content)));
    if (!goesOn) return [n, at];
    n++; at = 0;
  }
}

/** Puts html after the letter with this number. `inlines` are the tokens that hold a line's text: one, or one for each box in a table row. */
function putAfter(inlines, letter, html) {
  for (const { children } of inlines) {
    for (const [n, t] of children.entries()) {
      const letters = [...wordsOf(t).matchAll(/[\p{L}\p{N}]/gu)];
      if (letter > letters.length) { letter -= letters.length; continue; }
      const last = letters[letter - 1], [i, at] = settle(children, n, isText(t) ? last.index + last[0].length : 0), spot = children[i];
      if (spot.type !== "text" || at >= spot.content.length) children.splice(i + 1, 0, raw("html_inline", html));
      else children.splice(i, 1, raw("text", spot.content.slice(0, at)), raw("html_inline", html), raw("text", spot.content.slice(at)));
      return;
    }
  }
}

/** Puts a line's labels in its text, and returns the notes they open. Works from the last label back, so none moves the next one's place. */
function putLabels(inlines, labels, newId, club) {
  return labels.map((label) => [label, newId()]).reverse().map(([label, id]) => {
    putAfter(inlines, label.end, " " + labelHtml(label, id, club));
    return noteHtml(label, id);
  }).reverse().join("");
}

export function sourceMode({ sources, parts, club }) {
  const pages = Map.groupBy(Object.entries(parts).map(([id, line]) => ({ id, ...line })), (line) => line.page);
  const addresses = new Set([...pages.keys()].map((page) => `/${page.replace(/\/index$/, "")}/`));
  let built = new Map(); // each page built so far: its lines, and how they differ from its list

  function plugin(md) {
    md.core.ruler.push("sources", (state) => {
      if (state.env.view !== "sources") return;
      const page = state.env.page.filePathStem.slice(1), name = nameOf(page), about = tidy(String(state.env.description ?? ""));
      const lines = partsOf(state.tokens, name, String(state.env.title));
      if (about) lines.unshift({ id: `${name}.summary`, section: "Summary", kind: "p", text: about });
      if (!pages.has(page)) { built.set(page, { lines, changes: [{ what: "page", now: page }] }); return; }
      const { pairs, changes } = compareLines(pages.get(page), lines), after = new Map();
      built.set(page, { lines, changes });
      let count = 0;
      const newId = () => `source-${++count}`;
      const follow = (token, html) => after.set(token, (after.get(token) ?? "") + html);
      for (const [{ kind, open, words }, line] of pairs) {
        if (!open) continue; // the description, which only the lists of techniques and templates show
        if (!words.length) { // a picture or a block of code: one label under it, for all its words together
          const caption = tidy(open.content.replace(/<[^>]*>/g, "")) || "This picture";
          for (const label of labelsFor({ text: caption, links: line.links.map(({ Covers, ...link }) => link) }, sources)) {
            const id = newId();
            follow(open, `<p class="picture-source">${labelHtml(label, id, club)}</p>${noteHtml(label, id)}`);
          }
          continue;
        }
        open.attrSet("data-part", line.id);
        const last = state.tokens.indexOf(words.at(-1));
        const end = kind === "row" ? state.tokens.find((t, i) => i > last && t.type === "table_close") : state.tokens[last + 1]; // the table, or the paragraph
        follow(end, putLabels(words, labelsFor(line, sources), newId, club));
      }
      state.tokens = state.tokens.flatMap((t) => (after.get(t) ? [t, raw("html_block", after.get(t) + "\n")] : [t]));
    });
  }

  return {
    plugin,
    /** Every line of the pages built so far. The source list is made from this. */
    lines: () => [...built].flatMap(([page, { lines }]) => lines.map(({ id, section, kind, text }) => ({ id, page, section, kind, text }))),
    /** How the pages built since the last call differ from their lists. Call it once after each build. */
    changes: () => {
      const gone = [...pages.keys()].filter((page) => !built.has(page)).map((page) => ({ page, what: "page", was: page }));
      const all = [...built].flatMap(([page, { changes }]) => changes.map((change) => ({ page, ...change })));
      built = new Map();
      return [...all, ...gone];
    },
    /** The same address with sources showing, if there is one. */
    withSources: (url) => {
      const [, address, rest] = /^([^?#]*)(.*)$/s.exec(url);
      return address && addresses.has(address) ? `${address}sources/${rest}` : url;
    },
    /** A page's description with its labels, for the lists of techniques and templates. */
    summaryHtml(page, description) {
      const text = String(description ?? "");
      if (!text) return "";
      const name = nameOf(page), line = parts[`${name}.summary`], inline = { children: [raw("text", text)] };
      const labels = line && plain(line.text) === plain(text) ? labelsFor(line, sources) : []; // the page itself reports a change
      let count = 0;
      const notes = putLabels([inline], labels, () => `source-${name}-${++count}`, club);
      return `<p>${inline.children.map((t) => (t.type === "text" ? escape(t.content) : t.content)).join("")}</p>${notes}`;
    },
  };
}
