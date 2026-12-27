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

## 2026-12-23 / Café photos on the card

**Decisions**
- At the user's request, the card's art is now a café photo, with the bean as a smaller die-cut in the corner. Journal thumbnails use the same photo.
- The six photos are placeholders from Unsplash (assets/photos/SOURCES.txt). The card says "Sample photo", because a shared card could otherwise suggest it shows the real café.
- The photo is picked from the café name and area by `photoSrc()` in card.js, so nothing is stored and a friend's copy matches. Real photos can replace that function.

**Files changed** card.js, app.js, style.css, assets/photos/ (new), STATUS.md.

**Checks** Headless Chromium 73 of 73, including a photo that fails to load (falls back to the sky). Cards for all three sample cafés, a long name and the journal were inspected by eye.

**Not deployed or committed.** The live site still has the illustrated card.

**Next action** User reviews the photo card, then deploy. Later: let people add their own photo.

## 2026-12-23 / Buttons, icons, GSAP, home page and declutter

**Decisions (all requested by the user)**
- Buttons follow the user's spec sheet through the `--key-*` tokens in theme.css: dark for main actions and chosen answers, a light version for every other control. Corners are 18px.
- Icons are Wonder Icons 1.0.2 (MIT, assets/icons/), drawn separately at 16 and 20px. There is no house icon, so Home uses the smiley.
- GSAP 3.15.1 is in vendor/. All motion goes through motion.js, which does nothing if GSAP is missing or reduced motion is on. `live.image()` settles the sticker before any export.
- The app opens on a home page. The simulated "Café spotted!" arrival was removed and is in git history for when location detection exists. Capture is now seven taps, not six.
- Removed: the name in screen headers (still on the card and in the page title), floating stickers, screen titles that repeated the heading, list arrows, helper text, the duplicate Cancel, the link field and Copy text. If sharing fails, the details still appear as selectable text.
- Kept on purpose: "Sample cafés" and "Sample photo", because they stop placeholders passing as real.

**Checks** Headless Chromium 78 of 78 across five groups, storage 12 of 12, and the main flow in WebKit. New checks cover GSAP blocked, no tweens under reduced motion, and export straight after a sticker change. Inspected at 320x568, 390x844, 430x932 and 1200x900.

**Not tested** A physical phone, a real share sheet, a screen reader, Firefox.

**Not deployed or committed**, along with the café photos above.

**Next action** User reviews locally, then commit and deploy.

## 2026-12-23 / Toasts, floating stickers and tab bar

**Decisions (requested by the user)**
- Messages are now a small pill above the buttons that clears itself. Taps pass through it. A link that could not be copied stays up so it can be selected.
- Without a share sheet, Share card copies the picture to the clipboard, or downloads it if copying is refused. The block of card text is gone.
- Eight floating stickers on Home (positions in `floating`, app.js). They drift, can be thrown and spring back, swap on tap and scatter when the bean hops. Two show on very short screens. They are decorative and hidden from screen readers.
- The tab bar follows the user's Zomato reference: full width, icon over label, marker on the top edge. The open tab shows the bean (waving or reading). The reference's side shortcut was left out.

**Checks** Headless Chromium 84 of 84. Fixed a loop that kept running after leaving Home quickly. Inspected at all four sizes and at 195px.

**Not tested** Real clipboard paste into a chat app, a physical phone.

**Not deployed or committed.**

**Next action** User reviews locally, then commit and deploy.

## 2026-12-23 / Card labels removed

At the user's request the card no longer shows the app name, card number or "Sample photo". This replaces the earlier decisions to keep them. Numbers are still stored, because they pick the default sticker. The placeholder photos are now unlabelled, so replace them with real ones before wider use. Not deployed or committed.

## 2026-12-23 / UI sounds

sound.js synthesises every sound with Web Audio, so there are no audio files. Sounds follow taps only: buttons, the four answers (a rising scale), bean, stickers, card reveal, incomplete form, link and copy. A switch on Home saves to `cafe-sound` in browser storage. Everything a sound signals is also on screen.

**Checks** Headless Chromium 84 of 84, plus a separate sound run: nothing before the first tap, silent when off, choice kept after reload, no clipping. The sounds have not been judged by ear, on a phone or with other audio playing. Not deployed or committed.

