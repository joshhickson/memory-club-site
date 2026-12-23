# Memory Club website

**Created:** 2026-12-22 · **Updated:** 2026-12-22

A small website for a student memory club. You can run it entirely from GitHub in a web browser. You don't need to install anything or write code.

- **`settings.yml`** holds every fact that may change: the club's name, its label, meetings, the join link, the contact address and the site's address.
- **`content/`** holds the words, one file per page.
- **`theme/`** holds the design. You can leave it alone.

Saving a change here doesn't change the public site. The public site changes only when someone publishes it.

## Edit a page

1. Sign in to GitHub and open this repository.
2. Open the `content` folder, then the file for your page. Technique pages are in `content/techniques`.
3. Click the pencil button ("Edit this file").
4. Change the words. Leave the lines between the two `---` marks at the top as they are, unless you're changing the title or description.
5. Click **Commit changes**, say what you changed, and confirm.
6. [Publish the change](#publish-a-change).

`## ` starts a heading, `- ` starts a list item, `**bold**` makes bold text, and `[words](/join/)` makes a link. Write `{club}` where you want the club's name.

## Add a meeting

1. Open `settings.yml` and click the pencil button.
2. Find `meetings:` near the bottom. For the first meeting only, delete the `[]` after it.
3. Copy the example block under it, and delete the `#` at the start of each line you copied. Keep the spaces after it, so the first line starts with two spaces and a dash.
4. Fill in the date as year-month-day, such as `"2027-02-09"`, then the time, room and topic. Leave `""` for anything you don't know.
5. If you have slides, first upload the PDF to `content/slides`, then type its file name next to `slides:`.
6. Click **Commit changes** and confirm.
7. [Publish the change](#publish-a-change).

## Publish a change

1. Open the **Actions** tab.
2. Click **Publish the site** on the left.
3. Click **Run workflow**, then the green **Run workflow** button.
4. Wait for the green check mark, which takes a few minutes.
5. Open the site and look at your change.

A red X means nothing was published, and the old site is still up. Click the run, then the step with the red X. The last lines say what to fix.

## Launch the site for the first time

**Don't start until the club has decided to go public.** Get the club's OK for step 4 in particular: it makes everything in this repository public, including its history and the names on past commits.

1. Finish the words. No page may contain `[CHECK]` or `[Placeholder`, and no page may say `placeholder: true` at the top. Publishing stops if one does.
2. Read `QUESTIONS.md` and settle what's open.
3. In `settings.yml`, fill in `join_link` and `contact_email`. `address` is already set to the club's domain. If you won't use that domain, make it `""`.
4. In **Settings → General → Danger Zone**, change the repository's visibility to public. GitHub's free plan needs this for a website.
5. In **Settings → Pages**, under "Build and deployment", set **Source** to **GitHub Actions**.
6. If the club has its own domain, enter it under **Custom domain** on the same page and click **Save**. Only then change the domain's DNS records, using the table in `DOMAIN.md`. Wait until GitHub says the check passed, then turn on **Enforce HTTPS**.
7. In `settings.yml`, change `launched: false` to `launched: true`.
8. Follow [Publish a change](#publish-a-change).
9. Open the site on a phone and a computer, and try the join link.

When the club is chartered, change `status_label` to `""`. Also update `intro`, `intro_short`, `disclaimer` and the "Interest Group" section of `content/about.md`. Then publish again.

## Hand over the site

1. Agree on the new site keeper and a second person who can step in.
2. Ask each of them to turn on two-factor sign-in for their GitHub account.
3. If this repository belongs to a person, create a GitHub organization for the club, with both of them as owners.
4. Move the repository there: **Settings → General → Danger Zone → Transfer ownership**.
5. In the new place, check that **Settings → Pages** still says **GitHub Actions**. Without a custom domain, the site's address changes, so update links and QR codes.
6. If there's a custom domain, move its registrar account to the club as well, and note when it renews.
7. Move the sign-up form and the contact address to club accounts, and update `settings.yml` if they change.
8. Have the new keeper edit a page and publish it while you watch.
9. Remove the access of anyone who has left.

## For someone who codes

You need Node 22 or newer. Run these in this folder:

| Command | What it does |
|---|---|
| `npm install` | Gets the tools. The first time, also run `npx playwright install chromium` |
| `npm start` | Shows the site at the address it prints. Restart it after changing `settings.yml` |
| `npm test` | Tests the settings file's error messages |
| `npm run check` | Builds the site, then checks links, accessibility, widths, outside requests, banned phrases and printing |
| `npm run screenshots` | Saves pictures of every page in `screenshots/` |
| `npm run social-image` | Redraws the picture used when someone shares a link |

The site is built with [Eleventy](https://www.11ty.dev/). `DECISIONS.md` explains the choices, and `CONTRIBUTING.md` has the rules for words and pictures.
