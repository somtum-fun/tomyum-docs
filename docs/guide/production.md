# Production setup

This puts a complete server online: TomYum, the website, ppy's services and the databases, on one Linux machine,
with Docker Compose. The installer, `setup.sh`, does the work. Expect about half an hour, most of it waiting for
the first build.

```
Players ──► Cloudflare ──tunnel──► caddy ─┬─► server       TomYum: bancho, /web/*, downloads
                                          ├─► osu-web      the website, and /api/v2 for osu!lazer
                                          └─► spectator    osu!lazer multiplayer and spectating

            MySQL, Redis and Elasticsearch stay inside Docker's network.
```

Players reach your machine through a **Cloudflare Tunnel**: an outgoing connection from your machine to
Cloudflare. So no web port is open on the machine, and its address stays private.

## Before you start

- A Linux machine that meets [What you need](/guide/requirements): Docker Engine 27+, Compose 2.26+, git,
  openssl, 6 GB of memory or more, about 40 GB free.
- Your domain on Cloudflare, and either a tunnel token or a Cloudflare API token. [Your domain and
  Cloudflare](/guide/domain-setup) walks you through both. Do that first.

## 1. Get TomYum

Clone it into your home folder:

```bash
cd ~
git clone https://github.com/somtum-fun/TomYum-OSS.git
cd TomYum-OSS/deploy/production
```

