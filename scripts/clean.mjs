// Empties the generated site folder, so old pages never linger.
import fs from "node:fs";
fs.rmSync("_site", { recursive: true, force: true });
