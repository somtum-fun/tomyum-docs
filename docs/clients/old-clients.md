# Old clients (2008-2015)

osu!stable builds from 2008 to 2015 can play on a TomYum server: log in, chat, osu!direct, spectating, multiplayer
and scores, on the **same leaderboards** as today's clients. TomYum translates between each build's protocol and
today's, all the way back to b337.

Old builds have no `-devserver` option. Players connect them with [Titanic! Hook](https://github.com/osuTitanic/hook),
a loader from the osuTitanic project. It redirects the game's `ppy.sh` addresses to your server in memory,
without changing any game files.

## For players

1. Get a build from [Osekai Snapshots](https://osekai.net/snapshots/) (for example `b20140624`) and unpack it into
   its own folder. Your server doesn't host osu! files.
2. From the [Hook releases](https://github.com/osuTitanic/hook/releases), put **`Titanic.fallback.exe`** next to
   `osu!.exe`. Builds before late 2015 run on .NET 2.0 and need this loader. (With `Titanic.exe`, the game runs but
   every downloaded beatmap fails to import.)
3. Windows blocks downloaded files from loading. Unblock the folder once, in PowerShell:
   ```powershell
   Get-ChildItem -Recurse "C:\path\to\b20140624" | Unblock-File
   ```
4. Before the first start, create `Titanic!.cfg` in the same folder:
   ```
   Version=2
   ServerName=example.com
   HookTcpConnections=False
   ```
   Without it, the first start connects to Titanic's own server. `HookTcpConnections=False` stops Hook from
   looking up `server.example.com`, which only the oldest builds need (below).
5. Start the game with `Titanic.fallback.exe`, and log in with a normal account from your server.

For today's beatmaps on old builds (newer `.osu` features, osu!mania maps on builds before mania existed), players
can use [somtum-fun/hook](https://github.com/somtum-fun/hook) instead. It's a fork of Titanic! Hook that rewrites
only what the build can't read as each map loads. It's set up the same way.

## On your server

### Leave device verification off

Original old builds can't confirm a new device. If you turn on [device verification](/clients/stable#device-verification),
they either skip it or get refused, depending on `TOMYUM_CLIENTVERIFICATION__OLDCLIENTS`. For a server that wants
old clients, leave `TOMYUM_CLIENTVERIFICATION__ENABLED` unset (it's off by default).

### Plain HTTP and classic website links

Builds from before late 2015 talk plain HTTP and don't follow redirects. The stack's Caddy already answers the
game's hostnames on `http://`. Cloudflare must not redirect them either: leave **SSL/TLS → Edge Certificates →
Always Use HTTPS** off, or add a rule that exempts the game's hosts (and `old.`, `dl.`, and `assets.` if serving a
classic site to Windows XP browsers).

For legacy builds, TomYum automatically points score chart URLs, `/np` map links, and client download notices at the
plain-HTTP classic site (`http://old.<domain>/...`), and answers legacy updater/help probes (`/p/changelog?updater=...`,
`/web/osu-gethelp.php`). You can customize the verify and download URLs with `TOMYUM_CLIENTVERIFICATION__LEGACYVERIFYURL`
and `TOMYUM_CLIENTVERIFICATION__LEGACYDOWNLOADSURL`.

### The oldest builds: bancho over TCP

Builds up to **b20130802.1** (mid-2013) talk to bancho over raw TCP, on ports 13380 to 13384 at
`server.example.com`. Cloudflare's tunnel can't carry that. To support them:

1. In `deploy/production/.env`:
   ```ini
   TCP_BANCHO=true
   TCP_BANCHO_BIND=0.0.0.0     # open the ports to everyone (the default, 127.0.0.1, keeps them local)
   ```
2. Allow ports 13380 to 13384 in your machine's firewall.
3. Add a DNS record `server.example.com`, type `A`, your machine's public address, **DNS only** (grey cloud).
4. `docker compose up -d`.

This shows your machine's address to players. To keep it private, run the [Gateway](/operations/gateway) on a
small separate machine and point `server.example.com` there instead.

Titanic! Hook redirects only the TCP connection of these builds, not their web requests. Players of builds this
old need a client rebuilt with your domain, which isn't part of TomYum.

## Which builds work

| Builds | What to expect |
|---|---|
| Late 2013 to 2015 (`b20140624` and so on) | Everything: login, chat, osu!direct, leaderboards, scores with pp and medals, spectating, multiplayer. HTTP bancho, so the setup above is all they need. |
| `b20130823.3`, `b20130915.4` | The same, with 2013's packet layouts. |
| b337 to `b20130802.1` (2008 to mid-2013) | Login, chat, private messages, channels, friends, the online list, scores, spectating, multiplayer and song select's beatmap info. Needs bancho over TCP. |

Old builds' scores count on the shared leaderboards as they are: osu!'s score formula and mod multipliers haven't
changed since 2013. A few things are handled for fairness, such as Co-op plays (refused, as on osu! since 2015)
and taiko or catch plays an old build judged differently (kept, but left off the leaderboard).

## Patched builds of your own

If you distribute old builds patched for your server, you can make TomYum check that a client really is one of
yours: set a secret in `Anticheat:OldClients:Secret` (the same one your patcher uses), and
`Anticheat:OldClients:Require=true` to refuse builds that fail the check (off, they're only logged). Without a
secret, the check is off. TomYum doesn't include a patcher.

## More detail

The protocol differences between eras, and everything TomYum does for each build, are documented next to the
code: [docs/old-clients.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/docs/old-clients.md).
