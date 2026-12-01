# Updating

One command updates a running server:

```bash
~/TomYum-OSS/deploy/production/deploy.sh
```

It's safe to run any time. Players on the server see a short disconnect while TomYum restarts.

## Hearing about new versions

Once a day, TomYum asks GitHub for the latest TomYum-OSS release. When a newer one is out:

- the log gets one warning: `TomYum 1.1.0 is out (this server runs 1.0.2): <link>`;
- administrators see a banner on the website's staff panels, with a link to what's new;
- plugins get an `UpdateAvailableEvent`, so a Discord bot can tell you ([plugin reference](/develop/plugin-reference)).

Each release is announced once. A **security release** (`[security]` in its title, or a Security section in its notes)
says so more loudly: update soon. The banner goes away once the server runs the new version.

Only GitHub's API is contacted. Nothing about your server is sent: the request only names TomYum and its version, as
GitHub requires. If GitHub can't be reached, nothing happens (it's logged at debug level), and the first check waits
a minute after startup, so it never slows anything down.

To turn it off, in `tomyum.env`:

```ini
TOMYUM_UPDATES__CHECK=false
```

`TOMYUM_UPDATES__INTERVALHOURS` (24) changes how often it asks, and `TOMYUM_UPDATES__REPOSITORY`
(`somtum-fun/TomYum-OSS`) which repository's releases it follows, for a fork of your own.

## What deploy.sh does

1. Pulls TomYum (`git pull`), then runs the new copy of itself, so new update steps always run.
2. Pauses the [watchdog](/operations/monitoring)'s alerts for up to 10 minutes.
3. Pulls the website (the checkout in `OSU_WEB_PATH`, `~/osu-web` by default).
4. Builds the images. Parts that didn't change come from Docker's cache, so it's quick after the first time.
5. Runs the website's migrations before anything restarts (TomYum reads some of the website's tables).
6. Restarts what changed (`docker compose up -d`).
7. Creates any missing search index (`artisan tomyum:es-ensure`).
8. Trims Docker's build cache to the 20 GB used most recently.
9. Adds the new commits to the website's changelog (`changelog.sh`).
10. Turns the alerts back on after a minute's grace.

TomYum's own database changes run by themselves when it starts. The log says
`Database schema up to date (...); applied <names>` when there were some.

::: warning changelog.sh is set up for somtum.fun
`changelog.sh` imports commits into the website's changelog with somtum.fun's repository names and start date.
Edit those lines for your server, or take the `./changelog.sh` line out of your copy of `deploy.sh` if you don't
want a changelog.
:::

## The spectator server

`deploy.sh` doesn't pull the spectator server. To update it:

```bash
git -C ~/tomyum-spectator pull
cd ~/TomYum-OSS/deploy/production
docker compose build spectator && docker compose up -d spectator
```

## One part at a time

From `deploy/production`:

```bash
# TomYum only
git -C ../.. pull
docker compose build server && docker compose up -d server

# The website only
git -C ~/osu-web pull
docker compose --profile build build osu-web-build
docker compose run --rm artisan migrate --force
docker compose up -d
```

## Versions

TomYum follows [Semantic Versioning](https://semver.org) from 1.0.0:

| Update | Example | What to expect |
|---|---|---|
| **Patch** | 1.0.0 → 1.0.1 | Fixes. Just run `deploy.sh`. |
| **Minor** | 1.0 → 1.1 | New features, off or harmless by default. Your settings keep working. |
| **Major** | 1.x → 2.0 | Something changed that may need you: a setting renamed, a behaviour changed. The [changelog](https://github.com/somtum-fun/TomYum-OSS/blob/main/CHANGELOG.md) says what to do. |

To see which version is running, send `!version` to BanchoBot, or:

```bash
curl https://c.example.com/health
```

```json
{"status":"ok","service":"TomYum.Server","version":"1.4.0"}
```

## Before a big update

- Take a backup: `./backup.sh` ([Backups](/operations/backups)).
- Read the [changelog](https://github.com/somtum-fun/TomYum-OSS/blob/main/CHANGELOG.md) from your version on.

## Going back

If an update breaks something, go back to the previous version of TomYum and rebuild:

```bash
cd ~/TomYum-OSS
git log --oneline -5          # find the commit you were on
git checkout <commit>
cd deploy/production
docker compose build server && docker compose up -d server
```

Usually the older TomYum runs fine on the newer database. If it doesn't, or the changelog says the update changed
the database in a way that can't go back, restore the backup you took before updating. Run `git checkout main`
before your next `deploy.sh`: it pulls, and that needs a branch.
