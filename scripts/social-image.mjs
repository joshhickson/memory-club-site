// Redraws theme/assets/social.png, the picture shown when someone shares a link.
// It has no words in it, so it stays right when the club's name or label changes.
import { serve, openBrowser } from "./browser.mjs";
const server = await serve();
const browser = await openBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "light" });
await page.goto(server.at("/"));
await page.evaluate(() => document.body.replaceChildren(document.querySelector(".house")));
await page.addStyleTag({ content: `
  body { display: grid; place-items: center; height: 630px; background: #fff3f1; }
  .house { width: 1000px; } .roof { height: 90px; } .room span { display: none !important; } .room svg { height: 105px; margin-top: 8px; }` });
await page.screenshot({ path: "theme/assets/social.png" });
await browser.close();
server.close();
