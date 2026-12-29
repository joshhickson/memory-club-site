// Checks that settings mistakes give a clear message. Run it with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseSettings } from "./settings.mjs";

const base = fs.readFileSync("settings.yml", "utf8");
const minimal = (extra) => `name: "Test Club"\nlaunched: false\n${extra}`;

test("the real settings file is valid", () => assert.ok(parseSettings(base).name));
test("the local club's label is a setting of its own, and stays out of the site's name", () => {
  const s = parseSettings(minimal('club_label: " Interest Group "'));
  assert.equal(s.club_label, "Interest Group");
  assert.equal(s.name, "Test Club");
  assert.equal(parseSettings(minimal("")).club_label, "");
});
test("the address sets the path for a project site and a custom domain", () => {
  assert.equal(parseSettings(minimal('address: "https://example.github.io/club"')).pathPrefix, "/club/");
  assert.equal(parseSettings(minimal('address: "https://example.org"')).pathPrefix, "/");
  assert.equal(parseSettings(minimal(""), { SITE_ADDRESS: "https://example.github.io/club" }).pathPrefix, "/club/");
});
test("meetings are sorted, and keep their dates as typed", () => {
  const s = parseSettings(minimal("meetings:\n  - date: 2027-03-09\n  - date: \"2027-02-09\""));
  assert.deepEqual(s.meetings.map((m) => m.date), ["2027-02-09", "2027-03-09"]);
});
for (const [what, extra, message] of [
  ["an impossible date", 'meetings:\n  - date: "2027-02-31"', /isn't a real date/],
  ["a missing slide file", 'meetings:\n  - date: "2027-02-09"\n    slides: "nope.pdf"', /aren't in content\/slides/],
  ["an unknown technique", 'meetings:\n  - date: "2027-02-09"\n    technique: "nope"', /no technique page/],
  ["an unsafe join link", 'join_link: "http://example.org"', /must start with https/],
  ["an unsafe request form link", 'course_request_link: "http://example.org"', /"course_request_link" must start with https/],
  ["a bad email", 'contact_email: "nope"', /doesn't look like an email/],
  ["a missing quotation mark", 'tagline: "oops', /can't be read near line/],
]) test(`${what} is explained`, () => assert.throws(() => parseSettings(minimal(extra)), message));
test("launched must be true or false", () => assert.throws(() => parseSettings('name: "Test Club"\nlaunched: "yes"'), /true or false/));
