# Menuloom: QR menu builder

Static SaaS: landing (`index.html`), dashboard (`app.html`), public menu page (`m.html?id=`).

- 85 templates: 11 signature + 74 palettes collected from open shadcn registries (contrast-checked), 5 animated layouts ported from WeInc blocks (MIT): mask, paper, curtain, slats, chalk.
- Accounts: Google sign-in through Supabase. Without keys the app runs as a demo workspace stored in the browser.
- Plans and limits: Free (1 menu, 2 languages), Pro (5, 7, all templates, WhatsApp orders), Business (25). Limits are enforced in the UI and, with Supabase, in the database (`supabase/schema.sql`).

## Turn on Google sign-in
1. Create a free project at supabase.com, run `supabase/schema.sql` in the SQL editor.
2. Authentication → Providers → Google: paste a Google OAuth client ID/secret; add the site URL to redirect URLs.
3. Put the project URL and anon key into `js/config.js`.
