# Café Experience Journal

Open the extracted Cafe-Journal folder in VS Code. Keep CLAUDE.md at the root. The name and theme are placeholders. No account, packages, API keys or brand assets are needed for the first run.

## Try the flow

Run `python3 -m http.server 8080 --bind 127.0.0.1` from this folder (opening index.html as a file works too, but cannot save PNGs) and visit http://127.0.0.1:8080. Use the same address each time to keep browser storage consistent.

1. Start a timer on the home page. Check in, choose a sample café, pick four answers, then save. Stop at the card.
2. Save the PNG, return to My visits and open it again. No information is sent automatically.
3. Check in again and enter your own café. Change the venue after two answers to test recovery.

## Paste into Claude Code

> Read CLAUDE.md, STATUS.md and BUILD-PLAN.md. Run the current prototype and execute phase 1 only. Preserve the six-tap happy path. Test the existing flow before and after your changes. Keep the temporary styling and sample arrival. Record the results, changed files and next task in STATUS.md, then stop.

## While you build the identity

Use brand/BRAND-BRIEF.md with your linked skill in ChatGPT. That link does not install the skill in Claude Code. Bring approved files back using brand/HANDOFF.md. You can do this while the functional phases proceed.

## Subsequent sessions

> Read CLAUDE.md and STATUS.md. Implement the next unfinished phase from BUILD-PLAN.md. Load only the related documents. Run its acceptance checks and update STATUS.md. Report what remains simulated.

The included BRIEF.md preserves the supplied product brief. Proposed choices and future work live in separate documents.

For demos on a computer, open `/iphone.html` on the same address. It runs the app inside an iPhone mockup.

The iPhone and Android app is in `mobile/`. See mobile/README.md to run it.
