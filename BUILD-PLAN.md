# Build in short sessions

Each phase ends with a usable build. Stop at the phase boundary and record the next step. Brand work can run independently from day one.

| Phase | Scope | Completion check |
| --- | --- | --- |
| 0 · Baseline | Run the supplied prototype and observe real people | Record time, wrong turns and unclear wording using QA.md |
| 1 · Capture | Add visible unanswered feedback, preserve the draft on cancelling venue changes, and prevent repeated saves. Keep current storage | Six taps still work. Incomplete, cancelled and double-submit cases pass |
| 2 · Recall | Implement DATA.md migration, stable records, edit and delete with undo. Show area in history | Two visits at one place stay distinct. Reload preserves edits. Corrupt data stays recoverable |
| 3 · Nearby | Implement the foreground states in LOCATION.md with a fake provider, then connect a live provider if configured | Denial, multiple matches and slow replies never block manual entry. Mark fixtures clearly |
| 4 · Share | Test device sharing, long names, unavailable clipboard and text fallback. Prepare PNG before the share tap if activation expires | A recipient can read the result without installing anything |
| 5 · Identity | Once approved assets arrive, apply brand/HANDOFF.md on a separate branch or copy | Review a real check-in and an exported card together. Repeat the timing test |
| 6 · Background | Run the native arrival experiment if automatic detection is required for launch | Log real device outcomes, false prompts, missed visits and battery impact without personal location history |

Do not hold functional improvements for the identity. If branding arrives early, integrate against the last tested version and rerun the same checks. Avoid infrastructure for features outside the brief.
