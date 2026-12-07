# Try it on your computer

This gets TomYum running on your own computer in about ten minutes, so you can look around before you set up
a real server. It runs the game server on its own, without the website.

You need the **.NET 10 SDK**, **Docker** and **git** ([What you need](/guide/requirements)).

## 1. Get the code

```bash
git clone https://github.com/somtum-fun/TomYum-OSS.git
cd TomYum-OSS
```

## 2. Start MySQL and Redis

```bash
docker compose -f deploy/docker/docker-compose.yml up -d mysql redis
```

This starts MySQL 8.4 on port 3306 and Redis on port 6379, with the database `tomyum`, user `tomyum` and
password `tomyum`. Nothing else uses them.

::: tip Ports already in use?
If something on your computer already listens on 3306 or 6379, the containers won't start. Stop that, or edit
the `ports:` lines in `deploy/docker/docker-compose.yml` and tell TomYum the new ones in step 3, for example
`TOMYUM_DATABASE__PORT=13306` and `TOMYUM_REDIS__CONFIGURATION=127.0.0.1:16379`.
:::

## 3. Start TomYum

```bash
scripts/dev-server.sh
```

The first start builds the server, which takes a minute or two. It's ready when the log says:

```
Database schema up to date (127.0.0.1/tomyum); applied 20260927210432_InitialCreate, ...
Now listening on: http://127.0.0.1:5000
```

The script runs TomYum in the `Development` environment, which reads `config/appsettings.Development.json`
(database on `127.0.0.1:3306`, Redis on `localhost:6379`) and passes the database password `tomyum`. To use
another port: `PORT=5100 scripts/dev-server.sh`.

::: tip Just looking? Skip the database
`DB=off scripts/dev-server.sh` runs TomYum with everything in memory, without MySQL or Redis. Nothing is
saved, and some features (the website's accounts, for one) need the database, but it's enough to see it start.
:::

## 4. Check it answers

```bash
curl http://127.0.0.1:5000/health
```

```json
{"status":"ok","service":"TomYum.Server","version":"1.5.0"}
```

TomYum picks what to answer by hostname, like osu!'s servers do. Ask for the bancho host and you get its
status page:

```bash
curl -H "Host: c.localhost" http://127.0.0.1:5000/
```

In `Development`, TomYum also makes a test account: **`TomYum`** with the password **`faker123`**. Never run a
public server in `Development`.

## 5. Connect osu!stable (optional)

osu!stable only talks HTTPS to its servers, on subdomains (`c.`, `osu.`, `a.` and so on). The repository has
a Caddy config for that on `localtest.me`, a domain whose every subdomain points at `127.0.0.1`, so you don't
need to edit your hosts file.

1. Start TomYum on port 8080 with that domain:
   ```bash
   PORT=8080 TOMYUM_SERVER__DOMAIN=localtest.me scripts/dev-server.sh
   ```
2. Install [Caddy](https://caddyserver.com/download), trust its local certificates once, and run it with the
   local config:
   ```bash
   caddy trust
   caddy run --config deploy/caddy/Caddyfile.local
   ```
3. Start osu!stable with a shortcut whose target ends in `-devserver localtest.me`:
   ```
   "C:\...\osu!\osu!.exe" -devserver localtest.me
   ```
4. Log in as `TomYum` / `faker123`.

The Caddy config also sends the website's addresses to `localhost:8180`, which isn't running in this setup, so
avatars and the website won't load. The game itself works.

::: warning Sign out of your real account first
A client started with `-devserver` sends its saved login to your server. Sign out of your osu.ppy.sh account in
that client before you try.
:::

## The whole stack on one machine

To see the website, lazer support and everything else, run the production installer in local mode on a Linux
machine (or WSL) with Docker and at least 6 GB of memory:

```bash
cd deploy/production
./setup.sh --local
```

It builds and starts every service like a real server, without a Cloudflare Tunnel, and puts the stack's Caddy
on `http://127.0.0.1:8880`. See [Production setup](/guide/production) for what each step does.

For working on TomYum and the website together (your own osu-web checkout, HTTPS on `localtest.me`, a game
client connected), the repository has a longer guide:
[docs/local-testing.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/docs/local-testing.md).

## Stopping

Press <kbd>Ctrl</kbd>+<kbd>C</kbd> to stop TomYum, then:

```bash
docker compose -f deploy/docker/docker-compose.yml down       # keeps the data
docker compose -f deploy/docker/docker-compose.yml down -v    # deletes it too
```

## If it doesn't start

| You see | What to do |
|---|---|
| `Permission denied` running `scripts/dev-server.sh` | An older checkout: `git pull`, or run it as `bash scripts/dev-server.sh`. |
| `Unable to connect to any of the specified MySQL hosts` | MySQL isn't up yet, or isn't on 3306. `docker compose -f deploy/docker/docker-compose.yml ps`, then wait a few seconds and try again. |
| `It was not possible to connect to the redis server` | Redis isn't on `localhost:6379`. Start it, or set `TOMYUM_REDIS__CONFIGURATION`. |
| `Address already in use` | Another program has port 5000 (or 6667, the IRC port). Use `PORT=5100`, or `TOMYUM_IRC__PORT=16667`. |
| `The current .NET SDK does not support targeting .NET 10.0` | Install the .NET 10 SDK. `dotnet --list-sdks` shows what you have. |
| `"An unknown error occurred"` creating an account in osu! | Open `https://osu.localtest.me/web/osu-getseasonal.php`: it should return `[]`. A `404` means `TOMYUM_SERVER__DOMAIN=localtest.me` isn't set (recreate `server` with `up -d --force-recreate server`), or `Caddyfile.local` isn't routing `c.`/`@stable_register` to `localhost:8080`. On Windows, run `caddy.exe trust` in an Admin PowerShell. |
| `"Registration is unavailable right now"` in osu! | `TOMYUM_OSUWEB__INTEROPSECRET` in TomYum's `config/.env` doesn't match `SHARED_INTEROP_SECRET` in `osu-web/.env` (`403` on `/_lio/tomyum/*`). Set both to the same string and recreate `php` and `server`. |
| Caddy fails to bind port 80 on Windows | If you only need HTTPS (modern osu!stable/lazer, not pre-2015 builds), remove the `http://` entries and `http://osu.localtest.me` block from `Caddyfile.local`, keeping `c.`/`ce.`/`b.`/`assets.`/`s.` on `localhost:8080`. |

More in [Troubleshooting](/operations/troubleshooting).
