> Applied on 2026-12-23 from the supplied brand-kit. Tokens are in theme.css, components in style.css, the card in card.js, and assets in assets/ and vendor/. The table below describes the earlier prototype.

# Apply the approved identity

Place approved guidelines in brand/approved/, artwork in brand/approved/assets/ and permitted font files in brand/approved/fonts/. Keep explorations separate. Record the approved version, source, usage rights and intended UI placement in an inventory. Never assume missing artwork is approved.

| Brand decision | Current implementation |
| --- | --- |
| Background, panel, tint and border | theme.css variables --paper, --surface, --wash, --line |
| Body and supporting copy | --ink, --muted, --body |
| Display text | --display |
| Selected choice and action | --accent and --on-accent |
| Surface and button shape | --radius and --control |
| Name, symbol and arrival art | index.html header, app.js home() |
| Export layout and typography | app.js draw() and summary() |

## Claude Code prompt for later

> Read CLAUDE.md, this handoff and brand/approved/. Inventory the approved files first and identify any missing dependencies. Preserve the existing data and flow. Capture baseline screenshots. Apply the approved tokens, fonts and marks to the check-in and exported card first. Wait for fonts to load before drawing the canvas and measure long names for wrapping. Show these two proofs together before extending the treatment across the remaining screens. Keep manual entry, focus, reduced motion and all sharing fallbacks usable. Run QA.md and log the results.

After approving the proofs, apply the system to arrival, empty history, venue correction, saved history and errors. Test real PNG output at both 1080px and thumbnail size. Check normal text contrast of at least 4.5 to 1 and visible focus. Do not change question meaning, save behavior or permissions during the visual pass.
