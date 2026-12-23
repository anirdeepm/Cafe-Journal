# Share links with Supabase

Supabase holds only visits someone chose to share. The journal stays in the browser and there is no sign-up. Until config.js is filled in, the link controls stay hidden and everything else works.

## Set up once

1. Create a project at supabase.com.
2. In SQL Editor, paste and run supabase/migrations/20261223000000_shared_cards.sql.
3. From the project's API settings, copy the project URL and the publishable (or anon) key into config.js. Both are public by design. Never use the secret or service_role key.
4. Deploy again.

## How it works

- The chosen sticker and its position travel in the link after the ID (`#card=<id>-<sticker>-<x>-<y>`), so the table is unchanged. Links without them still open. If someone moves the sticker after sending a link, the sent link keeps the earlier sticker.
- links.js calls three database functions: save_card, get_card and remove_card. The table has no public access, so cards cannot be listed.
- A link carries a random 22-character ID after `#`. Anyone who has the link can see the card.
- Each card has a separate random key, kept in this browser under `cafe-links-v1`. The database stores only its hash. If browser storage is cleared, delete the row in the Supabase table editor instead.
- Editing a visit updates its link. Deleting the visit or choosing Stop sharing removes the card. An offline removal is retried the next time the app opens online.
- Saving is capped at 500 new cards an hour across the app. That is a basic ceiling, not full abuse protection.
