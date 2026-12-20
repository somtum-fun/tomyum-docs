# The website (osu-web)

Your server's website is [osu-web](https://github.com/ppy/osu-web), the same Laravel site that runs osu.ppy.sh,
with TomYum's changes: [osu-web-tomyum](https://github.com/somtum-fun/osu-web-tomyum). It gives your players
profiles, rankings, beatmap pages and the forum, gives your staff their panels, and is where osu!lazer logs in.

The production setup installs and connects it for you. This page explains how the two fit together, and the
website commands you'll use.

## How TomYum and the website share data

- **Accounts live in the website's database** (`osu`). TomYum reads and writes them there, so one account works
  everywhere. In the compose file that's `TOMYUM_DATABASE__OSUWEBNAME=osu`.
- **Scores are copied to the website** as they're submitted, with the player's stats, so profiles, rankings and
  beatmap leaderboards fill up as people play.
- **pp on the website comes from ppy's score processor**, for osu!lazer and osu!stable plays alike, as on
  osu.ppy.sh. TomYum's own calculator gives the same numbers in the game.
- **Staff actions go both ways.** Restricting someone on the website takes effect in the game, and `!restrict` in
  the game shows on the website. The website's staff panels talk to TomYum's admin API, signed with the shared
  secret (`SHARED_INTEROP_SECRET` in `.env`).
- **Chat is shared.** Channels and private messages reach the game, the website and IRC.

TomYum also keeps its own database (`tomyum`) for what the website has no place for: replays, Relax and
Autopilot data, client hashes, custom beatmaps and so on. Both databases are on the same MySQL server.

## Running website commands

From `deploy/production`, the `artisan` service runs osu-web's command line:

```bash
docker compose run --rm artisan <command>
```

The ones you're most likely to need:

| Command | What it does |
|---|---|
| `migrate --force` | Applies the website's database changes. `deploy.sh` runs it on every update. |
| `tomyum:setup` | Creates what TomYum needs in the website's database: user groups, countries, genres and languages, the profile forum. Safe to run again. |
| `tomyum:es-ensure` | Creates any missing search index. `deploy.sh` runs it too. |
| `es:index-documents --types=beatmapsets,users --inplace` | Rebuilds the beatmap and user search. Use it if a map or a player can be opened by URL but doesn't show up in search. |

To make someone an administrator, use `./setup.sh admin <username>` (see [Production setup](/guide/production#_4-make-yourself-an-administrator)).

::: warning Don't run `artisan cache:clear`
The website's cache shares Redis with the score indexer's settings. Clearing it stops the score indexer, and new
scores stop reaching leaderboards. To pick up changed settings, restart instead: `docker compose up -d`. If it
happened anyway: `docker compose up -d score-indexer`.
:::

## The website's settings

The website reads `osu-web.env` in `deploy/production/`. The ones you'll most likely change:

| Setting | What it's for |
|---|---|
| `MAIL_DRIVER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_ADDRESS` | Sending mail: password resets, sign-in codes, notifications. Without them, mail only goes to the log. |
| `USER_BYPASS_VERIFICATION` | `true` (the default in the example) skips the emailed sign-in codes. Keep it on until mail works, or nobody can sign in from a new device. |
| `REGISTRATION_MODE_WEB` | `true` lets people sign up on the website. Signing up from the game always works. |
| `TOMYUM_RANKING_INACTIVE_DAYS` | Players without a score for this many days leave the rankings until their next one. Use the same number as `TOMYUM_RANKING__INACTIVEDAYS` in `tomyum.env`. `0` turns it off. |
| `BEATMAPSET_REQUIRED_HYPE`, `BEATMAPSET_REQUIRED_NOMINATIONS`, `BEATMAPSET_MINIMUM_DAYS_FOR_RANK` | How beatmap nominations work. See [Nominators](/features/bn). |
| `TICKETS_IMAP_HOST` | A mailbox to read support mail from. See [Support tickets](/features/tickets). |
| `TOMYUM_STORE_ENABLED`, `TOMYUM_PAYMENTS_URL`, `TOMYUM_STORE_PROVIDERS` | Selling `osu!supporter` in the store through `payments-service-tomyum`. See [Store and payments](/features/payments). |

After changing `osu-web.env`, run `docker compose up -d`.

## The website's code

`setup.sh` clones osu-web-tomyum into `~/osu-web` (set `OSU_WEB_PATH` in `.env` to use another checkout, such as
your own fork). `deploy.sh` pulls it and rebuilds the image on every update.

TomYum's changes to osu-web are kept small, so it can follow ppy's updates. If you change the website yourself,
fork osu-web-tomyum and point `OSU_WEB_PATH` at your fork.

## An older TomYum server without the website

TomYum can run with its own accounts (no website), which is how servers before 0.2 ran. To move such a server
onto the website, keeping everyone's account and password, run
[`tools/MigrateToOsuWeb`](https://github.com/somtum-fun/TomYum-OSS/tree/main/tools/MigrateToOsuWeb) before you
switch. A new server doesn't need it.
