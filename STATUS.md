# Project checkpoint

Phases 1, 2, 4 and the first identity pass (phase 5) complete. Phase 4 was done before phase 3 with the user's agreement. Phase 3 (Nearby) is next. No human timing: skipped by the user's decision, 2-hour hackathon.

Verified in headless Chromium at 320, 390 and 1200 CSS pixels — open sample prompt, attempt incomplete submission, select four responses, switch to a manually entered café, retain answers, save, download a nonempty PNG, refresh, reopen, dismiss simulated arrival. No horizontal overflow detected during the tested steps.

Unverified — native device share, live venue detection, real-user speed, assistive technology and branded layouts. The automatic prompt is simulated. Storage is per browser. No cloud sync. Brand name, assets and guidelines pending.

## Append after each session

Date / phase / decisions / files changed / checks passed and failed / open questions / next action.

## 2026-12-23 / Phase 1 · Capture

**Decisions**
- Saving an incomplete form marks every unanswered group with "Choose one answer", lists what is left, and focuses the first one. Nothing is flagged before a save attempt. Markers clear as groups are answered.
- During a check-in, the venue screen's Cancel reads "Back to check-in" and restores the café and answers. With no draft it still reads Cancel and returns to history. Cancel on the check-in itself still discards the draft.
- A `saving` lock ignores repeated submits. The baseline already saved once because saving is synchronous. The lock matters when phase 2 storage becomes asynchronous.
- Storage key and record shape unchanged. No stable IDs yet.
- Added one semantic token, `--attention`, in theme.css. It points to `--ink`, so no new colour was chosen.

**Files changed** app.js, index.html (inline layout styles), theme.css, STATUS.md.

**Checks** Headless Chromium. The same script before and after: 27 of 34 passed before (some venue-change checks could not run), 37 of 37 after. Covers six taps, incomplete save, cancelled and completed venue changes, double submit, separate visits, reload, literal text, whitespace, keyboard-only save, blocked storage, and overflow at 320, 390 and 1200. Five further checks passed: cancelled share, no share support, blocked clipboard, write failure during save, and a 195px viewport standing in for 200% zoom. `node --check app.js` passed.

**Not tested** Real-person timing, a physical phone, real share delivery, a screen reader, Safari and Firefox. PNG pixels were not compared with the record; the download was nonempty and the canvas description matched. Arrival and sample cafés are still simulated.

**Branding** At the user's request, a separate agent was started on brand explorations, limited to brand/explorations/. Nothing there is approved or applied to the app.

**Open question** Does anyone hesitate over the missing negative taste option or a "neither" use?

**Next action** Run the QA.md timing task with a few people, then start phase 2.

## 2026-12-23 / Phase 2 · Recall

**Decisions**
- New store.js owns stored visits; app.js no longer touches localStorage. Visits live in `cafe-visits-v2` as `{version:2, visits:[...]}` with stable IDs, named answer codes, local day and source.
- `cafe-visits-v1` is read, never written or removed, so it stays available for rollback. Changes made after migration exist only in v2.
- v1 did not record a time zone, so a migrated visit's day comes from the browser's time zone at migration.
- Damaged v2 data is copied to `cafe-visits-v2-unreadable-<id>` before anything replaces it. If the whole v2 value is unreadable, the app falls back to v1, so visits deleted or edited since migration can reappear in their old form. History offers a download of unreadable originals.
- Edit keeps the visit's ID, date and position. Delete is immediate; Undo stays in history until used, another visit is deleted, a new visit is saved, or the page reloads.
- Preview, PNG and text share one card model: café, area, day and answers only.

**Files changed** store.js (new), tests/store.test.js (new), app.js, index.html, DATA.md, STATUS.md. theme.css unchanged this phase.

**Checks** `node --test tests/store.test.js`: 10 of 10, using sample v1 data, corrupt data, failed writes and two tabs. Headless Chromium: 37 of 37 regression checks and 23 of 23 others (sharing fallbacks, zoom, migration, edit, cancelled edit, delete, undo, reload, recovery download, longest names at 320, 390 and 1200). Found and fixed: a long unbroken area name overflowed the check-in screen on phones.

**Speed** Automated six-tap runs took 0.3 to 0.4 seconds, which measures the app, not a person. A 60-second target leaves about 10 seconds per tap. At 390x844 the whole form fits. At 390x664 and 375x553, Save sits below the fold (its bottom edge is at 706px), so one scroll is needed.

**Not tested** Real people, a physical phone, real share delivery, a screen reader, Safari and Firefox. Arrival and sample cafés are still simulated.

**Open question** Tighten the form so Save fits without scrolling on short screens?

**Next action** Phase 3: Find nearby cafés with clearly marked fixtures, keeping manual entry available throughout.

## 2026-12-23 / Phase 4 · Share, plus form spacing

**Decisions**
- The PNG is built synchronously inside the share tap (about 10 ms here). Preparing it in the background was tried and dropped: a quick tap could share text without the card.
- Order of preference: PNG through the share sheet, then text through the share sheet, then a downloaded PNG with the details shown as selectable text. A refused share or blocked clipboard also shows the text. Cancelling stays quiet. Repeat taps are ignored while the share sheet is open.
- Long café and area names shrink, then wrap to two lines on the card.
- Tighter header and form spacing. Save's bottom edge moved from 706px to 640px, so the form fits at 390x664. At 375x553 it still needs a scroll. This closes the phase 2 open question.

