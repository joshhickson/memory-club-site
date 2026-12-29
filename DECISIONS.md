# Decisions: Memory Club website

**Created:** 2026-12-22 · **Updated:** 2026-12-29

Choices made while building, by S6a Bricks. None was confirmed by the user unless it says so.

| # | Choice | Why |
|---|---|---|
| 1 | The home page is a house with ten rooms, one per technique. Each room's picture and wall color return on that technique's page | It shows the memory palace idea instead of explaining it, and doesn't look like a template |
| 2 | Fonts are Caprasimo for headings and Atkinson Hyperlegible Next for text. Both are open licensed and stored in the repo | The text font was designed for readers with low vision. No outside requests |
| 3 | Settings are in `settings.yml`, with meetings in the same file | One place to edit, with notes beside each setting. Mistakes stop the build with a plain message |
| 4 | One setting, `address`, covers both `/<repo>/` and a custom domain. If it's empty, publishing uses the address GitHub gives | Nothing else to change when the domain changes |
| 5 | The publish button refuses to run while `launched` is false, while any page has `[CHECK]` or placeholder text, or if any check fails | Nothing can go public by accident |
| 6 | `launched` also controls `noindex` | One switch for launch |
| 7 | The picture for shared links has no words. The name and label are in the card's title | It stays right when the name or label changes. The picture appears only once an address is set |
| 8 | On small screens, "Menu" opens a list of pages in the header. It used to jump to the list at the bottom, which confused a blind reviewer | Works without JavaScript |
| 9 | JavaScript does two things: it skips past meetings on the home page, and shows a print button | The site is only rebuilt when published, so a passed meeting could otherwise look like the next one |
| 10 | S5's page names are used (`method-of-loci`, `peg-system`, `spaced-review`, `formula-images`), not the short names in the build brief | S5 allowed either. This leaves the links and text as written |
| 11 | S5's text is unchanged except for the items below | Prompt 5 says not to change any claim |
| 12 | Each template also has a plain text version | The Accessibility page says people can fill templates in as text files |

