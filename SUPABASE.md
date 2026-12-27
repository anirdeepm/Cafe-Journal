# Share links with Supabase

The web journal sends only visits someone chose to share. The separate Cafe Time app waitlist below collects email addresses. A waitlist entry does not create a journal account. Until config.js is filled in, the link controls stay hidden and everything else works.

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

## Cafe Time launch waitlist

Apply [the waitlist migration](supabase/migrations/20261227000000_waitlist.sql) once in the SQL Editor of the project configured in config.js before publishing /landing/. It creates public.app_waitlist and a restricted join_waitlist RPC. No changes to shared cards are needed. The existing publishable key is sufficient to join. No service key belongs in the site.

The list stores only a normalized email and signup timestamp. The RPC accepts duplicate joins without disclosing membership. Only database administrators should read or export entries. The 500-address hourly cap is a basic ceiling. There is no email verification or automated mailing. Use the list for the promised launch notice only.

The local preview uses an in-memory database on 127.0.0.1:8124 and never writes to Supabase. For a fresh preview, serve this root with `python3 -m http.server 8123 --bind 127.0.0.1`. In a second terminal run the following commands from the project root.

```sh
DEPS=$(mktemp -d)
npm install --prefix "$DEPS" @electric-sql/pglite@0.6.4
NODE_PATH="$DEPS/node_modules" node tests/waitlist-preview.cjs
```

Visit http://127.0.0.1:8123/landing/ with a test email. Stopping the preview API clears its list. For database tests alone append `--test` to the node command. Only loopback hosts and file previews use the test path. Hosted previews use the configured Supabase project.
