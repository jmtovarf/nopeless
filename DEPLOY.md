# Put Nopeless online

Do the steps in order. After step 4 the site works and everything is free to use; email, payments and ads can be added later, one at a time.
Run every command in this folder. When a command asks for a secret, paste it there: never in a file that goes to GitHub, or in a chat.

| Tool | What for | Cost to start |
|---|---|---|
| Cloudflare | Site, database and domain | Free plan: 100,000 requests a day. The domain is paid |
| Resend | Real emails | Free plan: 3,000 emails a month, 100 a day |
| Wompi | PSE, Nequi and cards in Colombia | Per sale: 2.65% + COP 700 + VAT |
| PayPal | Other countries | Per sale: about 3.49% + US$0.49 |
| Google AdSense | Ads | Free |

WhatsApp needs no setup: the letter opens in the sender's own WhatsApp.

## Three environments

| | Development | Staging | Production |
|---|---|---|---|
| Where | http://localhost:4520 | `nopeless-staging` on workers.dev | `nopeless`, on your domain |
| Data | Files in `data/` | D1 database `nopeless-staging` | D1 database `nopeless` |
| Payments | Pretend | Wompi test keys, PayPal sandbox | Live keys |
| Settings | `.env` | `[env.staging.vars]` in `wrangler.toml` | `[vars]` in `wrangler.toml` |
| Secrets | `.env` | `npx wrangler secret put NAME --env staging` | `npx wrangler secret put NAME --env=""` |
| Tables and deploy | Nothing to do | `npm run migrate:staging`, `npm run deploy:staging` | `npm run migrate`, `npm run deploy` |

Staging has a yellow label, stays out of search engines and refuses live payment keys. Use a different password and different keys in each one.
Never copy real letters to staging or to your computer.

## 1. Prepare your computer

```bash
nvm install 22
nvm use 22
npm install
```

## 2. Cloudflare account and database

1. Create a free account at https://dash.cloudflare.com/sign-up.
2. Sign in from the terminal. It opens your browser, and you have about two minutes to approve. This asks only for what Nopeless needs:

   ```bash
   npx wrangler login --scopes account:read user:read workers:write workers_scripts:write workers_routes:write workers_tail:read d1:write zone:read
   ```
3. Create both databases. If it offers to add the binding for you, answer **no**, because `wrangler.toml` already has it:

   ```bash
   npx wrangler d1 create nopeless-staging
   ```
   ```bash
   npx wrangler d1 create nopeless
   ```
4. In `wrangler.toml`, copy the first `database_id` over `REPLACE_WITH_YOUR_STAGING_DATABASE_ID` and the second over `REPLACE_WITH_YOUR_DATABASE_ID`.
5. Create the tables:

   ```bash
   npm run migrate:staging
   ```
   ```bash
   npm run migrate
   ```

## 3. First deployment

Staging first. Set its admin password, then try everything there:

```bash
npm run deploy:staging
```

```bash
npx wrangler secret put ADMIN_PASSWORD --env staging
```

Then production:

```bash
npm run deploy
```

It prints an address that ends in `workers.dev`. Then choose a long admin password, different from the local one:

```bash
npx wrangler secret put ADMIN_PASSWORD --env=""
```

**Check:** create a letter, answer it, and open `/admin`. Emails show only in the demo inbox for now.

## 4. Your domain

1. Buy the domain in Cloudflare (Domain Registration). If it is sold elsewhere, buy it there, add it to Cloudflare and change its nameservers.
2. Open Workers & Pages > nopeless > Settings > Domains & Routes > Add > Custom Domain, and type it.
3. In `wrangler.toml` set `APP_URL = "https://your-domain.com"` and `CONTACT_EMAIL`. Run `npm run deploy`.

**Check:** `https://your-domain.com/sitemap.xml` lists pages that start with your domain.

## 5. Real emails with Resend

1. Create an account at https://resend.com and add your domain under Domains. "Sign in to Cloudflare" adds the DNS records for you.
2. Wait until the domain says Verified. It can take up to 72 hours.
3. Under API Keys, create a key that can only send, and save it:

   ```bash
   npx wrangler secret put RESEND_API_KEY --env=""
   ```
4. In `wrangler.toml` set `MAIL_FROM = "Nopeless <hola@your-domain.com>"` with the verified domain. Run `npm run deploy`.

