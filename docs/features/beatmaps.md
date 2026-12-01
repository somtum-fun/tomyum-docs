# Beatmaps and mirrors

TomYum doesn't keep a copy of every osu! beatmap. It looks maps up when they're needed (a score, a leaderboard,
osu!lazer asking about a map) and sends players' downloads to a **mirror**. This page explains where those
answers come from, and how to keep them working when osu! or a mirror is slow.

## Where a map's details come from

When TomYum needs a map, it tries, in order:

1. **Memory**: maps seen in the last day.
2. **Redis**: ranked, approved and loved maps looked up before, kept for a day across restarts.
3. **Its own database**: maps it has stored whole, with their status and details.
4. **Online**: the lookup mirrors (below), then osu!'s own API. A ranked or loved map found there is stored whole.

If nothing answers (a timeout, every mirror refusing), a map TomYum has stored is used as stored, so a score on it
isn't refused as one on an unknown map.

Pending and graveyard maps are always asked online, because they can be ranked at any time. Your server's own
[custom beatmaps](/features/custom-beatmaps) always come from the database.

## Keeping up with newly ranked maps

Every 6 hours, TomYum imports the sets osu! ranked or loved since the last time, through osu!'s API. Change the
interval with `Beatmaps:SyncHours` (`TOMYUM_BEATMAPS__SYNCHOURS`; `0` turns it off).

To fill the database with every ranked map once, use the bulk import by ranked date in the **BN panel**. It's
paced by osu!'s API limit, so it takes hours: start it when the server is quiet.

## Mirrors

Staff manage mirrors in **Admin panel → Beatmap mirrors**. Each mirror has:

- an address (https; never this machine or a private network),
- what it's for: **lookups**, **downloads**, or both,
- a download path (`/d/{id}` by default),
- how many requests a minute TomYum may send it,
- a priority (lower goes first), and an on/off switch.

TomYum reads the list every minute.

- **Lookups** go to the enabled lookup mirrors by priority. A mirror that refuses, says "too many requests" or
  fails is skipped for a while and the next one is asked. A lookup mirror must answer like osu!'s API v2 at
  `api/v2/md5/...`, `api/v2/b/...` and `api/v2/s/...`, as catboy.best does.
- **Downloads** (osu!direct and the website's download button) go to the first enabled download mirror.
- The page shows each mirror's health: whether it's paused, and its last problem.

Until staff add any, TomYum uses its settings: `Mirror:Url` for lookups (catboy.best, 120 requests a minute) and
`Direct:MirrorBaseUrl` for downloads (osu.direct). If staff remove every mirror from the list, lookups ask osu!
only.

::: warning Be nice to mirrors
Mirrors are run by volunteers. catboy.best bans servers that crawl it or keep its files, and so may others. Bulk
jobs in TomYum (imports, backfills) go to osu!'s API, never the mirror, for that reason. Only keep copies of a
mirror's files if its operators allow it.
:::

## osu!'s API

Everything that asks osu!'s API shares one budget: **50 requests a minute** by default (`Osu:RequestsPerMinute`).
osu! allows up to 60. Without an API key (`OSU_API_KEY` in `.env`), lookups use mirrors only.

## Keeping players' downloads

To keep the sets your players download on your own machine, run a download cache (a service that fetches a set
from an upstream the first time and keeps it), put it behind Caddy on a hostname of its own, and add it on the
Beatmap mirrors page with **Downloads** on and **Lookups** off. Only use upstreams whose operators allow keeping
their files.

## Settings

| Setting | Default | What it's for |
|---|---|---|
| `Mirror:Url` | `https://catboy.best/` | The lookup mirror, until staff add mirrors in the panel |
| `Mirror:RequestsPerMinute` | `120` | Its pace |
| `Mirror:Enabled` | `true` | `false`: lookups skip the mirror |
| `Direct:MirrorBaseUrl` | `https://osu.direct` | Downloads and osu!direct search, until staff add mirrors |
| `Osu:RequestsPerMinute` | `50` | osu!'s API budget, shared by everything |
| `Beatmaps:SyncHours` | `6` | How often newly ranked maps are imported (`0`: never) |

Every setting is on [Configuration](/reference/configuration).
