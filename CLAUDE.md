# Working agreement

Build a mobile-first personal café journal. A frequent café visitor should be able to record a visit in under a minute and later answer a friend's question about the place. Treat speed as a testable target.

Read STATUS.md first. Use BRIEF.md for original scope, FLOW.md for behavior, BUILD-PLAN.md for sequencing, DATA.md for persistence, LOCATION.md for detection, QA.md for tests. Read brand/HANDOFF.md only for identity integration. Follow the user's latest direction if it changes these proposals.

- Start with the running files. Keep the web prototype usable. Do one requested phase per session and avoid unrelated rewrites.
- Run locally using the command in START-HERE.md. Check syntax with `node --check app.js` while using the static version. Never assume a test passed.
- Preserve explicit saving, manual venue choice, keyboard access, and the ability to share a single visit without exposing the journal.
- Keep provider responses, view state, stored data and visual tokens separate. Use textContent or escape user text. Avoid logging coordinates, visit records and keys.
- No sign-up, social feed, public review, AI summaries or unrequested landing page. No new visual direction, illustrations, logo or brand name until supplied.
- Before changing storage, test a migration on sample data. Keep existing browser data recoverable. Never clear storage as a routine fix.
- End with the checks run, actual results, assumptions and one next action. Update STATUS.md with enough context for a fresh session.
