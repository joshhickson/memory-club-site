# Decisions: club website

**Created:** 2026-12-22 · **Updated:** 2026-12-22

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
| 8 | On small screens, "Menu" jumps to the full list of pages at the bottom | Works without JavaScript |
| 9 | JavaScript does two things: it skips past meetings on the home page, and shows a print button | The site is only rebuilt when published, so a passed meeting could otherwise look like the next one |
| 10 | S5's page names are used (`method-of-loci`, `peg-system`, `spaced-review`, `formula-images`), not the short names in the build brief | S5 allowed either. This leaves the links and text as written |
| 11 | S5's text is unchanged except for the items below | Prompt 5 says not to change any claim |
| 12 | Each template also has a plain text version | The Accessibility page says people can fill templates in as text files |

| 13 | `address` is `https://memoryclub.org/`, the domain the user registered on 2026-12-22 | Publishing now stops if GitHub is set to use any other address. The steps are in `DOMAIN.md` |
| 14 | The Evidence page uses S4b Door's text word for word. The build adds a hidden link target to each technique's entry | Each technique page links to its own entry |
| 15 | Launched on 2026-12-22, before S6b Fix's check | The user asked for it. The repository became public with its history, which shows the committer's name and GitHub's no-reply address |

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