`setup.sh` clones the two other repositories it needs next to it: the website
([osu-web-tomyum](https://github.com/somtum-fun/osu-web-tomyum), into `~/osu-web`) and the spectator server
([tomyum-spectator](https://github.com/somtum-fun/tomyum-spectator), into `~/tomyum-spectator`).

## 2. Run the installer

With a tunnel token from Cloudflare's dashboard:

```bash
./setup.sh --domain example.com --tunnel-token <token>
```

Or with a Cloudflare API token, and `setup.sh` makes the tunnel and every DNS record for you:

```bash
./setup.sh --domain example.com --cloudflare-api-token <token> --cloudflare-account <account id>
```

Run without options, it asks for what it needs.

What it does, in order:

1. **Checks the machine**: Docker and Compose versions, git, openssl, memory and disk.
2. **Clones the website and the spectator server**, if they aren't there yet.
3. **Writes the settings**: copies `.env`, `tomyum.env` and `osu-web.env` from their examples, sets your domain,
   and fills the database passwords, the Redis password and the shared secret with random values. The three
   files are readable by you only.
4. **Sets up the way in**: saves the tunnel token, or makes the tunnel and its DNS records through the API.
5. **Builds the images**. The first time takes 10 to 20 minutes.
6. **Prepares the website**: makes its app key, runs its migrations, makes its login keys and runs
   `tomyum:setup` (user groups, countries, genres and the rest TomYum needs).
7. **Starts everything** and checks that each service answers.

`setup.sh` never overwrites a setting you've filled in, and it remembers the steps it finished (in
`.setup-done`). If something stops it, fix that and run it again: it picks up where it stopped.

::: details With a tunnel token, add the hostnames yourself
When you give a `--tunnel-token`, `setup.sh` prints the hostnames your tunnel must send to the stack. In
Cloudflare Zero Trust, open **Networks → Tunnels → your tunnel → Public hostnames** and add each of them with the
service `http://caddy:80`:

`osu`, `c`, `ce`, `c1` to `c6`, `cho`, `a`, `b`, `assets`, `s`, `spectator` and `api`, each followed by your domain
(`osu.example.com` and so on).

With `--cloudflare-api-token` you can skip this: `setup.sh` adds them.
:::

## 3. Check it

When `setup.sh` finishes, open `https://osu.example.com`. You should see the website. Then:

```bash
./setup.sh check
```

It lists services that aren't running, asks each hostname for an answer through Caddy, and checks that TomYum
said `Now listening on`.

## 4. Make yourself an administrator

Register on the website or from the game, then:

```bash
./setup.sh admin <your username>
```

Log in to the game again. `!help` to BanchoBot now lists the staff commands, and the website shows the staff
panels.

## 5. Connect a game client

- osu!stable: a shortcut to `osu!.exe` ending in `-devserver example.com` ([osu!stable](/clients/stable)).
- osu!lazer: an add-on ruleset pointed at `https://osu.example.com` ([osu!lazer](/clients/lazer)).

Play a ranked map to the end. The score should show on the map's leaderboard on the website, and your profile
should get pp and a rank.

## 6. Set up backups

Add `backup.sh` to cron. It dumps every database and saves the files and settings every night, keeping a week of
them:

```bash
crontab -e
```

```
30 4 * * * $HOME/TomYum-OSS/deploy/production/backup.sh
```

See [Backups](/operations/backups) for restoring and keeping copies off the machine.

## Your settings files

Everything lives in `deploy/production/`. Keep these files private: they hold your passwords.

| File | What's in it |
|---|---|
| `.env` | The stack: your domain, the tunnel token, database, Redis and shared secrets, the osu! API key, where the website's checkout is. |
| `tomyum.env` | TomYum's own settings (`TOMYUM_...`), on top of what the compose file sets from `.env`. See [Configuration](/reference/configuration). |
| `osu-web.env` | The website's settings: mail, sign-up rules, nomination rules. |
| `Caddyfile` | Which hostname goes where. You normally don't touch it. |

After you change a setting, restart what reads it:

```bash
docker compose up -d                 # applies changes to .env, tomyum.env and osu-web.env
docker compose restart server        # TomYum only
```

### Settings worth a look

- **Mail.** Without a mail server, the website writes mail to its log, so it can't send password resets. Set the
  `MAIL_*` lines in `osu-web.env`. Until you do, keep `USER_BYPASS_VERIFICATION=true` there, or nobody can sign in
  to the website from a new device.
- **The server's name.** `TOMYUM_SERVER__NAME` in `tomyum.env` names your server in BanchoBot's messages and
  `!version`. The website's name is `TOMYUM_SERVER_NAME` in `osu-web.env`.
- **osu! API.** `OSU_API_KEY`, `OSU_CLIENT_ID` and `OSU_CLIENT_SECRET` in `.env` (see
  [What you need](/guide/requirements#nice-to-have)).
- **The development banner.** `DEVELOPMENT_BANNER=true` in `.env` shows the website's red "development
  instance" banner, for a test server.

## Things the tunnel doesn't carry

Cloudflare's tunnel carries web traffic only. Two optional features use raw TCP and need a port on the machine:

- **IRC**, on port 6667. The compose file opens it on the machine (`IRC_PORT` in `.env` changes it). Players
  connect to the machine's address, not through Cloudflare. See [Chat, IRC and commands](/features/irc).
- **Bancho over TCP** for builds before late 2013 (ports 13380 to 13384). Off by default. See
  [Old clients](/clients/old-clients) and, to keep your machine's address private,
  [Gateway](/operations/gateway).

## Updating

```bash
./deploy.sh
```

pulls TomYum and the website, rebuilds, migrates and restarts what changed. See [Updating](/guide/updating).

## If something goes wrong

| What happens | What to do |
|---|---|
| `Docker Compose ... is too old` or `Docker Engine ... can't mount` | Install Docker's own packages, not your distribution's: [docs.docker.com/engine/install](https://docs.docker.com/engine/install/). |
| The website shows Cloudflare's error 1033 | The tunnel isn't connected. `docker compose logs cloudflared` shows why (often a wrong token). |
| The website loads but the game can't log in | A missing hostname. Check that every hostname in step 2 is in the tunnel, then `./setup.sh check`. |
| `server` keeps restarting | `docker compose logs --tail 100 server`. The first lines of the error say what's missing. |
| Leaderboards on the website say "no such index [scores]" | The search index wasn't ready the first time. Run `./setup.sh` again once one score is in. |
| The build runs out of memory | Give the machine more memory (or swap). The website's build needs most of it. |

More in [Troubleshooting](/operations/troubleshooting).
