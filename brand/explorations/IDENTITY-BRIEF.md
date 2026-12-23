# Identity brief: three routes

Status: exploration, nothing approved. View `index.html` beside this file. Working names are **not checked** for trademark, domain or app-store availability.

Method: the local `brand-identity` skill. The "Brand to Website" skill linked in `BRAND-BRIEF.md` was not available and was not used.

## 01. Identity strategy

A visit takes four taps to record, and later helps a friend decide where to go. The identity should make those four answers feel like a finished object without adding a second to the capture. The form therefore stays plain and quick to scan, and the card carries the expression. Each route turns the same answers into a different thing: a sentence, a picture or a pattern.

| | A: Any Good? | B: Usual Table | C: Punchcard |
| --- | --- | --- | --- |
| Core idea | The card answers the question a friend sends | Every visit leaves a table behind | Four taps, four punches |
| Led by | Words | Picture | Pattern |
| Voice | Dry friend: "Not again." | Regular customer: "Your table is saved." | Brisk clerk: "Punched." |
| Main strength | Largest words in chat | Most atmosphere | Form and card are the same object |
| Main risk | "g?" can look like a help button; "Not again." is harsh about a small business | Most drawing work; objects are small in chat | Can suggest a loyalty scheme; descriptive name is hard to protect |

Voice lines are samples. The page keeps the app's existing prompts and buttons.

## 02. Logo direction

| | Primary mark | Small variant | Quality to borrow, not copy |
| --- | --- | --- | --- |
| A | Lowercase wordmark, tight, question mark kept | "g?" on a yellow tile | I Love New York: a mark that reads as speech |
| B | Round table and pulled-out chair from above, plus wordmark | Same symbol, no redraw needed | Target: recognisable from flat circles alone |
| C | Clipped card with a 4 by 3 grid, one punch per row, plus wordmark | Four punches only, guide dots removed | IBM eight-bar: a system visible inside the mark |

All marks are flat vectors with outlined lettering. Avoid steaming cups, beans, map pins, speech bubbles and star ratings.

## 03. Colour

| Role (token) | A | B | C |
| --- | --- | --- | --- |
| Page `--paper` | #ffffff | #f3f5f4 | #f6f7fc |
| Choice `--surface` | #ffffff | #ffffff | #ffffff |
| Text `--ink` | #17150f | #231a18 | #17215c |
| Supporting text `--muted` | #5c5747 | #635856 | #4b5280 |
| Selected, action, focus `--accent` | #17150f | #98321f | #2637a6 |
| Text on selected `--on-accent` | #ffd21f | #ffffff | #ffffff |
| Tint and current card `--wash` | #ffd21f | #f0d9d3 | #ffc2d3 |
| Border `--line` | #cfcabb | #d3cfcd | #c9cde2 |
| Missing answer / error `--attention` | #b3160e | ink | #a81832 |

- **A, yellow and black.** Two-colour, high contrast. Yellow is a field or text on black, never text on white.
- **B, oxide red, black and white.** Refers to the red oxide floors of older Kolkata houses. The accent is already red, so missing answers use ink, a side bar and words.
- **C, pink stock and blue ink.** Two inks on coloured card. Red appears only for missing answers.
- **Focus** is a 3px accent ring with a 3px gap in every route. Errors always carry words, never colour alone.

### Measured contrast (WCAG ratio)

| Pair | A | B | C |
| --- | --- | --- | --- |
| ink on paper / surface / wash | 18.25 / 18.25 / 12.59 | 15.56 / 17.04 / 12.63 | 13.94 / 14.91 / 9.88 |
| muted on paper / surface / wash | 7.22 / 7.22 / 4.98 | 6.27 / 6.86 / 5.09 | 6.97 / 7.45 / 4.94 |
| accent on paper / wash | 18.25 / 12.59 | 6.82 / 5.54 | 9.01 / 6.38 |
| on-accent on accent | 12.59 | 7.47 | 9.64 |
| attention on paper | 6.91 | 15.56 | 6.91 |
| card-only text | 18.25 (white on black) | 7.47 (white on floor) | uses ink on wash |
| focus ring on paper (needs 3) | 18.25 | 6.82 | 9.01 |

