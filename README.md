# Nopeless

Ask someone a big question with a link. English and Spanish. The same code runs on your computer and on Cloudflare's free plan.

## Run it here

    node server.js                  # http://localhost:4520 (Node 12 or newer, nothing to install)
    HOST=0.0.0.0 node server.js     # also reachable from phones on the same Wi-Fi

Settings live in `.env` (see `.env.example`). `/admin` asks for the `ADMIN_PASSWORD` in that file.

| Page | What it is |
|---|---|
| `/` | Write a question, with a live preview |
| `/p/:id` | The letter the recipient opens |
| `/track/:id#key` | The sender's private page: share, follow, delete |
| `/inbox` | Copies of the emails for questions made in this browser |
| `/ideas` | Every question, and one advice page per occasion for search engines |
| `/suggest` | Where anyone can suggest an idea |
| `/admin` | Earnings, transfers to confirm, statistics and suggestions. Never anyone's letters |

## Put it online (free)

You need Node 22.19 or newer for Cloudflare's `wrangler` tool. Run these in this folder.

1. Create a free account at cloudflare.com, then `npx wrangler login`.
2. `npx wrangler d1 create nopeless`, and paste the `database_id` it prints into `wrangler.toml`.
3. `npm install`, then `npm run migrate` to create the tables. Run it again whenever `migrations/` has a new file.
4. `npx wrangler deploy`. This gives you a `workers.dev` address.
5. `npx wrangler secret put ADMIN_PASSWORD`, with a long password of your own.
6. Buy a domain and add it to the Worker in the Cloudflare dashboard. Set `APP_URL` in `wrangler.toml`.

**Real emails.** Create an account at resend.com, verify your domain there, then run `npx wrangler secret put RESEND_API_KEY`
and set `MAIL_FROM` in `wrangler.toml`, for example `Nopeless <hello@your-domain.com>`. Deploy again. If an email fails, the
answer is still saved and the sender's page says so.

**Google ads.** Set `CONTACT_EMAIL`, deploy, then add your domain in AdSense. Put your `ca-pub-...` number in `ADSENSE_CLIENT`
and deploy: that adds Google's script, the ownership tag and `/ads.txt`. Once approved, create a display ad and put its number in
`ADSENSE_SLOT`, or leave it empty and turn on Auto ads. In AdSense, open "Privacy & messaging" and publish the European consent
message. Ads only show on `/` and `/ideas`, never in a letter or on a private page.

## Get paid

Plus letters cost one payment and unlock four more characters, a secret message and an ending without our link. The link opens only
after the provider confirms the payment. Each way to pay appears once its settings exist; with none, Plus extras are free.
Prices are `PLUS_PRICE_USD` and `PLUS_PRICE_COP`. Set every secret below with `npx wrangler secret put NAME`.

**Wompi (Colombia: PSE, Nequi, Bancolombia, cards).** Copy the keys from Wompi's developer section into `WOMPI_PUBLIC_KEY`,
`WOMPI_INTEGRITY_SECRET` and `WOMPI_EVENTS_SECRET`. Set the events URL there to `https://your-domain.com/api/hooks/wompi`.
Keys that start with `pub_test_` use Wompi's sandbox.

**PayPal.** Create an app at developer.paypal.com and set `PAYPAL_CLIENT_ID` and `PAYPAL_SECRET`. Add a webhook to
`https://your-domain.com/api/hooks/paypal` with the events `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.REFUNDED`,
`PAYMENT.CAPTURE.REVERSED` and `CHECKOUT.ORDER.APPROVED`, and put its ID in `PAYPAL_WEBHOOK_ID`. Change `PAYPAL_ENV` to `live` last.

**Bre-B.** Set `BREB_KEY` and `BREB_HOLDER` in `wrangler.toml`. Transfers wait in `/admin` until you find them in your bank app.

`PAYMENTS_TEST=1` in `.env` adds a pretend payment. It only works on your own computer.

## Suggestions

`node scripts/suggestions.js` prints new suggestions that aren't in a report in `reviews/` yet. For the live site, set `SITE_URL` and
`SITE_ADMIN_PASSWORD` in `.env`. The weekly review writes its report to `reviews/`, which stays on your computer.

## Work on it

The automation in steps 2 and 3 is not on GitHub yet. Until it is, run `npm test` and tag by hand:
`git tag $(sh scripts/next-tag.sh) && git push --tags`.

1. Make a branch, change things, run `npm test`, and open a pull request to `master`.
2. Merging tests the result and creates a tag and a release. It uses the version in `package.json`, or the next patch number.
3. To publish, run the Deploy workflow in GitHub's Actions tab with that tag. It needs the repository secrets `CLOUDFLARE_API_TOKEN`
   and `CLOUDFLARE_ACCOUNT_ID`.

## What people can write

Questions come only from `public/occasions.js`; the server accepts an occasion and a number, never a question. The line underneath, follow-ups,
offers, names and secret are free text, checked against `src/words.js`. It is a word list, so it stops the obvious and not everything.

## Colors

Change the site's colors and each letter mood in `/admin`. They are saved in the database and used in pages, letters and emails.
Combinations that are hard to read can't be saved. The defaults are in `public/palettes.js`.

## Search engines

Public pages live under `/en` and `/es`, with their own titles, descriptions and share pictures. `/sitemap.xml` lists them all. Once the site
is online, set `APP_URL`, add the domain in Google Search Console and submit `https://your-domain.com/sitemap.xml`. Letters and private pages
are kept out of search results.

## Limits built in

Per visitor and day: 20 questions, 20 payment attempts, 5 suggestions, 10 emailed letters, 10 wrong admin passwords (off when running only on your computer).
Each letter can be emailed three times. Links are removed from text we email. Letters are deleted after 180 days.

## Where things are

- `src/app.js` routes and rules, `src/mail.js` emails, `src/store-file.js` and `src/store-d1.js` storage
- `public/strings.js` sender's words, `public/letter-strings.js` recipient's words, `public/occasions.js` the questions, `src/guides.js` the advice pages
- `src/payments.js` PayPal and Wompi, `migrations/` database tables, `test/` tests
- `public/characters.js` the characters. To add one, give it a body there and list it in `SHAPES` in `src/app.js`
- `public/scene.js` the letter and the five No styles, `public/flow.js` which follow-up comes next
- Change the name with `APP_NAME`, and the colors in `/admin`