**Next action** User listens and adjusts, then commit and deploy.

The small bean and its remarks were then removed from the check-in screen at the user's request.

## 2026-12-23 / Dark roast buttons

The user picked option 3 (dark roast, cream top line) with a minimal foil edge on main buttons only. Chosen answers, the selected sticker and messages use the roast without foil. Tokens: `--roast`, `--key-dark*`, `--key-foil*` in theme.css. This replaces the #1D1F23 fill from the earlier spec sheet; light buttons are unchanged.

## 2026-12-23 / Loader

The bean hops while four stickers circle it, in front and behind. CSS only. The markup lives in index.html so it runs before any script, and `wait(text)` in app.js reuses it. It shows only during real waits: slow first load and opening a friend's card. It stays hidden for the first 300ms, so quick loads never flash it. Creating or removing a link shows a tiny hopping bean in the button (`waiting(text)`). Reduced motion shows it still. Images are small copies of the kit art in assets/loader (54 KB in total).

**Checks** Headless Chromium 84 of 84, plus a loader run with delayed replies at 390, 320, 1200 and 600×320, delayed scripts, a failed request and reduced motion. WebKit was inspected in a still only. Not tested on a phone or a real slow network. Not deployed or committed.

**Next action** User reviews the loader, then commit and deploy.

## 2026-12-23 / iPhone mockup

iphone.html shows the real app in an iframe inside a drawn iPhone (CSS and SVG, 402 × 874 screen, live clock). It is for demos on a computer. It scales to the window, shares the same journal as the app, and sends real phones to the app itself. The app now reads its safe areas from `--safe-top` and `--safe-bottom` in theme.css, which default to the device's own values; the mockup sets them so content clears the island and home bar.

**Checks** Headless Chromium 84 of 84, loader run clean. In the mockup: full check-in, one record saved, taps when scaled to 1366×680, redirect on a phone-sized screen. WebKit inspected in a still. Proportions are close to a 6.3-inch Pro, not taken from Apple's files. Not deployed or committed.

**Next action** User reviews the loader and mockup, then commit and deploy.

## 2026-12-23 / Claude artifact

A copy of the app in the iPhone mockup is a private Claude artifact: https://claude.ai/artifact/NhdvBBF7kDAitYAqfNk3fx. It is a snapshot and does not follow later changes. Differences from the app: share links are off (config.js is empty there, so no Supabase details are included), and Share card or Save PNG hand the picture to the outer page to save. Visits made there stay separate from the app's.

**Checks** Tested in Chromium under a simulated sandbox at 720×800, 1300×960 and 375×667. Not opened on claude.ai itself.

## 2026-12-23 / Launch film

A 52 second 1080p60 film is at ~/Movies/any-good-launch-film.mp4, with its source and separate narration files in ~/Movies/any-good-film-source. Nothing in the app changed. It shows the real app inside the iPhone, driven frame by frame, with sample visits and simulated share-link replies. The slides between screens exist only in the film; the app itself still switches instantly.

**Checks** Compared all neighbouring frames: no cuts or jumps. The narration was transcribed back from the finished mix. Loudness -14.2 LUFS. Nobody has judged the voice or music by ear yet.

## 2026-12-24 / Renamed to Cafe Time, new film

**Decisions (requested by the user)**
- The app's name is "Cafe Time", spelled without an accent. It replaces "Any good?" in the page titles, and the Home heading "Café time!" now reads "Cafe Time". The Vercel address, GitHub repository, older entries in this file and brand/explorations/ still use earlier names. The Claude artifact copy was not updated.
- The film was rebuilt in its own engine, not with the demo skill. No captions, title cards or end cards: every shot is the app. The name appears in the app's own heading and in the narration.

**Film** ~/Movies/cafe-time-film.mp4, 52 seconds, 3840×2160 at 60fps. Source is in ~/Movies/cafe-time-film-source: run `node server.js`, `sh all.sh` (about 35 minutes, resumable), `node audio.js`, then `sh join.sh`. `scan` finds badly captured frames. The earlier film and its source are unchanged. That film's 2x capture setting never took effect, so it held only 1080p detail. Visits, photos and share-link replies in the film are samples, and the background fade behind the clock while the list scrolls exists only in the film.

**Files changed** index.html, iphone.html, app.js, STATUS.md.