**Check:** send yourself a letter by email and answer it. `/admin` counts sent and failed emails.

## 6. Wompi, for Colombia

1. Register at https://comercios.wompi.co. Have your ID, RUT and bank account ready; Wompi confirms what it needs for your case.
2. Start on **staging** with the **test** keys from the developers section: use `--env staging` instead of `--env=""`. Public key, integrity secret and events secret, in that order:

   ```bash
   npx wrangler secret put WOMPI_PUBLIC_KEY --env=""
   ```
   ```bash
   npx wrangler secret put WOMPI_INTEGRITY_SECRET --env=""
   ```
   ```bash
   npx wrangler secret put WOMPI_EVENTS_SECRET --env=""
   ```
3. In the same section, set the events URL for the test environment to `/api/hooks/wompi` on your staging address.
4. **Check:** create a Plus letter and pay with card `4242 4242 4242 4242`, any future date and any 3-digit code, or with Nequi `3991111111`.
   The link must appear and the sale must show in `/admin`.
5. **Go live:** repeat step 2 with the production keys and `--env=""`, and set the production events URL to `https://your-domain.com/api/hooks/wompi`. Then make one real purchase.

As soon as one way to pay exists, Plus letters stop being free.

## 7. PayPal, for other countries

1. With a PayPal business account, open https://developer.paypal.com > Apps & Credentials, stay in **Sandbox** and create an app.
2. In the app, add a webhook to `/api/hooks/paypal` on your staging address with these events: `CHECKOUT.ORDER.APPROVED`,
   `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.REFUNDED` and `PAYMENT.CAPTURE.REVERSED`.
3. Save the client ID, the secret and the webhook ID, on staging first (`--env staging`):

   ```bash
   npx wrangler secret put PAYPAL_CLIENT_ID --env=""
   ```
   ```bash
   npx wrangler secret put PAYPAL_SECRET --env=""
   ```
   ```bash
   npx wrangler secret put PAYPAL_WEBHOOK_ID --env=""
   ```
4. **Check:** pay for a Plus letter with a sandbox personal account.
5. **Go live:** create the app again under **Live**, with a webhook to `https://your-domain.com/api/hooks/paypal`, save the three new values with `--env=""`, set `PAYPAL_ENV = "live"` in `wrangler.toml`
   and run `npm run deploy`.

## 8. Bre-B (optional)

Set `BREB_KEY` and `BREB_HOLDER` in `wrangler.toml` and deploy. Every buyer sees them, so use a business key, not your ID or phone number.
You confirm each transfer in `/admin` after finding it in your bank app.

## 9. Google

1. **Search Console** (https://search.google.com/search-console): add the domain and submit `https://your-domain.com/sitemap.xml`.
2. **AdSense** (https://adsense.google.com): add the site, put your `ca-pub-...` number in `ADSENSE_CLIENT` and deploy. Google then reviews the site.
   Once approved, put an ad unit's number in `ADSENSE_SLOT` or turn on Auto ads, and publish the consent message in "Privacy & messaging".

## 10. Suggestions from the live site

On your computer, set `SITE_URL=https://your-domain.com` and `SITE_ADMIN_PASSWORD` in `.env`. The weekly review then reads the live suggestions.

## Publish a new version

1. Run `npm test`. If `migrations/` has a new file, run `npm run migrate:staging`.
2. Run `npm run deploy:staging` and try the change there, on a phone too.
3. Merge to `main` and tag it.
4. If `migrations/` has a new file, save a backup and run `npm run migrate`.
5. Run `npm run deploy`.

If something breaks, go back to the previous version. This does not undo database changes:

```bash
npx wrangler rollback --env=""
```

See live errors:

```bash
npx wrangler tail --env=""
```

## Database backups

The database is Cloudflare D1. It can go back to any moment of the last 7 days (30 on the paid plan). This shows how:

```bash
npx wrangler d1 time-travel info nopeless --env=""
```

Once a month, and before each migration, also save a copy on your computer. It holds people's letters and emails: git ignores the
`backups/` folder, so keep copies there, don't share them and delete the old ones.

```bash
mkdir -p backups && npx wrangler d1 export nopeless --remote --env="" --output backups/nopeless.sql
```
