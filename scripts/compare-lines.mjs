// Compares a page with the list of its lines in sources.json, and says in plain words what changed.

const LIGHT = /[-‐‑‒–—.,:;!…'"‘’“”]/g;

/**
 * The words that count when we ask whether a line changed. Commas, full stops, colons, quotes and dashes don't, except
 * inside a number: 14.2 isn't 142. Everything else does, capitals and signs included. The source list has the same rule.
 */
export const plain = (text) => text.replace(LIGHT, (mark, at) => {
  const before = text.slice(Math.max(0, at - 2), at), after = text[at + 1] ?? "", dash = /[-‐‑‒–—]/.test(mark);
  const inNumber = /[0-9]/.test(after) && (/[0-9]$/.test(before) || ((dash || mark === ".") && !/\p{L}$/u.test(before)));
  return inNumber ? (dash ? "-" : mark) : " ";
}).replace(/\s+/g, " ").trim();

/** A page's headings and lines, in the order they're read. */
function outline(lines) {
  const out = [];
  let path = [];
  for (const line of lines) {
    if (!line.id.endsWith(".summary")) { // a page's description isn't under a heading
      const now = line.section.split(" › "), from = now.findIndex((name, i) => name !== path[i]);
      if (from >= 0) out.push(...now.slice(from).map((text) => ({ what: "heading", text })));
      path = now;
    }
    if (line.kind !== "heading") out.push({ what: "line", text: line.text, line });
  }
  return out.map((item) => ({ ...item, plain: plain(item.text) }));
}

/** How many of their words two texts share, from 0 to 100. */
function likeness(a, b) {
  const one = a.split(" "), two = b.split(" "), left = new Map();
  for (const w of one) left.set(w, (left.get(w) ?? 0) + 1);
  const shared = two.filter((w) => left.get(w) > 0 && left.set(w, left.get(w) - 1)).length;
  return Math.round((200 * shared) / (one.length + two.length));
}

/**
 * Pairs each line on the page with the same line in the list, even when lines around it were added or deleted.
 * What's left over is returned as changes, each with the old words, the new words or both.
 */
export function compareLines(listed, lines) {
  const a = outline(listed), b = outline(lines), pairs = new Map(), changes = [];
  // How well two items go together: the same words above all, then half or more of the same words.
  const fit = (x, y) => (x.what !== y.what ? 0 : x.plain === y.plain ? 1e6 : likeness(x.plain, y.plain) >= 50 ? likeness(x.plain, y.plain) : 0);
  // best[i][j]: the best total fit from item i of the list and item j of the page on, keeping both in order.
  const best = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], best[i + 1][j + 1] + fit(a[i], b[j]));

  let gone = [], added = [];
  const settle = () => { // the only one gone and the only one added in the same place are one change
    for (const what of ["heading", "line"]) {
      const was = gone.filter((x) => x.what === what), now = added.filter((x) => x.what === what);
      if (was.length === 1 && now.length === 1) changes.push({ what, was: was[0].text, now: now[0].text });
      else changes.push(...was.map((x) => ({ what, was: x.text, now: undefined })), ...now.map((x) => ({ what, was: undefined, now: x.text })));
    }
    gone = []; added = [];
  };
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    const score = i < a.length && j < b.length ? fit(a[i], b[j]) : 0;
    if (score && best[i][j] === best[i + 1][j + 1] + score) {
      settle();
      if (a[i].plain !== b[j].plain) changes.push({ what: a[i].what, was: a[i].text, now: b[j].text });
      else if (b[j].line) pairs.set(b[j].line, a[i].line);
      i++; j++;
    } else if (j === b.length || (i < a.length && best[i][j] === best[i + 1][j])) gone.push(a[i++]);
    else added.push(b[j++]);
  }
  settle();
  return { pairs, changes };
}

/** A long line, cut so that the part that changed is in view. */
function cut(text, other = "") {
  let at = 0;
  while (at < text.length && text[at] === other[at]) at++;
  const start = at > 80 ? text.lastIndexOf(" ", at - 40) + 1 : 0;
  return (start ? "…" : "") + text.slice(start, start + 200) + (text.length > start + 200 ? "…" : "");
}

/** What changed, page by page, for the person who has to fix it. */
export function explain(changes, most = 12) {
  const say = (label, text) => `  ${`${label}: `.padEnd(14)}${text}`;
  return [...Map.groupBy(changes, (c) => c.page)].map(([page, all]) => [
    page,
    ...all.slice(0, most).flatMap(({ what, was, now }) => {
      if (what === "page") return [now ? "  This page is new. Nobody has checked where its lines come from." : "  This page is gone, but the list still has it."];
      const What = what === "heading" ? "Heading" : "Line";
      if (was && now) return [say(`${What} was`, cut(was, now)), say(`${What} now`, cut(now, was))];
      return [now ? say(`New ${what}`, cut(now)) : say(`Deleted ${what}`, cut(was))];
    }),
    ...(all.length > most ? [`  …and ${all.length - most} more on this page`] : []),
  ].join("\n")).join("\n");
}