**Checks** `node --check app.js`, storage tests 12 of 12. Headless Chromium at 320, 390 and 1200: name shown, no overflow, no errors, one full check-in saved at 390. The wider 84-check browser suite was not rerun. The narration was transcribed back from the finished mix. Nobody has judged the voice or music by ear.

**Not deployed or committed.**

**Next action** User watches the film, then decide whether to deploy the rename.

## 2026-12-26 / Native app with real cafés

**Requested by the user** Turn this into a full Expo app, with accurate data in place of placeholders. This also covers phase 3 (Nearby) on phones.

**Decisions**
- New Expo SDK 58 app in `mobile/`; how to run it is in mobile/README.md. Only docs changed outside that folder.
- Cafés come from Overture Maps, shipped as an offline database. Reasons and limits are in LOCATION.md. No sample cafés or stock photos: a card shows the person's own photo or the brand sky.
- Visits use the web format and key (`cafe-visits-v2`) plus an optional `photo` file name, stored on the phone. Visits do not move between web and native, and there is no backup.
- Photos are re-encoded, which drops embedded location, and are never uploaded. Share links use the same Supabase functions as the web app.
- Additions beyond the web app: search, Been before (last three cafés), personal photos, vibration, an About the café list page with the required credits.
- The 3D bean is the web version inside an Expo DOM component. The still picture shows if 3D fails.
- Reanimated springs default to a mass of 4. Set `mass: 1` on every spring, or motion runs on for seconds.

