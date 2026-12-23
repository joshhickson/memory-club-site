// What a label in Source Mode says, and the note it opens.

// What the source list calls each kind of source, what visitors see, and which color it gets.
const KINDS = {
  "memory teacher": ["Teacher", "teacher"],
  "college study guide": ["Guide", "guide"],
  "guide by a researcher": ["Guide", "guide"],
  "teaching site": ["Guide", "guide"],
  "news or popular book": ["Book", "guide"],
  "lab experiment": ["Study", "study"],
  "class or real-life experiment": ["Study", "study"],
  "survey or observation": ["Study", "study"],
  "review of studies": ["Review", "study"],
  "many studies combined": ["Review", "study"],
  "textbook": ["Textbook", "textbook"],
  "official reference": ["Reference", "textbook"],
};
const KIND_ORDER = Object.keys(KINDS);
const SAYS_ORDER = ["backs it", "backs some of it", "background", "disagrees"];
const FREE_SUMMARY = "free\u00a0summary"; // the two words stay on one line
const REMARK = { "backs some of it": " <i>(backs part of it)</i>", "background": " <i>(background)</i>" };

export const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const host = (url) => new URL(url).host.replace(/^www\./, "");
// Is this address part of the free copy? It is on the same website, except on doi.org, which only sends you on to other websites.
const inFreeCopy = (url, copy) => (host(url) === "doi.org" ? url.toLowerCase() === copy.toLowerCase() : host(url) === host(copy));
const and = (list) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0] ?? "");
const letters = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const count = (s) => [...letters(s)].length;

/** How many letters and digits there are up to the end of these words. Counting only those means a changed comma or a table's lines don't matter. */
function endOf(words, text) {
  let line = text, at = text.indexOf(words);
  if (at < 0) { line = letters(text); at = line.indexOf(letters(words)); }
  if (at < 0) throw new Error(`sources.json has a source for “${words}”, but those words aren't in “${text}”`);
  return count(line.slice(0, at)) + count(words);
}

/** What to call a place in a source. Paid papers have a summary anyone can read. */
function placeOf(link, source) {
  const where = link["Where in it"] ?? "";
  if (source.Cost.includes("summary") && /^(the page|Abstract)$/.test(where)) return FREE_SUMMARY;
  return where === "the page" ? "" : where.replace(/^Abstract/, "summary");
}

