// Reads settings.yml and stops with a plain message if something is wrong.
import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";

export const TBA = "To be announced";
const TEXT = ["name", "status_label", "tagline", "description", "intro", "intro_short", "disclaimer", "contact_email", "join_link", "course_request_link", "address"];
const MEETING = ["date", "time", "room", "topic", "technique", "slides"];

export function markdownFiles(dir = "content") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) return markdownFiles(p);
    return e.name.endsWith(".md") ? [p] : [];
  });
}

export function unfinishedFiles() {
  return markdownFiles().filter((f) => /^placeholder:\s*true|\[Placeholder|\[CHECK\]/m.test(fs.readFileSync(f, "utf8")));
}

const text = (v) => String(v ?? "").trim();
const isRealDate = (d) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().startsWith(d);
};

export function parseSettings(source, env = {}) {
  const problems = [];
  let s;
  try {
    // JSON_SCHEMA keeps dates as the text that was typed.
    s = yaml.load(source, { schema: yaml.JSON_SCHEMA }) || {};
  } catch (e) {
    const line = e.mark ? ` near line ${e.mark.line + 1}` : "";
    throw new Error(`settings.yml can't be read${line}. Look for a missing quotation mark or uneven spaces.\n(${e.reason || e.message})`);
  }

  for (const k of TEXT) s[k] = text(s[k]);
  if (!s.name) problems.push(`"name" is empty. The site needs a name.`);
  if (typeof s.launched !== "boolean") problems.push(`"launched" must be true or false, without quotation marks.`);
  if (s.join_link && !/^https:\/\/\S+$/.test(s.join_link)) problems.push(`"join_link" must start with https:// and have no spaces.`);
  if (s.course_request_link && !/^https:\/\/\S+$/.test(s.course_request_link)) problems.push(`"course_request_link" must start with https:// and have no spaces.`);
  if (s.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.contact_email)) problems.push(`"contact_email" doesn't look like an email address.`);

  if (!s.address && env.SITE_ADDRESS) s.address = env.SITE_ADDRESS;
  if (s.address && URL.canParse(s.address) && /^https?:\/\/\S+$/.test(s.address)) {
    s.address = s.address.replace(/\/*$/, "/");
  } else if (s.address) {
    problems.push(`"address" must be a full web address that starts with https://`);
    s.address = "";
  }
  s.pathPrefix = s.address ? new URL(s.address).pathname : "/";

  const usual = s.usual_meeting || {};
  s.usual_meeting = { day: text(usual.day), time: text(usual.time), room: text(usual.room) };

  if (s.meetings && !Array.isArray(s.meetings)) problems.push(`"meetings" must be a list. Each meeting starts with "  - date:".`);
  s.meetings = (Array.isArray(s.meetings) ? s.meetings : []).map((m, i) => {
    const out = Object.fromEntries(MEETING.map((k) => [k, text(m?.[k])]));
    const bad = (why) => problems.push(`Meeting ${i + 1}: ${why}`);
    if (!isRealDate(out.date)) bad(`the date "${out.date}" isn't a real date written like "2027-02-09".`);
    if (out.technique && !fs.existsSync(`content/techniques/${out.technique}.md`)) bad(`there is no technique page called "${out.technique}".`);
    if (out.slides && !/^https:\/\/\S+$/.test(out.slides)) {
      const here = path.basename(out.slides) === out.slides && fs.existsSync(`content/slides/${out.slides}`);
      if (here) out.slides = `/slides/${encodeURIComponent(out.slides)}`;
      else bad(`the slides "${out.slides}" aren't in content/slides, and aren't a link that starts with https://`);
    }
    return out;
  });
  s.meetings.sort((a, b) => a.date.localeCompare(b.date));

  if (problems.length) throw new Error(`settings.yml needs fixing:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  s.fullName = s.status_label ? `${s.name} – ${s.status_label}` : s.name;
  return s;
}

export function loadSettings() {
  const file = process.env.SETTINGS_FILE || "settings.yml";
  const s = parseSettings(fs.readFileSync(file, "utf8"), process.env);
  const left = unfinishedFiles();
  if (s.launched && left.length) {
    throw new Error(`"launched" is true, but these pages still have placeholders or [CHECK] marks:\n${left.map((f) => `  - ${f}`).join("\n")}`);
  }
  return s;
}
