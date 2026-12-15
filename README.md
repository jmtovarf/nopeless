# Nopeless

Ask someone a big question with a link. English and Spanish. The same code runs on your computer and on Cloudflare's free plan.

![The Nopeless home page: a list of questions on the left, and the letter with a pink heart character on a phone on the right](docs/screenshot.png)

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

## Put it online

Follow [DEPLOY.md](DEPLOY.md): Cloudflare, domain, emails, payments, ads and search, in order.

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

Branches: `staging` is published to the staging site on every push, `master` is the released code, and production goes live
only when you run the Production workflow. Setup and details are in [DEPLOY.md](DEPLOY.md#branches-and-automatic-deployments).

1. Make a branch from `staging`, change things, run `npm test`, and open a pull request to `staging`.
2. Merging publishes it to the staging site. When it looks right, open a pull request from `staging` to `master`.
3. Merging to `master` tests it and creates a tag and a release, using the version in `package.json` or the next patch number.
4. To go live, run the Production workflow in the Actions tab with that tag.

Or from your computer: `npm run ship` on `staging` or `master` publishes that branch to its site.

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