| 13 | `address` is `https://memoryclub.org/`, the domain the user registered on 2026-12-22 | Publishing now stops if GitHub is set to use any other address. The steps are in `DOMAIN.md` |
| 14 | The Evidence page uses S4b Door's text word for word. The build adds a hidden link target to each technique's entry | Each technique page links to its own entry |
| 15 | Launched on 2026-12-22, before S6b Fix's check | The user asked for it. The repository became public with its history, which shows the committer's name and GitHub's no-reply address |
| 16 | `intro` in `settings.yml` says who the club is for. It shows on the home and About pages and under every technique and template. `intro_short` goes at the top of those pages | Blind reviewers who landed on those pages couldn't tell what the site was |
| 17 | With no meeting set, the home and Meetings pages say so in one sentence instead of three "To be announced" rows | Reviewers read the empty rows as an abandoned site |
| 18 | New colors, taken from the user's screenshot: cream, greens, lime, amber and teal, with no purple (2026-12-22) | The user's choice |
| 19 | Everyone starts with light colors. A button in the header switches to dark, and the visitor's own browser remembers it. It uses one saved value, `theme`; `npm run check` still blocks any other storage | The user's choice (hub D-37). Without saving, the switch would reset on every page |
| 20 | New Home, About and Join wording: a headline that says what the site is, the user's mission and vision, and a shorter "Who can join". The three quick wins left the home page | The user's review, in the hub's `website-review-log.md`. This replaces the old approved wording |
| 21 | Sierra College is named only where it's needed: the clubs pages, About and Student Resources | Hub D-36, D-60 and D-119 |
| 22 | The site uses the brain-and-house logo the user supplied on 2026-12-22, redrawn as vector art. `theme/assets/logo.svg` is the full logo; the header and browser tab use a simpler version (`mark-small.njk`, `icon.svg`) that stays clear when small | The user asked for the icons, the house and the branding to be reworked, and gave the logo |
| 23 | The home page house is the logo opened up: brain, gable, keyhole door, chimney. The ten room drawings were redrawn with one line weight and four main object colors, and one main idea each | So the house, the drawings and the logo look like one set |
| 24 | Dark green and rust now come from the logo. Main buttons are dark green, and wall colors are slightly softer. The club's name is in bold capitals, as in the logo; headings keep Caprasimo | Session's choice, to match the logo |
| 25 | Lines and words that were dark green are now black, in light and dark mode, including the house and its labels. The other colors went back to the ones from the user's screenshot. Links stay green so they stand out, and page dividers stay green in dark mode so they can be seen (2026-12-23) | The user's choice; replaces the colors in 24. Keeping links and dividers green was the session's choice |
| 26 | The brain on the big house has its own drawing (`brain-house.njk`): pink, wider, with folds that grow in from the outline. The logo has the same pink brain (`brain.njk`); the small header and tab version keeps simpler folds so it stays clear | The user said the larger brain looked weird, approved this one, then asked for it in the logo, with the logo and the big house the same in light and dark mode |
| 27 | Source Mode: each sentence can end with the name of its source, and pressing the name opens a note with the exact place, the cost and who disagrees | The user's request. On 2026-12-23 the user chose this look from pictures and a preview, over notes written out under each line or beside the text |
| 28 | Each page with sources is built a second time at `<page>/sources/`, and the switch is a link between the two. Links there lead to other pages with sources showing. The Techniques and Templates lists have the switch too | The user wanted the switch to stay on from page to page. This way it needs no script and saves nothing, and a page can be shared with its sources showing. Search engines are pointed to the plain address |
| 29 | Notes are HTML popovers. A browser too old for them shows the notes under each line | They open and close by keyboard and touch without any script |
| 30 | The build stops when a page's words don't match `sources.json`. Numbers, signs, capitals, headings and tables count. Commas, full stops, quotes, dashes, bold and links don't | So a changed line can't keep a source that no longer fits it. The file holds the pages' words, so the error can show what they were. The build itself lists the lines for it, so the two always read a page the same way |
| 31 | Worksheets print without labels. Other pages print each note under its line | Worksheets have to fit one page, and a label can't be pressed on paper |
| 32 | Source Mode's labels share four of the rooms' colors. The outlines of its switch, buttons and notes are black in light mode and green in dark mode | The labels follow when a room's color changes. On the dark page, a black outline or even the green of the page dividers is too faint for something you can press |
| 33 | Retrieval practice and spaced review come first, on the Techniques page and in the house. Method of Loci is third, and the rest keep their order | The first two have the strongest evidence: the user's choice (hub D-33). Method of Loci is third because it has the widest drawing, and the house gives it a wide room |
| 34 | The front door moved from the roof to the ground floor, between the last two rooms, with a "Start Here" sign that opens that page. A window took its place in the roof. The door is a link of its own, after the list of ten rooms | The user approved this picture on 2026-12-24. The ten drawings stayed the same, because each has to explain its technique to someone who has never heard of a memory palace. The logo keeps its door |
| 35 | The site is for anyone, not only college students. New headline, first lines, mission, vision, About and footer, and Start Here speaks to people in or out of school (2026-12-29) | The user's new goal (hub D-119). They approved the words before anything was built. Replaces the wording in 16 and 20 |
| 36 | Meetings and Join became one Clubs page, with a page for each club under it. Signing up, meetings, officer roles and what people can do at meetings are only on the club's own page. The "Next meeting" box left the home page | So the rest of the site can speak to anyone, and a college's rules apply to one page. Replaces 17. The minute-by-minute meeting plan is gone, because the first meeting now follows who shows up (hub D-106) |
| 37 | `/join/` and `/meetings/` still work. Each sends people straight to the Sierra College page, with no script | The club's flyer has a code that opens `/join/` |
| 38 | "Interest Group" is off the whole site until the club is declared. `club_label` brings it back, on the club's own page only, and `npm run check` stops if the words show up anywhere else | The user's choice (hub D-118) |
| 39 | The Exit Ticket keeps its address, but the Clubs page links to it instead of the Templates page | It's for meetings |
| 40 | The home page's browser title is its headline and the site's name | Without the label, the title was only "Memory Club", which doesn't say what the site is |

## Changes to S5's text

- "Memory Club" on the Accessibility page, and the last line of each template, now come from the settings file, as S5 asked.
- **Retrieval card:** S5 has two cards to a page, printed on both sides. The build brief says each printable fits one page. The front and back now sit side by side and fold, and the print note says so.
- **Palace map:** the instruction to leave a blank box became the box. It's about 2.2 inches high, not a third of a page, because everything else has to fit too.
- **Shown on the web page but not printed:** the retrieval card's filled-in example and "Better questions" (S5 asked for this), and the exit ticket's note to whoever runs the meeting (my choice, because attendees get that sheet).
- **Accessibility page:** line breaks were added after the bold "If you…" lines, so they stand on their own as S5 laid them out.
- **Spacing tracker:** prints sideways, as S5 asked.

**From S4b Door's evidence brief, sections 5 and 6:**

- **Start Here:** "facts, terms, steps and formulas" became "facts, terms and lists", with a line saying pictures for formulas haven't been tested in studies we know of.
- **Retrieval Practice:** added "The benefit is less certain for math."
- **Interleaving:** the line about college courses now mentions a college physics study. "Types of rock" was cut.
- **Names and Faces, step 6:** added recalling the name silently a minute or so later.

**From the blind audit of the live site, 2026-12-22** (reports are in the private `memory-club-hq` repo):

- **New:** "Who can join" on the Join page, the 50-minute plan on the Meetings page (master plan §7.1), and what "Interest Group" means on the About page.
- **Technique pages:** names of other techniques now come with a few words of explanation. Lines with an unclear "it", "them" or "miss" were reworded.
- **Templates:** each one now says what its technique is, and the example rows explain themselves.
- **Evidence page (S4b Door's text):** three clarifications. It now says that the peg study compared four techniques, what the story group was compared with, and where the 1, 3 and 7 days come from. The first two follow §2 of the evidence brief.
- **Kept on purpose:** the approved home page wording, including "memory athletes" and "strongest research".
