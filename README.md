# Memory Club website

**Created:** 2026-12-22 · **Updated:** 2026-12-29

[memoryclub.org](https://memoryclub.org/): free memory techniques anyone can use. Local clubs use the site too, and each has [a page of its own](#local-clubs). You can run it from GitHub in a web browser, with nothing to install and no code to write. There's one exception: changing the words on the technique pages, the templates, Start Here or Evidence takes a computer that's set up for it. See [Source Mode](#source-mode).

- **`settings.yml`** holds every fact that may change: the site's name, headline, address and contact address, and the Sierra College club's label, sign-up link and meetings.
- **`content/`** holds the words, one file per page.
- **`theme/`** holds the design. You can leave it alone.
- **`sources.json`** says where each line comes from. A script makes it, so don't edit it by hand. See [Source Mode](#source-mode).

Saving a change here doesn't change the public site. The public site changes only when someone publishes it.

## Edit a page

1. Sign in to GitHub and open this repository.
2. Open the `content` folder, then the file for your page. Technique pages are in `content/techniques`.
3. Click the pencil button ("Edit this file").
4. Change the words. Leave the lines between the two `---` marks at the top as they are, unless you're changing the title or description. On a technique, a template, Start Here or Evidence, new words also need [a checked source](#source-mode).
5. Click **Commit changes**, say what you changed, and confirm.
6. [Publish the change](#publish-a-change).

`## ` starts a heading, `- ` starts a list item, `**bold**` makes bold text, and `[words](/clubs/)` makes a link. Write `{club}` where you want the site's name.

## Add a meeting

Meetings show on the Sierra College club's page.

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

## Source Mode

Source Mode is the switch that shows where each line comes from. It's on the ten techniques, the six templates, the lists of both, Start Here and Evidence. The list behind it is `sources.json`.

**If the words on those pages change, the site won't publish until the list matches them again.** The error shows the old words and the new ones.

- **These count:** words, numbers, signs, capitals, question marks, titles, headings, tables and crossed-out words.
- **These don't:** commas, full stops, colons, quotes, dashes, bold and links.

In a hurry? Put the old words back, and the site will publish.

To keep the new words, you need a computer with the private `memory-club-hq` repository beside this one, plus Python and Node:

1. Run `npm install` in this folder, if you haven't yet.
2. Follow "When a page changes" in `memory-club-hq/sources/README.md`. That makes a new `sources.json`.
3. Commit `sources.json` here, together with the page.
4. [Publish the change](#publish-a-change).

## Local clubs

The site speaks to anyone. Everything about joining, meetings and officers goes on a club's own page, in `content/clubs`. The Clubs page lists them. So far there's one, for Sierra College.

- **On the day the Sierra College club is declared,** set `club_label` in `settings.yml` to `"Interest Group"`. The page then shows the college's label and explains it. When the sign-up form opens, add its link as `join_link`.
- **When the college makes it an official club,** set `club_label` back to `""`, and change the first line of `content/clubs/sierra-college.md` and its description.
- **`memoryclub.org/join` and `/meetings` are old addresses.** They send people to the Sierra College page. Keep `/join` working: the club's printed flyer has a code that opens it.
- **The Exit Ticket** is a worksheet for club meetings. It says `for_clubs: true`, so the Clubs page links to it and the Templates page doesn't list it.

## Student Resources

`content/student-resources` has a page for each campus, and a folder of course pages beside it.

- **To add a campus or course,** copy how Sierra College and Calculus 1 are done, and add a link on the page above it. Say that the college didn't make or approve the pages.
- **The two Calculus 1 pages, the PDF and the picture are made by a script** in the private `memory-club-hq` repository, in `courses/MATH-0030/public`. Don't edit them by hand.
- **Formulas** go between dollar signs, such as `$x^2$`. This works only in this folder.
- **The request form's link** is `course_request_link` in `settings.yml`. While it's empty, the page says the form isn't open yet.
- Source Mode doesn't cover these pages.

## Launch the site for the first time

**Don't start until the site's owner has decided to go public.** Get their OK for step 4 in particular: it makes everything in this repository public, including its history and the names on past commits.

1. Finish the words. No page may contain `[CHECK]` or `[Placeholder`, and no page may say `placeholder: true` at the top. Publishing stops if one does.
2. Read `QUESTIONS.md` and settle what's open.
3. In `settings.yml`, fill in `contact_email`. `address` is already set to the site's domain. If you won't use that domain, make it `""`.
4. In **Settings → General → Danger Zone**, change the repository's visibility to public. GitHub's free plan needs this for a website.
5. In **Settings → Pages**, under "Build and deployment", set **Source** to **GitHub Actions**.
6. If the site has its own domain, enter it under **Custom domain** on the same page and click **Save**. Only then change the domain's DNS records, using the table in `DOMAIN.md`. Wait until GitHub says the check passed, then turn on **Enforce HTTPS**.
7. In `settings.yml`, change `launched: false` to `launched: true`.
8. Follow [Publish a change](#publish-a-change).
9. Open the site on a phone and a computer, and try a few links.

## Who owns the site

The person who made this site owns it: this repository, the domain and the site's own words, drawings and design. The Sierra College club uses it with the owner's permission. The club doesn't own it, so it isn't handed over when officers change.

**License:** the code is under the MIT License, so anyone may reuse it. The words, drawings, logo and name are all rights reserved. [LICENSE](LICENSE) says exactly what's covered.

## Let someone help run the site

1. Agree with the owner on what the person will do.
2. Ask them to turn on two-factor sign-in for their GitHub account.
3. Add them under **Settings → Collaborators**. The repository and the domain stay with the owner.
4. Have them edit a page and publish it while you watch.
5. If they'll change the technique pages, the owner also gives them access to the private `memory-club-hq` repository. Those pages can't be changed without it.
6. Remove the access of anyone who has left.

The club's sign-up form and its answers belong to the club. When officers change, give the new officers access to them, and update `join_link` in `settings.yml` if the form changes.

## For someone who codes

You need Node 22 or newer. Run these in this folder:

| Command | What it does |
|---|---|
| `npm install` | Gets the tools. The first time, also run `npx playwright install chromium` |
| `npm start` | Shows the site at the address it prints. Restart it after changing `settings.yml` |
| `npm test` | Tests the settings file's error messages, and how Source Mode places its labels |
| `npm run check` | Builds the site, then checks links, accessibility, widths, outside requests, banned phrases, printing and Source Mode. It takes a minute or two |
| `npm run screenshots` | Saves pictures of every page in `screenshots/` |
| `npm run social-image` | Redraws the picture used when someone shares a link |

The code for Source Mode is in `scripts/parts.mjs` (splits a page into lines), `scripts/compare-lines.mjs` (finds what changed), `scripts/source-notes.mjs` (what a label and its note say) and `scripts/source-mode.mjs` (puts them on the page).

The site is built with [Eleventy](https://www.11ty.dev/). `DECISIONS.md` explains the choices, and `CONTRIBUTING.md` has the rules for words and pictures.
