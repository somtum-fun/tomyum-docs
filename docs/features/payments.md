# Store and payments

[payments-service-tomyum](https://github.com/somtum-fun/payments-service-tomyum) is the open-source (MIT) FastAPI
payment microservice for selling `osu!supporter` and accepting supporter donations. It keeps all payment API keys,
webhook verification, on-chain crypto watchers, and slip processing out of your game server process, and supports
both **[TomYum-OSS](https://github.com/somtum-fun/TomYum-OSS) + [osu-web-tomyum](https://github.com/somtum-fun/osu-web-tomyum)**
(`BACKEND_MODE=tomyum`) and **[bancho.py](https://github.com/osuAkatsuki/bancho.py)** (`BACKEND_MODE=bancho`) out of
the box.

## Payment rails

You can enable any combination of the four built-in payment rails:

| Rail | Settlement | Gateway fee | Highlights |
|---|---|---|---|
| **Stripe** (Cards, Apple Pay, Google Pay) | Automatic (signed webhook + 2-minute recovery sweep) | Standard Stripe fee | THB or USD checkout, `payment_status == "paid"` enforcement for async methods, row-locked idempotency |
| **TON & USDT (TON Network)** | Automatic (8s checkout poll + 25s background sweep) | **0%** (100% self-custody) | Direct transfers to your mainnet `UQ...` wallet from Telegram Wallet, Tonkeeper, MyTonWallet, Bybit or OKX; official Tether USDt Jetton master pinning; unique memo & `onchain_tx_hash` anti-replay |
| **TrueMoney Wallet** (Angpao vouchers) | Automatic (instant voucher redeem) | **0%** | Pre-redeem denomination check on store orders so wrong-amount vouchers aren't burned, exact `Decimal` satang arithmetic |
| **PromptPay QR + slip review** | Staff or Discord bot approval | **0%** | Pillow verification, EXIF-stripping JPEG re-encoding, 256-bit slip tokens, Discord alerts, `/admin/donations/*` review API |

---

## Mode 1: TomYum-OSS + osu-web-tomyum (`BACKEND_MODE=tomyum`)

When paired with `osu-web-tomyum`, players shop in the website's built-in store (`/store/listing`):

1. `osu-web-tomyum` creates the store order and forwards checkout actions over the internal Docker network to
   `http://payments:8001/store/*`, authenticated with your `SHARED_INTEROP_SECRET`.
2. When payment settles (Stripe webhook, Toncenter v3 on-chain confirmation, or TrueMoney voucher redeem),
   `payments-service-tomyum` calls `POST {OSU_WEB_URL}/_lio/tomyum/store-order-paid` signed with `X-LIO-Signature`.
3. `osu-web-tomyum` delivers the supporter tag (including gifted tags), updates the player's account immediately in
   TomYum, and sends the receipt.

### 1. Create the `payments` database and run migrations

On the MySQL server shared with `osu-web-tomyum` (whose accounts live in `osu.phpbb_users`), create a `payments`
database and grant `SELECT` on `osu.phpbb_users`:

```sql
CREATE DATABASE IF NOT EXISTS payments CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'payments'@'%' IDENTIFIED BY 'replace_with_strong_db_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON payments.* TO 'payments'@'%';
GRANT SELECT ON osu.phpbb_users TO 'payments'@'%';
FLUSH PRIVILEGES;
```

Clone `payments-service-tomyum` and apply all three SQL migrations in order:

```bash
git clone https://github.com/somtum-fun/payments-service-tomyum.git
cd payments-service-tomyum

mysql -h 127.0.0.1 -u root -p payments < migrations/001_donation_transactions.sql
mysql -h 127.0.0.1 -u root -p payments < migrations/002_store_order_id.sql
mysql -h 127.0.0.1 -u root -p payments < migrations/003_ton_crypto.sql
```

### 2. Configure `osu-web.env`

In `deploy/production/osu-web.env`, enable the store, point it at the `payments` container, and list the checkout
buttons you want shown (`truemoney`, `stripe`, `ton`):

```dotenv
TOMYUM_STORE_ENABLED=true
TOMYUM_PAYMENTS_URL=http://payments:8001
TOMYUM_STORE_PROVIDERS=stripe,ton
```

Ensure `SHARED_INTEROP_SECRET` in `deploy/production/.env` (and `osu-web.env`) is a strong random secret:

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
```

### 3. Configure `payments-service-tomyum` `.env`

Copy `.env.example` to `.env` inside `payments-service-tomyum`:

```dotenv
APP_HOST=0.0.0.0
APP_PORT=8001
BACKEND_MODE=tomyum

DB_HOST=mysql
DB_PORT=3306
DB_USER=payments
DB_PASS=replace_with_strong_db_password
DB_NAME=payments

# Internal URL of osu-web-tomyum's web container on the Docker network
OSU_WEB_URL=http://osu-web-nginx:80
# Must match osu-web-tomyum's SHARED_INTEROP_SECRET
TOMYUM_STORE_HMAC_SECRET=your_shared_interop_secret
OSU_WEB_DB_NAME=osu

DOMAIN=example.com
PUBLIC_BASE_URL=https://payment.example.com
SUPPORT_URL=https://osu.example.com/home/support

# Stripe (leave STRIPE_SECRET_KEY empty to disable)
STRIPE_SECRET_KEY=rk_live_your_restricted_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
STRIPE_CURRENCY=thb
STRIPE_THB_TO_USD_RATE=0.028

# Direct on-chain TON & USDT on TON (0% gateway fee)
TON_ENABLED=true
TON_WALLET_ADDRESS=UQ_your_48_char_mainnet_ton_wallet_address
TONCENTER_API_URL=https://toncenter.com/api/v3
TONCENTER_API_KEY=
TON_QUOTE_TTL_SECONDS=1800

# TrueMoney Angpao vouchers (optional; add truemoney to TOMYUM_STORE_PROVIDERS if enabled)
TRUEMONEY_ENABLED=false
TRUEMONEY_PHONE=

# Keep false unless you also expose direct /donate/promptpay/* endpoints
PROMPTPAY_ENABLED=false
```

### 4. Add the `payments` container to Docker Compose

Add `payments` to your `compose.override.yaml` on the same Docker network as MySQL and `osu-web`:

```yaml
services:
  payments:
    build: ./payments-service-tomyum
    restart: unless-stopped
    depends_on:
      - mysql
    env_file:
      - ./payments-service-tomyum/.env
    volumes:
      - payments_data:/app/.data
    ports:
      - "127.0.0.1:8001:8001"

volumes:
  payments_data:
```

### 5. Expose the webhook through Caddy

Because `osu-web-tomyum` talks to `http://payments:8001` over the internal Docker network, only `/health` and
Stripe's webhook (`/donate/stripe/webhook`) need to be reachable from the internet in **Caddy**:

```caddyfile
payment.example.com {
    encode zstd gzip

    @public_paths {
        path /health
        path /donate/stripe/webhook
    }

    handle @public_paths {
        reverse_proxy 127.0.0.1:8001
    }

    handle {
        respond "Not Found" 404
    }
}
```

---

## Mode 2: bancho.py (`BACKEND_MODE=bancho`)

`payments-service-tomyum` also works standalone with vanilla **[bancho.py](https://github.com/osuAkatsuki/bancho.py)**
and any frontend (`guweb`, `gulag-web`, or a custom SPA) — with **zero patches required on `bancho.py`**.

When any payment rail settles, `payments-service-tomyum` locks the `donation_transactions` row and the recipient's
`users` row (`SELECT ... FOR UPDATE`) and extends their supporter time atomically:

```sql
UPDATE `bancho`.`users`
SET donor_end = GREATEST(UNIX_TIMESTAMP(), COALESCE(donor_end, 0)) + :added_seconds,
    priv      = priv | :priv_bit
WHERE id = :id;
```

### 1. Apply migrations

You can apply `001`..`003` directly to your `bancho` database (they only create and alter `donation_transactions`)
or to a separate `payments` database with `BANCHO_DB_NAME=bancho`:

```bash
mysql -h 127.0.0.1 -u bancho -p bancho < migrations/001_donation_transactions.sql
mysql -h 127.0.0.1 -u bancho -p bancho < migrations/002_store_order_id.sql
mysql -h 127.0.0.1 -u bancho -p bancho < migrations/003_ton_crypto.sql
```

### 2. Configure `.env` for `bancho.py`

```dotenv
APP_HOST=0.0.0.0
APP_PORT=8001
BACKEND_MODE=bancho

DB_HOST=mysql
DB_PORT=3306
DB_USER=bancho
DB_PASS=replace_with_strong_db_password
DB_NAME=bancho
BANCHO_DB_NAME=bancho

DOMAIN=example.com
PUBLIC_BASE_URL=https://payment.example.com
SUPPORT_URL=https://example.com/support

# Supporter bit OR'd into users.priv:
# - 4  (1 << 2) for classic Ripple/custom schemas
# - 16 (1 << 4) for upstream osuAkatsuki/bancho.py Privileges.SUPPORTER
# - 48 (16 | 32) for SUPPORTER | PREMIUM
BANCHO_SUPPORTER_PRIV_BIT=16

# Admin privilege mask required for /admin/donations/* (24576 = ADMINISTRATOR | DEVELOPER)
BANCHO_ADMIN_PRIV_MASK=24576

# Allow players to donate/gift by username without logging in first
BANCHO_ALLOW_UNAUTHENTICATED_DONATE=false

# Supporter days granted per 1 THB on /donate/* (e.g. 1.8 => 50 THB = 90 days; 0.6 => 50 THB = 30 days)
DONATION_DAYS_PER_THB=1.8
```

Then enable any combination of `STRIPE_*`, `TON_*`, `TRUEMONEY_*`, and `PROMPTPAY_*` as shown above.

### 3. Authentication & endpoints for `bancho.py` frontends

Every `/donate/*` checkout endpoint accepts four authentication styles:

1. **Session cookie or bearer token** from `bancho.py`'s `sessions` table (`Cookie: session=<token>` or `Authorization: Bearer <token>`).
2. **Player credentials** (`Authorization: Basic base64(username:password)` or `X-Username` / `X-Password`), verified against `users.pw_bcrypt` using `bcrypt(md5(password))`.
3. **Server-to-server proxy** from `guweb` (`X-Internal-Token: <BANCHO_INTERNAL_TOKEN>` + `X-User-Id: <id>`).
4. **Public username checkout** when `BANCHO_ALLOW_UNAUTHENTICATED_DONATE=true` (`target_username` or `target_user_id` in the JSON/form body).

Key endpoints exposed for `bancho.py` frontends and staff bots:

- `GET /donate/providers` — active payment rails and `days_per_thb` rate
- `GET /donate/users/lookup?username=...` — recipient lookup for gifting or public checkout
- `POST /donate/stripe/checkout` & `POST /donate/stripe/webhook` — Stripe Checkout & webhook
- `POST /donate/ton/checkout`, `POST /donate/ton/{id}/verify`, `POST /donate/ton/{id}/cancel` — locked 30-minute `USDT (TON)` or `TON` quote with QR deep links (`ton://transfer/...`, Tonkeeper)
- `POST /donate/truemoney/redeem` — TrueMoney Angpao voucher redemption
- `POST /donate/promptpay/submit` & `GET /donate/promptpay/slip/{token}` — PromptPay slip upload
- `GET /admin/donations`, `POST /admin/donations/{id}/approve`, `POST /admin/donations/{id}/reject` — staff & Discord bot (`Authorization: Bearer <BOT_API_TOKEN>`) approval API

### 4. Caddy reverse proxy for `bancho.py`

Terminate TLS in **Caddy** and block internal `/store/*` endpoints when running in `bancho` mode:

```caddyfile
payment.example.com {
    encode zstd gzip

    @store path /store/*
    respond @store "Not Found" 404

    reverse_proxy 127.0.0.1:8001
}
```

---

## Provider setup notes

### Stripe
1. In the Stripe Dashboard under **Developers → Webhooks**, add `https://payment.example.com/donate/stripe/webhook`.
2. Subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, and `checkout.session.expired`.
3. Prefer a restricted Stripe key (`rk_live_...`) with **Checkout Sessions: Write** permission for `STRIPE_SECRET_KEY`,
   and put the endpoint signing secret (`whsec_...`) in `STRIPE_WEBHOOK_SECRET`.

### Direct on-chain TON & USDT (TON)
- Use a **self-custody** mainnet TON wallet address (`UQ...` non-bounceable format from Tonkeeper, MyTonWallet, or
  Telegram TON Space) for `TON_WALLET_ADDRESS`.
- ::: warning Don't use a centralized exchange deposit address
  Centralized exchanges require their own deposit memo to credit your exchange account, whereas
  `payments-service-tomyum` generates a unique per-order memo (`ST-...` / `SD-...`) to match each player's transfer.
  Players *sending* from Bybit, OKX, or Telegram Wallet to your self-custody `UQ...` address work normally.
  :::
- `payments-service-tomyum` validates CRC16 checksums, rejects testnet addresses, and pins `USDT` strictly to the
  official Tether USDt Jetton Master on TON (`EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs`) so fake Jettons are
  never accepted.

### Verification

Check that `payments-service-tomyum` is healthy and connected to the expected backend mode:

```bash
curl -fsS https://payment.example.com/health
# {"status":"ok","backend":"tomyum"}   (or "bancho")
```

For full request/response payload examples and custom HMAC frontend signing, see the
[`payments-service-tomyum` documentation](https://github.com/somtum-fun/payments-service-tomyum).
