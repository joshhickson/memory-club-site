// Splits a page into lines: one per paragraph, step, bullet, table row, row of table headings, quote or caption.
// Source Mode puts sources on these lines. The source list in the private memory-club-hq repo is made from them.

const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f’']/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
const altText = (html) => [...html.matchAll(/\balt="([^"]*)"/g)].map((m) => m[1]).join(" ");
export const tidy = (s) => s.replace(/[\s\u00a0]+/g, " ").trim();

/** The words in a piece of a line. A picture counts as its description, and crossed-out words keep their marks. */
export function wordsOf({ type, content }) {
  if (type === "text" || type === "code_inline" || type === "image") return content;
  if (type === "s_open" || type === "s_close") return "~~";
  if (type === "html_inline") return /^<\/?(s|del|strike)\b/i.test(content) ? "~~" : altText(content);
  return type.endsWith("break") ? " " : "";
}
const inlineText = (t) => t.children.map(wordsOf).join("");

// Most list items hold a paragraph that gets no tag of its own on the page, so the item's own tag stands in for it.
const opener = (tokens, i) => (tokens[i].hidden ? tokens.slice(0, i).findLast((t) => t.type === "list_item_open") : tokens[i]);

/**
 * Finds every line in a page's Markdown tokens. `section` is the headings it's under. Lines above the first heading are
 * under the page's title. `open` is the token that starts a line, and `words` are the tokens that hold its text.
 */
export function partsOf(tokens, page, title) {
  const out = [], stack = [], count = {};
  let path = [{ level: 1, text: title, slug: "top" }], row = null;
  const line = (path, kind, text, open, words) => {
    const id = [page, ...path.map((h) => h.slug), kind].join(".");
    for (const h of path) h.used = true;
    return { id: id + (count[id] = (count[id] ?? 0) + 1), section: path.map((h) => h.text).join(" › "), kind, text, open, words };
  };
  const add = (kind, text, open, words = []) => { if (/[\p{L}\p{N}]/u.test(text)) out.push(line(path, kind, tidy(text), open, words)); };

  tokens.forEach((t, i) => {
    if (t.type === "heading_open") {
      const text = tidy(inlineText(tokens[i + 1])), level = Math.max(2, Number(t.tag[1]));
      if (t.tag === "h1" && text === title) return;
      path = [...path.filter((h) => h.level < level && (h.level > 1 || level > 2)), { level, text, slug: slug(text) }];
      out.push({ heading: path, open: t });
    }
    if (t.type === "tr_open") row = { open: t, cells: [], words: [] };
    if (t.type === "tr_close") {
      add(stack.includes("thead") ? "head" : "row", row.cells.join(" | "), row.open, row.words);
      row = null;
    }
    if (t.nesting === 1) stack.push(t.type.replace(/_open$/, ""));
    if (t.nesting === -1) stack.pop();
    if (t.type === "html_block") add("html", `${altText(t.content)} ${t.content.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")}`, t);
    if (t.type === "fence" || t.type === "code_block") add("code", t.content, t);
    if (t.type !== "inline" || stack.includes("heading")) return;
    if (row) { row.cells.push(tidy(inlineText(t))); row.words.push(t); return; }
    const list = stack.findLast((s) => s === "ordered_list" || s === "bullet_list");
    add(list ? (list === "ordered_list" ? "step" : "item") : stack.includes("blockquote") ? "quote" : "p", inlineText(t), opener(tokens, i - 1), [t]);
  });

  // The headings show in each line's section. One with no lines under it counts as a line itself.
  return out.reverse().flatMap(({ heading, ...rest }) => (!heading ? [rest] : heading.at(-1).used ? [] : [line(heading, "heading", heading.at(-1).text, rest.open, [])])).reverse();
}
