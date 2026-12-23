// Checks how Source Mode notices that a page no longer matches its list of sources. The lines here are made up.
import test from "node:test";
import assert from "node:assert/strict";
import { compareLines, plain, explain } from "./compare-lines.mjs";

// A line is its words, or its headings and its words.
const lines = (...texts) => texts.map((t) => (Array.isArray(t) ? { section: t[0], text: t[1] } : { section: "Steps", text: t })).map((l) => ({ id: "demo.steps.p1", kind: "p", ...l }));
const changes = (was, now) => compareLines(lines(...was), lines(...now)).changes.map(({ what, was, now }) => [what, was, now]);

test("numbers, signs, brackets, capitals, question marks and table bars count", () => {
  for (const [a, b] of [["It took 14.2 days.", "It took 1.42 days."], ["after 1, 3 and 7 days", "after 13 and 7 days"], ["NO₃⁻", "NO₃⁺"], ["x − 4", "x + 4"], ["a -4 b", "a 4 b"],
    ["(a + b) / c", "a + (b / c)"], ["p < .05", "p < .5"], ["f′ · g", "f · g′"], ["50% off", "50 off"], ["7–11 years", "711 years"], ["NASA · DNA", "N A S A D N A"],
    ["CO₃²⁻", "Co₃²⁻"], ["Don't use weight, skin", "Don't. Use weight, skin"], ["4 weeks | 32% | 64%", "4 weeks 32% | 64%"], ["It works.", "It works?"], ["it doesn't work", "it ~~doesn't~~ work"]]) assert.notEqual(plain(a), plain(b), `${a} / ${b}`);
});

test("commas, full stops, colons, quotes, dashes and spaces don't count", () => {
  for (const [a, b] of [["Stop, look – and “listen”: now.", "Stop! look - and listen now"], ["it's 14.2.", "it’s  14.2"], ["7–11", "7-11"], ["𝑥-3", "𝑥 3"]]) assert.equal(plain(a), plain(b));
});

test("a deleted line is named, and the lines after it still match", () => {
  const found = compareLines(lines("One.", "Two.", "Three.", "Four."), lines("Two.", "Three.", "Four."));
  assert.deepEqual(found.changes, [{ what: "line", was: "One.", now: undefined }]);
  assert.deepEqual([...found.pairs].map(([line, listed]) => [line.text, listed.text]), [["Two.", "Two."], ["Three.", "Three."], ["Four.", "Four."]]);
});

test("a new line and an edited line", () => {
  assert.deepEqual(changes(["One.", "Two."], ["One.", "One and a half.", "Two."]), [["line", undefined, "One and a half."]]);
  assert.deepEqual(changes(["One.", "Two.", "Three."], ["One.", "Too.", "Three."]), [["line", "Two.", "Too."]]);
});

test("an edited line is shown with the line it came from, even beside a deleted one", () => {
  assert.deepEqual(changes(["Put your keys in the bowl.", "Say each name out loud twice.", "Rest."], ["Say each name out loud.", "Rest."]),
    [["line", "Put your keys in the bowl.", undefined], ["line", "Say each name out loud twice.", "Say each name out loud."]]);
});

test("a heading that's renamed, deleted or added is named once, and only as what it is", () => {
  const was = [["Why", "One."], ["Practice", "Two."], ["Practice › At home", "Three."], ["Mistakes", "Four."], ["Mistakes", "Five."]];
  const now = (change) => was.map(([section, text]) => [change(section, text), text]);
  assert.deepEqual(changes(was, now((s) => s.replace("Practice", "Try it"))), [["heading", "Practice", "Try it"]]);
  assert.deepEqual(changes(was, now((s) => s.replace("Mistakes", "Practice › At home"))), [["heading", "Mistakes", undefined]]);
  assert.deepEqual(changes(was, now((s, t) => (t === "Five." ? "Doubles your grade" : s))), [["heading", undefined, "Doubles your grade"]]);
  assert.deepEqual(changes(was, now((s) => s.replace("Mistakes", "Practice › Mistakes"))), []); // smaller, with the same words
});

test("a heading with nothing under it counts too", () => {
  const empty = { ...lines(["When n > 30 › Why", "Why"])[0], kind: "heading" };
  assert.deepEqual(compareLines(lines("One."), [...lines("One."), empty]).changes.map((c) => c.now), ["When n > 30", "Why"]);
  assert.deepEqual(compareLines([...lines("One."), empty], [...lines("One."), empty]).changes, []);
});

test("the message shows old and new words, by page", () => {
  const long = `${"Many words come first here. ".repeat(6)}The end`;
  const text = explain([
    { page: "techniques/demo", what: "line", was: "Rough is fine.", now: "Messy is fine." },
    { page: "techniques/demo", what: "line", was: "Gone." },
    { page: "techniques/demo", what: "heading", was: "Steps", now: "Stages" },
    { page: "techniques/demo", what: "heading", was: "Mistakes" },
    { page: "techniques/demo", what: "line", was: `${long} was 14.2.`, now: `${long} was 1.42.` },
    { page: "evidence", what: "page", was: "evidence" },
    { page: "techniques/new", what: "page", now: "techniques/new" },
  ]);
  assert.equal(text, `techniques/demo
  Line was:     Rough is fine.
  Line now:     Messy is fine.
  Deleted line: Gone.
  Heading was:  Steps
  Heading now:  Stages
  Deleted heading: Mistakes
  Line was:     …Many words come first here. The end was 14.2.
  Line now:     …Many words come first here. The end was 1.42.
evidence
  This page is gone, but the list still has it.
techniques/new
  This page is new. Nobody has checked where its lines come from.`);
});

test("a long list of changes is cut short", () => {
  const text = explain(Array.from({ length: 40 }, (_, n) => ({ page: "evidence", what: "line", now: `Line ${n}` })));
  assert.equal(text.split("\n").length, 14);
  assert.match(text, /and 28 more on this page$/);
});