All text pairs pass 4.5:1. Unselected choice borders are faint (1.64, 1.55 and 1.58:1). Their labels remain readable, but the outline alone is not a 3:1 boundary.

## 04. Typography

| | Display | Body and labels | Licence, read from the installed font files |
| --- | --- | --- | --- |
| A | Bricolage Grotesque ExtraBold, then Arial Black | System font | SIL Open Font License 1.1 |
| B | PT Sans Bold, then Trebuchet MS | PT Sans | ParaType open licence |
| C | PT Sans Narrow Bold, then Arial Narrow | System font | ParaType open licence |

No font files are embedded. These fonts appear on this Mac, but **a phone will usually show the fallback** until licensed files are added at integration. None of the three was checked for Bengali; choose a companion font if café names may be written in it.

Hierarchy: café name in display, questions semibold, choices regular, supporting details at 14px. On the card the order is café, four answers, area, date.

## 05. Imagery

No photography is needed or requested. A uses type only. B uses flat overhead drawings generated from the answers. C uses only the punched grid. Avoid stock latte art and mood photography.

## 06. Icons and illustration

- **A:** no illustration.
- **B:** filled shapes in white, black, oxide and one grey. Taste sets how much food is left, atmosphere adds nearby tables, "best for" sets the laptop or cups, and return visit sets how far out the chair is.
- **C:** circles only. Position repeats the form's order, left to right, and is not a score.

Icons stay functional. Every drawing is backed by words.

## 07. Principles

- **Plain in, expressive out.** Nothing decorative slows the form. The card is where the identity gets room.
- **Answers make the artwork.** Every change on a card comes from a saved answer. No extra input is requested.
- **Words carry the meaning.** Place and suitability must be readable without decoding the picture or pattern.
- **Built for 120 pixels.** Café name and answers are sized for a chat thumbnail first. Small labels and the date can wait for the full card.

## 08. Expressions

| Touchpoint | Direction |
| --- | --- |
| Check-in | Existing layout and wording; route changes tokens and header mark only |
| Journal row | A: text only. B: brand symbol. C: that visit's own punch pattern |
| Shared card | 1080px square, strongest expression |
| App icon | Small variant, tested here at 48, 32 and 16px |
| Messages | Short, in the route's voice, always stating what happened |

Website, stationery and packaging are outside this brief.

## Trying a route

`route-a.css`, `route-b.css` and `route-c.css` use exactly the variables in `theme.css`. They change colour, type and corners **only**. The new card layouts, marks, names and row symbols need later work in `draw()` and the page markup. With tokens alone, the existing card layout is simply recoloured; B in particular becomes pale pink instead of red.

## Recommendation: Route C

1. It best shows four quick answers becoming something, because the form and the card share one structure.
2. It gives each visit a recognisable pattern in the journal as well as in chat.
3. It keeps the answer labels intact and can be drawn from simple shapes on the existing canvas.

Treat the **name as the weakest part** and replace it if the loyalty-card reading bothers you. If usefulness to the friend matters more than a keepsake, choose A. This is a design judgement; no users have seen the routes.

## Assumptions

- Personality: quick, warm, candid, unfussy. The briefs do not define one.
- Audience: frequent café visitors in Kolkata, reading English.
- Positioning: accessible personal tool, not a review platform.
- No existing reference brands or legal constraints were supplied.
- A's sentences ("Definitely again.") are display wording only; stored answers and copied text would not change.

## Not yet tested

- Whether a friend understands the 120px card unaided.
- Long café names. The app allows 44 characters, and these layouts need wrapping rules.
- Real phones, chat compression, dark surfaces and actual PNG export of the new layouts.

## Next question

**When a friend opens your card, what should reach them first: your verdict (A), the scene (B) or the record of your answers (C)?**