/** Where a place's link goes. If it's a page in a PDF, the link opens that page, in a copy anyone can read. */
function addressOf(link, source) {
  const page = /PDF pp?\. (\d+)/.exec(link["Where in it"])?.[1];
  const pdf = page && [link["Direct link"], source["Free copy"], source.Link].find((url) => /\.pdf$|\/_?pdf\//i.test(url ?? ""));
  return pdf ? `${pdf}#page=${page}` : link["Direct link"] ?? source["Free copy"] ?? source.Link;
}

/** One label for each stretch of words that has its own sources, in the order they end. */
export function labelsFor({ text, links }, sources) {
  const labels = new Map();
  for (const link of links) {
    const words = link.Covers ?? text;
    if (!labels.has(words)) labels.set(words, { words, end: endOf(words, text), own: false, missing: false, items: [] });
    const label = labels.get(words), source = sources[link.Source];
    if (link.Source === "missing") { label.missing = true; continue; }
    if (link.Claim === "our own work") { label.own = true; continue; }
    let item = label.items.find((i) => i.source === source && i.says === link.Says);
    if (!item) label.items.push(item = { source, says: link.Says, places: [] });
    const where = placeOf(link, source), url = addressOf(link, source);
    if (!item.places.some((p) => p.where === where && p.url === url)) item.places.push({ where, url });
  }
  for (const { items } of labels.values()) {
    items.sort((a, b) => SAYS_ORDER.indexOf(a.says) - SAYS_ORDER.indexOf(b.says) || KIND_ORDER.indexOf(a.source.Kind) - KIND_ORDER.indexOf(b.source.Kind));
  }
  return [...labels.values()].sort((a, b) => a.end - b.end || a.words.length - b.words.length);
}

/** The label itself: a button when there's a note to open, plain text when there isn't. */
export function labelHtml({ items, own, missing }, id, club = "Memory Club") {
  const distinct = (list) => new Set(list.map((i) => i.source)).size;
  const backing = items.filter((i) => i.says.startsWith("backs")), background = items.filter((i) => i.says === "background");
  const named = backing.length ? backing : background, [first] = named; // a background source doesn't count as one more that backs the words
  const against = distinct(items.filter((i) => i.says === "disagrees")), more = distinct(named) - 1;
  const name = first && { "backs it": "", "backs some of it": "Partly ", "background": "Background: " }[first.says] + escape(first.source["Short name"]) + (more > 0 ? ` +${more}` : "");
  const no = against && `${first ? "" : "No source backs this · "}<em>${against} disagree${against > 1 ? "" : "s"}</em>`;
  return [
    items.length && `<button type="button" class="src ${first ? KINDS[first.source.Kind][1] : "against"}" popovertarget="${id}"><span class="vh">Source: </span>${[name, no].filter(Boolean).join(" · ")}</button>`,
    own && `<span class="own">${escape(club)}’s own</span>`,
    missing && `<span class="none">No source found yet</span>`,
  ].filter(Boolean).join(" ");
}

/** A source's name and the places in it. Places with their own link get one each. The rest share the link on the name. */
function placesHtml({ source, places }) {
  const own = [source.Link, source["Free copy"]];
  const urls = [...new Set(places.map((p) => p.url))];
  return and(urls.map((url, n) => {
    const where = and(places.filter((p) => p.url === url && p.where).map((p, i) => (n + i === 0 && /^\d+:\d/.test(p.where) ? `at ${p.where}` : p.where)));
    const name = n ? "" : source["Short name"], title = name && source.Cost === "buy or borrow" ? `, <cite>${escape(source.Title)}</cite>` : "";
    const inside = own.includes(url) && name ? [name] : [name, where], outside = own.includes(url) && name ? where : "";
    return `<a href="${escape(url)}">${escape(inside.filter(Boolean).join(", "))}</a>${title}${outside && `, ${escape(outside)}`}`;
  }));
}

function costHtml(source, places) {
  const copy = source["Free copy"];
  if (source.Cost === "free" && copy && !places.every((p) => inFreeCopy(p.url, copy))) return `<a href="${escape(copy)}">free copy</a>`;
  const cost = places.some((p) => p.where === FREE_SUMMARY) ? "paid paper" : source.Cost;
  return cost.length < 15 ? cost.replaceAll(" ", "&nbsp;") : cost;
}

/** The words a label covers, for the top of its note. A long stretch shows where it starts and where it ends. */
function quoteOf(words) {
  const text = words.split("|").map((box) => box.trim()).filter(Boolean).join(" · ");
  return text.length <= 110 ? text : `${text.slice(0, 60).replace(/\s+\S*$/, "")} … ${text.slice(-45).replace(/^\S*\s+/, "")}`;
}

/**
 * The note a label opens. Browsers show it when the label is pressed, with no script. Very old ones show it under the line.
 * It's a section, not a div, because the worksheets' print styles count divs.
 */
export function noteHtml({ words, items }, id) {
  if (!items.length) return "";
  const rows = items.map(({ source, says, places }) => {
    const [kind, color] = says === "disagrees" ? ["Disagrees", "against"] : KINDS[source.Kind];
    return `<li><b class="${color}">${kind}</b> <span>${placesHtml({ source, places })}${REMARK[says] ?? ""} ·&nbsp;${costHtml(source, places)}</span></li>`;
  });
  return `<section class="note" id="${id}" popover><p>“${escape(quoteOf(words))}”</p><ul>${rows.join("")}</ul><button type="button" popovertarget="${id}" popovertargetaction="hide">Close</button></section>`;
}
