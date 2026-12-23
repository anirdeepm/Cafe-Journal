# Data and implementation

The baseline is plain HTML, CSS and JavaScript. index.html owns layout and controls, theme.css owns the palette, fonts and radii, app.js owns state, rendering and export. No server is required. The canvas is 1080 × 1080. Its accessible label and copy action use summary().

## Current local record

store.js owns storage. The browser key cafe-visits-v2 holds the visits.

```json
{"version":2,"visits":[{"id":"mjc1x2-k3f9a0b1c2","name":"Sunday Press","area":"Hindustan Park, Kolkata","time":1798020000000,"day":"2026-12-23","source":"sample","answers":{"taste":"good","atmosphere":"quiet","purpose":"work","returnIntent":"yes"}}]}
```

Time is capture time in milliseconds. Day is the local calendar day at capture. Source is sample, manual or matched. The older cafe-visits-v1 key is read once to migrate and is never changed. The prototype stores sample check-ins too. Use a separate test browser profile.

## Phase 2 requirements (implemented)

- Introduce stable visit IDs at draft creation. Save through a repository with list, get, upsert and remove operations. Lock submission until it resolves.
- Use named codes such as taste=good, atmosphere=quiet, purpose=work, returnIntent=yes. Translate labels at render time. Retain a snapshot of venue name, locality, original local calendar day, captured instant and source (sample, manual or matched). Avoid storing raw GPS.
- Validate each older record, map all twelve labels explicitly and write a separate v2 key. Verify count and values before reading from v2. Keep v1 intact for rollback. Surface unreadable data without overwriting it.
- Use a single card model for preview, PNG and plain text. Include café, area, day and answers only. No account, coordinates, provider IDs or other visits. Preview before invoking the device share sheet. Fall back to PNG or selectable text on unsupported devices.
- Keep persistence local for the first build. Browser storage can be cleared and is not a backup. A hosted public link would introduce hosting, access and revocation decisions. The brief permits a card alone.
