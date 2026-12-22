// Used by the publish button. Refuses to publish until settings.yml says launched: true.
import { loadSettings } from "./settings.mjs";

const key = (a) => {
  const u = new URL(a);
  return u.host + u.pathname.replace(/\/*$/, "/");
};

try {
  const club = loadSettings();
  if (!club.launched) throw new Error(`Not published. "launched" is still false in settings.yml.`);
  const given = process.env.SITE_ADDRESS;
  if (given && key(given) !== key(club.address)) {
    throw new Error(`Not published. "address" in settings.yml is ${club.address}, but GitHub Pages will use ${given}. Make them match, or empty "address".`);
  }
  console.log("Ready to publish.");
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