**Checks**
- 12 of 12 unit tests, including searches on the real list. Typecheck and lint clean. expo-doctor 20 of 20. iOS, Android and web bundles build, and the dev server returned iOS and Android bundles.
- Headless Chromium at 390: 13 of 13 steps (nearby, search, refused save, save, sticker, PNG, link, edit, delete, undo, manual entry, reload, credits). 9 of 10 edge cases passed (denied location, own photo, double tap on Save, arrow keys, longest names at 320, friend's card, removed and offline cards, damaged data, no café chosen). The tenth, a failed link, showed its message; the check itself failed because the hidden screen beneath held the same text, and it was not rerun.
- From tapping Save to a readable card: 0.6 s the first time, 0.2 s after, in Chromium on this Mac. Share-server replies were simulated in all tests.

**Not tested** Any phone or simulator: none was available here. So location prompts, camera, share sheet, saving to Photos, vibration, sound, the 3D bean and card drawing on iOS and Android, screen readers, and speed with real people. Café accuracy was only spot-checked by reading samples.

**Known gaps** Shared links open the deployed web page, which still has the old name and card (see the next section). India only. A few non-cafés remain in the list, and about 8,800 cafés show only a city.

**Not deployed or committed.**

**Next action** Open the app in Expo Go on a phone and do one real check-in at a café.

## Shared link page (2026-12-26)

- A shared card opened from a link now draws the brand sky, not a stock photo, because links carry no photo. Changed in app.js (openShared) and card.js (a card may have no photo). The web app's own cards and PNGs still use the placeholder photos.
- .vercelignore now excludes mobile/, so a deploy will not upload or serve the native app.
- Correction: the live site predates the café photos. It shows "Any good?" and the illustrated card, not a stock photo.

**Checks** `node --check` on app.js and card.js; storage tests 12 of 12; shared page in headless Chromium at 390 with simulated Supabase replies, 13 of 13 (card, old link format, removed, offline, journal untouched). Not tested on a phone or against the real database.

**Not deployed or committed.** Links keep opening the old page until a deploy, which also publishes every earlier undeployed web change (photos on the web app's own cards, icons, motion, sounds, loader, rename).

**Next action** User approves the deploy (`npx vercel deploy --prod`), then open one real link from a phone.

## 2026-12-26 · Cafe Time brand and landing page

Added a proposed bean clock, light and reversed lockups, social and avatar exports, guide and editable sources in assets/identity and brand/kit. Packaged brand/Cafe-Time-kit.zip. The separate /landing/ page uses the project fonts, artwork and card.js. Its local sample writes no visits. Root journal, shared links and mobile code unchanged. No deployment.

Chromium file preview with local file access enabled at 320, 390, 768, 1024 and 1440 had no horizontal overflow or missing images. Tested changing an answer, keyboard selection, mobile jump, reset, PNG download, FAQ opening and journal navigation. Reviewed the six-page guide and checked the asset archive. Real devices and live sharing untested. Next, review the proposed mark and page before publication and confirm artwork rights.

## 2026-12-27 · Logo revision v1.1

Retired the bean clock after feedback. The website now uses a mug with sideways eyes and stacked hand lettering. Updated the SVG and PNG artwork, favicon, avatar, social image, six-page PDF and kit ZIP. The original app icons and journal artwork stay in place. Verified in Chromium from 320 to 1440 px, including sample answer changes, reset, download and journal navigation. No deployment.

## 2026-12-27 · Interactive landing page

The local /landing/ page now uses a butter background, checkerboard trim and a purple notebook with the mug wordmark. The CSS 3D cover opens by drag, tap, click or keyboard. landing/interactions.js uses the existing local GSAP for tilt, light, hinge, entrance and sticker feedback. Reduced motion keeps the state changes immediate. The sample and journal preview share one rendered card, including sticker selection. The journal app itself and storage are unchanged.

Chromium at 320, 390, 768, 1024 and 1440 px showed no horizontal overflow. Verified tap in mobile emulation, mouse drag, Enter, Escape, reduced motion, answer changes, matcha sticker PNG, sample journal return and reset. Updated brand/previews. No deployment or physical phone checks. The guide and social art retain the earlier sky campaign.

## 2026-12-27 · Café street

Replaced the flat hero background with an illustrated streetscape and sky. Added original SVG layers under landing/ for clouds, sun, street and taxi, including the existing mug mark on the café sign. GSAP animates the arrival once when motion is allowed. Updated desktop and mobile previews. Chromium checks at 320, 390, 768, 1024 and 1440 passed for layout width and flip, with touch emulation, mouse drag, keyboard, reduced motion, sticker export and reset also exercised. Local preview only.

## 2026-12-27 · Sky and café stories

Removed the landing-page questionnaire and sticker builder. Replaced them with three fictional café memories on reversible photo prints, using the local illustrative photos credited in assets/photos/SOURCES.txt. Kept the sky and clouds, retired the cartoon street, sun and taxi. The 3D journal opens to the existing Sunday Press sample asset. App data and journal features remain unchanged.

Chromium checks at 320, 390, 768, 1024 and 1440 confirmed viewport width, loaded images, opening the book, reaching stories and flipping a print. Keyboard and reduced motion checked. Journal CTA reached Cafe Time. No physical phone test or deployment. Updated brand/previews.

## 2026-12-27 · How it works

Replaced the purple three-column mascot section with a branded Sunday Press receipt on blue gingham and a direct journal link. The receipt and stamp appear once using GSAP, with a static reduced-motion layout. Changed landing/index.html, page.css and interactions.js. Updated brand/previews. Chromium verified responsive widths 320, 390, 768, 1024 and 1440, images loaded and the journal CTA opened Cafe Time via keyboard. No physical-device check or deployment.

## 2026-12-27 · Sky and foil details

Updated the landing page palette across the hero, photo prints, gingham, buttons and FAQ. Added a custom folded plane (landing/plane.svg), a brief flight and an opening sparkle effect. Reduced motion leaves the artwork static. Updated desktop, mobile, stories, receipt and journal previews. Checked Chromium at 320, 390, 600, 768, 1024 and 1440 px, the journal turn, reduced-motion glints, a print flip, FAQ, and the journal destination. Local only. No physical phone tests.

## 2026-12-27 · Foil accents

The cover now has a fine iridescent rule, graphite wordmark and masked reflection linked to tilt and drag. Print tape shifts on hover or keyboard focus. All remain static with reduced motion. Updated landing/index.html, page.css, interactions.js and brand/previews. Chromium checked six viewport widths, three tilt angles, photo hover and flip, FAQ and reduced motion. No deployment or physical-device check.

## 2026-12-27 · Solid headline

Removed the gradient on journal. The entire heading inherits the ink colour. Kept the gradient underline and foil. Checked Chromium at six widths and refreshed the previews.

## 2026-12-27 · Coffee palette and buttons

Updated landing/page.css and landing/interactions.js to reuse the web app's coffee foil and light button tokens and press motion. Changed FAQ copy to cocoa, headings and controls to chestnut, landing text and logo tint to espresso and backgrounds to cream, peach, sky and caramel gingham. No changes to the app. Refreshed brand/previews. Compared the primary button in Chromium to the journal's rendered background, label colour, radius and shadows. Verified press, journal navigation, story navigation, FAQ and widths from 320 to 1440. Local preview only.

## 2026-12-27 · Wonder Icons and blue gingham

Restored the blue gingham and matching transition in the receipt section. Landing links and FAQ now use Wonder Icons 1.0.2 from the local package (MIT notice in assets/icons/LICENSE.txt). Added 20 and 24 px assets, and kept the journal illustration intact. Checked Chromium widths 320, 366, 390, 768, 1024 and 1440. Hero buttons fit on one line and the app link and FAQ worked. Updated local previews. Not deployed.

## 2026-12-27 · App launch waitlist

All four landing CTAs now open the same email dialog. The Journal app and shared card links remain separate. Added Wonder mail icons, a launch FAQ, landing/waitlist.js, a restricted join_waitlist migration and a local in-memory PGlite preview/test server. Updated SUPABASE.md and previews. No launch date, invitations or automatic emails.

Checked Chromium at 320, 366, 390, 768 and 1440 px, all entry points, keyboard focus and Escape, validation, failed save and retry, successful local submission, and a mocked hosted RPC response. PGlite verified duplicate handling, rejection of invalid input, and denial of anonymous table reads and inserts. No hosted data or deployments changed. Apply the new SQL migration before publishing the landing page.

## 2026-12-27 · Buttons without the foil border

At the user's request, main buttons no longer have the gradient border in the journal, landing page or phone app. They use the same dark roast key as chosen answers. Removed the `--key-foil*` tokens; in mobile, the button tone `foil` is now `main`. Foil on cards, stickers and the notebook is unchanged. brand/kit (guide.html, Cafe-Time.pdf, ZIP) still specifies a 2 px foil rim, and brand/previews still show it.

Checks: computed styles and screenshots in Chromium at 390 for all three; 12 of 12 web and 12 of 12 mobile unit tests; mobile typecheck, lint and web export. No phone. Not deployed or committed. Next action: decide whether to update the brand guide to match.

## 2026-12-27 · Film section and uneven mint chips

The landing page video now has a heading ("From first sip to saved."), one line of copy, a taped white print frame matching the stories, and one large play button. The browser's own controls appear once it plays, or straight away without JavaScript. Nothing downloads before play except the poster.
The mint dots on landing buttons are now irregular chips in landing/chips-left.svg and chips-right.svg, turned over on some buttons so neighbours differ.

Checks in Chromium: no horizontal overflow at 320, 390, 768, 1024 and 1440; play by click and by keyboard with reduced motion; no-JavaScript fallback; screenshots of eight buttons. No phone or Safari. brand/previews not refreshed. Not deployed or committed. Next action: review the page locally on a phone.

Later the same day: chips cut from nine to five per button (three on one end, two on the other) at the user's request. Checked in Chromium screenshots at 1440 and 320.

## 2026-12-27 · Committed, pushed and deployed

Commit 993e769 on `main` holds everything above (web journal, shared link fix, landing page, mobile/, brand kit, waitlist migration). The 4K film master landing/cafe-time-film.mp4 is in .gitignore and .vercelignore (373 MB, over GitHub's limit); the page plays cafe-time-film-web.mp4.

Deployed with `npx vercel deploy --prod` to https://any-good-journal.vercel.app (journal) and https://any-good-journal.vercel.app/landing/ (landing page). Live checks: both titles say Cafe Time; a removed share link shows "This card isn't available" from the real database; the film plays; no page errors; the film master, notes, brand kit, migrations, mobile/ and .env.local return 404.

**Waitlist live (same day).** The user ran supabase/migrations/20261227000000_waitlist.sql in the Supabase SQL Editor. Checked without saving any address: join_waitlist answers (invalid email gives 22023); direct reads and inserts on app_waitlist are refused (42501); the live landing form sends to the hosted project and shows the server's reply. A successful join has not been tried live, so the list holds no test rows. Sign-ups are in Supabase under Table Editor → app_waitlist.

**Next action** Join once from a phone with a real address, then delete that row in Table Editor if it was only a test.
