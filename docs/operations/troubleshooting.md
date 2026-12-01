# Troubleshooting

Problems people have hit, and what fixed them. Commands run from `deploy/production` unless they say otherwise.

The first place to look is almost always a log:

```bash
docker compose ps                          # what's running, what keeps restarting
docker compose logs --tail 100 server      # TomYum
docker compose logs --tail 100 php         # the website
```

## Starting up

### TomYum exits with "osu-web group 'default' does not exist"

The website's user groups aren't there yet:

```bash
docker compose run --rm artisan tomyum:setup
docker compose up -d
```

### TomYum exits with "The website's accounts need the website's Redis"

TomYum is set to use the website's accounts (`Database:OsuWebName`) but has no Redis. Set
`TOMYUM_REDIS__CONFIGURATION` (the production compose file does: check you haven't overridden it).

### TomYum refuses to start: "Performance route backend ... is not a defined backend"

A `Performance` route or fallback names a backend that isn't defined (a typo, or a missing `TYPE` or `URL`). See
[pp and pp reworks](/features/pp-reworks#akatsuki-s-pp-for-relax-and-autopilot).

### `migrate` fails with "Unknown database 'osu_chat'"

The website uses several databases. MySQL only creates them on its first start, and older setups created fewer. Make
the missing ones, then migrate again:

```bash
docker compose run --rm artisan db:create
docker compose run --rm artisan migrate --force
```

### A service won't start because mounting `oauth-public.key` fails

TomYum, the spectator server and the notification server read the website's login key, which only exists once it's
made:

```bash
docker compose run --rm artisan passport:keys
docker compose up -d
```

### The notification server restarts with "EACCES: permission denied, open '/app/oauth-public.key'"

On an older compose file, the key can be readable only by the website's user. Once:

```bash
docker compose exec -u 0 php chmod 644 /app/storage/oauth-public.key
docker compose restart notification-server
```

### Docker Compose complains about `subpath`

You need Docker Compose 2.26 or newer and Docker Engine 27 or newer. Install Docker's own packages.

## Scores, search and the website

### New scores don't appear on profiles or leaderboards

The score indexer stopped, usually after someone ran `artisan cache:clear`:

```bash
docker compose up -d score-indexer
```

::: danger Don't run `artisan cache:clear`
The website's cache shares Redis with the score indexer's settings, its sessions and TomYum's own state. To pick up
changed settings, run `docker compose up -d` instead.
:::

### Leaderboards say "no such index [scores]"

The search alias wasn't set the first time. Once one score is in, run `./setup.sh` again: it points the alias.

### New maps or players don't show in search

They open by URL straight away, but listings and search read Elasticsearch. Rebuild it:

```bash
docker compose run --rm artisan es:index-documents --no-interaction
```

### A beatmap page errors, or shows no genre

Genres and languages come from `tomyum:setup`. Run it again (it's safe).

### Medals show up, but no "unlocked the ... medal" entry in activity

TomYum can't reach the website's internal API. The server log says `InterOp not configured`, or shows
`403 invalid_signature` when the shared secrets differ. In production both take `SHARED_INTEROP_SECRET` from `.env`.

### Website links are `http://`, or notifications don't connect

The website doesn't trust the proxies in front of it. Keep `TRUSTED_PROXIES=PRIVATE_SUBNETS` in `osu-web.env` (`*`
doesn't work there).

### Nobody can sign in to the website from a new device

The website emails a code, and without a mail server it never arrives. Set the `MAIL_*` settings, or keep
`USER_BYPASS_VERIFICATION=true` in `osu-web.env`.

### Relax and Autopilot pp looks like vanilla pp

That's the default: every mode uses ppy's calculator until you route Relax and Autopilot to the `pp-sidecar`. See
[pp and pp reworks](/features/pp-reworks).

### Custom ruleset plays get no pp

The website can't reach the Pla-ra service. `docker compose ps plara`; on an older setup, run `./deploy.sh` to add it.
See [custom rulesets](/features/custom-rulesets).

## Game clients

### osu!stable says it can't connect

- `./setup.sh check`: every hostname should answer.
- Each hostname must be on the tunnel ([Your domain and Cloudflare](/guide/domain-setup)).
- On your computer with `localtest.me`: open `https://c.localtest.me` in a browser. A certificate warning means
  `caddy trust` didn't run.

### osu!lazer says "Incorrect sign in"

The add-on ruleset isn't loaded, so lazer is asking osu.ppy.sh. See [osu!lazer](/clients/lazer#connecting).

### Old builds can't connect, or hang

- Cloudflare redirects them to HTTPS: turn off **Always Use HTTPS**, or exempt the game's hosts.
- "No such host is known" at startup: `HookTcpConnections=False` in `Titanic!.cfg`.
- .NET won't load `osu!.exe` ("loadFromRemoteSources"): unblock the folder with `Unblock-File`.
- Every download ends up in `Songs\Failed`: start with `Titanic.fallback.exe`, not `Titanic.exe`.
- Their logins are refused: device verification is on. Leave it off for original old builds.

See [old clients](/clients/old-clients).

### Beatmap set uploads fail near 100 MB

Cloudflare's Free plan refuses uploads over 100 MB. Keep `.osz` files under that.

## Running it

### The disk fills up

Docker's build cache grows with every update. `deploy.sh` trims it; between updates:

```bash
docker builder prune -af --max-used-space 20GB
```

### `backup.sh` can't find the volumes

It expects the compose project to be called `tomyum`, which `docker-compose.yml` sets. A `COMPOSE_PROJECT_NAME` in
`.env` overrides that. Changing the name on a running server makes Compose create new, empty volumes, so check
`docker volume ls` before you do.

### Watchdog alerts don't arrive

`./watchdog.sh --test`. It needs `WATCHDOG_DISCORD_TOKEN` and `WATCHDOG_DISCORD_USER` (your id) in `.env`, and you
must share a Discord server with the bot and allow DMs. See [monitoring](/operations/monitoring).

### The changelog step imports the wrong repositories

`changelog.sh` is set up for somtum.fun. Edit it, or take it out of your copy of `deploy.sh`.

## Running TomYum on your computer

### `scripts/dev-server.sh`: "Permission denied"

An older checkout: `git pull`, or run it as `bash scripts/dev-server.sh`.

### It uses the wrong database or Redis host

`config/.env` and `config/tomyum.yaml`, if you made them, are read too. Their examples use the Docker host names
`mysql` and `redis`. Use `127.0.0.1` there for a server running outside Docker, or remove the files.

### "address already in use" on 3306, 6379, 5000 or 6667

Another program has the port. See [Try it on your computer](/guide/local-testing#if-it-doesn-t-start).

## Still stuck?

Ask in **#bug-problem** on the [somtum.fun Discord](https://discord.gg/U6Ztb3mRyz) (tomyum-bancho category). Say what you
did, what happened, and paste the log lines around the error.