**Files changed** app.js, index.html, STATUS.md.

**Checks** Headless Chromium: 37 of 37 regression, 23 of 23 recall and fallback, and 6 of 6 new sharing checks, using a simulated share sheet. Exported PNG confirmed at 1080x1080. Cards with short, long and extreme names were inspected by eye.

**Not tested** A real share sheet, delivery to a real recipient, Safari, Firefox, a screen reader. Browsers offer sharing and clipboard access only over HTTPS or on localhost, so a phone opening this computer's address over plain http will get the download and text fallback.

**Next action** Host over HTTPS and share one card from the demo phone. Then phase 3 if time allows.

## 2026-12-23 / Phase 5 · Identity, first pass

**Decisions**
- The user chose a mix of routes C (Punchcard) and A (Any Good?). Read as: C's pink and blue palette, clipped card and punched holes, with A's name, bold type and blunt sentences. The user has not yet reviewed the result. The name is unchecked for trademark or availability.
- A hole's position matches the order of choices on the form. It is not a score.
- "No" to going back reads "Wouldn't go back." on the card, softer than route A's "Not again."
- Stored answers, copied text and the card's accessible description keep the original labels. The sentences appear on the card only.
- Bricolage Grotesque is bundled in fonts/ with its SIL Open Font License. The card draws at once and redraws when the font arrives.
- New token: `--display-weight`. The app before this pass is saved in brand/before-identity/ (app.js, index.html, theme.css).

**Files changed** theme.css, index.html, app.js, fonts/ (new), brand/before-identity/ (new), STATUS.md. store.js unchanged.

**Checks** Headless Chromium: 66 of 66 browser checks and 10 of 10 storage tests. The check-in, history, five cards and a 120px thumbnail were inspected by eye. Text contrast for this palette was measured by the brand agent, lowest 4.94:1.

**Not tested** Real phones, chat compression, Safari, Firefox, a screen reader, Bengali café names, whether a friend understands the card unaided.

**Next action** User reviews the look. Then host over HTTPS and share one card from the demo phone.

## 2026-12-23 / Share links with Supabase

**Decisions** Supabase is used only for links to single visits, at the user's request to choose where it fits. No accounts, journal sync or location. See SUPABASE.md. Undoing a delete restores the visit, not its old link.

**Files changed** links.js, config.js, supabase/migrations/, SUPABASE.md, .gitignore, .vercelignore (all new), app.js, index.html, STATUS.md.

**Checks** 22 share-link checks against the real SQL in a local Postgres engine (PGlite) with a stand-in for Supabase's API, plus the 66 existing browser checks. Then on the live site with the hosted project: create, open in a separate browser, edit and stop sharing all passed, and direct table reads were refused.

**Next action** Share a card and a link from a real phone.

**Deployed** https://any-good-journal.vercel.app (Vercel project any-good-journal). Loads publicly over HTTPS; five fallback checks pass there; project notes and local settings files are not served. Share links are on: config.js holds the project's public URL and publishable key. Code: https://github.com/anirdeepm/Cafe-Journal (public, branch `main`). Pushing does not deploy. Deploy with `npx vercel deploy --prod`.

## 2026-12-23 / Redesign from the supplied brand kit

**Decisions**
- The kit replaces the Punchcard look. The name "any good?" stays in the header, page title and card, where the kit's sample says "Café visit". The punch glyph and Bricolage Grotesque were removed; both are in git history.
- Arrival and journal are now two tabs. The live Three.js bean appears only on arrival, loads after the page, and falls back to its poster. Other screens use the kit's still poses.
- Buttons go further than the kit's flat black at the user's request: glossy enamel, foil rim and a lilac lip that squashes on press. No hover styles.
- After a save, the share buttons unlock once the card has flipped, so a double tap on Save cannot also share.
- Visits gained optional `number`, `sticker`, `sx`, `sy`. Storage key and version unchanged. See DATA.md. An undecorated visit gets a stable default sticker from its number.
- Shared links carry the sticker in the URL, so Supabase is unchanged. See SUPABASE.md.
- No location permission screens were made: the app has no location detection yet (phase 3). Arrival is still labelled as a sample.

**Files changed** app.js, index.html, theme.css, store.js, tests/store.test.js, docs. New: style.css, card.js, assets/, vendor/. Removed: fonts/. links.js, config.js and supabase/ unchanged.

**Checks** Storage tests 12 of 12. Headless Chromium 72 of 72 with touch emulation: capture, edit, delete, undo, keyboard-only save, double tap, blocked storage, old v1 data, sharing fallbacks, missing artwork, sticker tap, drag, arrows and cancel, exported PNG identical to the card before reload, share links against a stand-in API, reduced motion, no WebGL, blocked 3D script and a 195px viewport for 200% zoom. Bean draws at 30 frames a second, stops off screen, one WebGL context. Main flow also ran in WebKit. Screens inspected at 320x568, 390x844, 430x932 and 1200x900. First screen is about 435 KB before compression; the 3D bean adds 586 KB afterwards.

**Not tested** A physical phone, real safe areas, a real share sheet, a screen reader, Firefox.

**Deployed** 2026-12-23 to https://any-good-journal.vercel.app. On the live site, 48 of 48 flow, card and bean checks passed, and one real share link was created, opened with its sticker, and removed. Project notes and local settings files return 404.

**Next action** Run check-in, sticker, share and link once on the demo phone.
