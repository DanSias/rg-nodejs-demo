# RocketGate Node.js Demo

A TypeScript/Express demo site showing three RocketGate checkout integration styles.

## Setup

```bash
cp .env.example .env   # fill in your credentials
npm install
npm run dev            # starts tsx watch on src/server.ts
```

Default port: **3210** (override with `PORT=` in `.env`).

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | HTTP port (default `3210`) |
| `ROCKETGATE_MERCHANT_ID` | Phase 2+ | Your RocketGate merchant ID |
| `ROCKETGATE_MERCHANT_PASSWORD` | Phase 3 | Merchant password (Full PAN / Embedded) |
| `ROCKETGATE_GATEWAY_URL` | Phase 3 | Override gateway URL |
| `ROCKETGATE_HASH_SECRET` | Phase 2+ | Shared secret for hosted-page link signing |

Check `/config` in the browser to verify which variables are set (values are always masked).

---

## Demo pages

| URL | Description |
|---|---|
| `/` | Overview — links to all three checkout styles |
| `/hostedpage` | **Hosted Page** demo (Phase 2) |
| `/embedded-fields` | Embedded Fields demo (Phase 3 — placeholder) |
| `/full-pan` | Full PAN demo (Phase 3 — placeholder) |
| `/return/success` | Success return page (shows query params) |
| `/return/failure` | Failure return page (shows query params) |
| `/health` | `{"ok":true}` |
| `/config` | Env var presence check (masked values) |

---

## Hosted Page Demo

The Hosted Page flow signs a set of checkout parameters with `ROCKETGATE_HASH_SECRET`
using SHA1, then builds a URL pointing to the RocketGate-hosted payment form.
Card data never touches your server.

### Required env vars

```
ROCKETGATE_MERCHANT_ID=your_merchant_id
ROCKETGATE_HASH_SECRET=your_hash_secret
```

### Flow

1. Navigate to `http://localhost:3210/hostedpage`.
2. Fill in the order details (amount, invoice ID, customer name, return URLs).
3. Click **Generate link**.
4. The server signs the parameters and returns the checkout URL.
5. Click **Continue to checkout →** to open the RocketGate-hosted payment page
   (uses the dev gateway unless `NODE_ENV=production`).
6. After payment, RocketGate redirects back to your success or failure URL,
   appending response parameters as query string values.
7. The `/return/success` and `/return/failure` pages display those parameters
   for debugging.

### Options

- **Redirect immediately** — instead of showing the generated URL, the server
  sends a `302` redirect straight to the RocketGate checkout page.
- **Show debug panel** — displays the canonical parameter list and the hash
  input string (with the secret replaced by `****`) so you can verify the
  signing logic.

### Checkout types

The **Checkout type** dropdown controls which flags are merged into the signed
parameter set before the URL is built. All types use the same servlet endpoint;
behaviour is determined by the `purchase`, `storeCard`, and `recurring` fields.

| Type | `purchase` | `storeCard` | `recurring` | Use when |
|---|---|---|---|---|
| **Purchase** | `true` | — | — | Immediate charge |
| **Pre-Authorization** | `false` | — | — | Auth-only; capture later |
| **Tokenization** | `false` | `true` | — | Store card, no charge |
| **Rebill / Subscription** | `true` | — | `true` | Initial subscription charge |

Variant flags are applied in `src/lib/hostedpage/variants.ts` and merged into the
params just before canonicalization, so they always appear in the correct hash order.

### Hash algorithm

Parameters are concatenated as `key=value&key=value&...&secret=<HASH_SECRET>`
(raw, non-URL-encoded values), then SHA1-hashed and base64-encoded.
The `&hash=` value is appended last in the query string.
See `src/lib/hostedpage/` for the full implementation.

---

## Project structure

```
src/
  server.ts               Express app + routing
  lib/
    env.ts                Typed config loaded from dotenv
    redact.ts             Secret-masking helpers
    hostedpage/
      types.ts            HostedPageParams + HostedPageDebug interfaces
      canonicalize.ts     Stable field ordering for hashing
      hash.ts             SHA1 hash computation
      variants.ts         Checkout type definitions + resolveVariant()
      buildUrl.ts         Assembles the final checkout URL
  routes/
    index.ts              GET /
    hostedpage.ts         GET + POST /hostedpage
    embeddedFields.ts     GET /embedded-fields
    fullPan.ts            GET /full-pan
    return.ts             GET /return/success, /return/failure
  views/
    partials/
      header.ejs          Nav + <head>
      footer.ejs          Closing tags
    index.ejs             Overview page
    hostedpage.ejs        Hosted Page form + result
    embedded-fields.ejs   Placeholder
    full-pan.ejs          Placeholder
    result.ejs            Return page
public/
  styles.css              Site-wide styles
```
