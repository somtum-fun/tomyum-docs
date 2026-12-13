# Hostnames and Caddy

osu!'s clients spread their traffic over many subdomains, and TomYum follows the same layout. With the domain
`example.com`, players start osu!stable with `-devserver example.com`, and the website is `osu.example.com`.

The stack's Caddy ([`deploy/production/Caddyfile`](https://github.com/somtum-fun/TomYum-OSS/blob/main/deploy/production/Caddyfile))
decides where each request goes. You don't need to edit it: it builds every hostname from `DOMAIN` in `.env`.

## The hostnames

Each of these needs a DNS record and, with the Cloudflare Tunnel, a public hostname pointing at `http://caddy:80`.
`setup.sh` makes them for you when you give it an API token.

| Hostname | Goes to | Used for |
|---|---|---|
| `osu.` | the website, and TomYum for the game's paths | The website and `/api/v2` (osu!lazer logs in here); osu!stable's `/web/*`, downloads, sign-up, screenshots and beatmap submission |
| `c.`, `ce.`, `c4.`, `cho.` | TomYum | Bancho: osu!stable logging in and staying online |
| `c1.` to `c6.` | TomYum | osu!'s other bancho hosts, which some builds use |
| `a.` | the website's uploads | Avatars (`a.example.com/<user id>`) |
| `b.` | TomYum | Beatmap thumbnails and audio previews |
| `assets.` | TomYum | Medal icons, profile badges, menu banners |
| `s.` | TomYum | Old builds' static files (medal images, thumbnails, avatars) |
| `spectator.` | the spectator server | osu!lazer's multiplayer, spectating and online list |
| `api.` | TomYum | [bancho.py's v1 & read-only v2 API](/reference/bpy-api), when `tomyum-bpy-api` serves it |

These two are optional and can't go through the tunnel, because they're raw TCP. Give them a **DNS only** record
(grey cloud) pointing at a machine with the port open:

| Hostname | Port | Used for |
|---|---|---|
| `irc.` | 6667 | [IRC](/features/irc) |
| `server.` | 13380 to 13384 | Bancho over TCP for builds up to mid-2013 ([old clients](/clients/old-clients), [gateway](/operations/gateway)) |

## How `osu.` is shared

The website and TomYum both answer on `osu.`. Caddy sends the game's paths to TomYum and everything else to the
website:

| Request | Goes to |
|---|---|
| `/web/*`, `/d/*`, `/beatmap-submission/*`, `/ss/*`, `/difficulty-rating`, `/release/*`, `/rating/*` | TomYum |
| `POST /users` from the game | TomYum (in-game sign-up, any client). TomYum handles osu!stable's itself and passes osu!lazer's on to the website. |
| `/signalr/*` | the spectator server |
| `/uploads/default/beatmaps/<id>/...` for [custom sets](/features/custom-beatmaps) (ids from 10,000,000) | TomYum |
| `/bpy-api/*` | TomYum ([bancho.py v1 & v2 API](/reference/bpy-api), when installed) |
| `/_lio/*` | refused. That's the website's internal API, for the services inside Docker only. |
| everything else | the website |

Uploads on `osu.` may be up to 110 MB (Cloudflare's own limit is 100 MB). The game hosts take up to 20 MB.

## Players' real addresses

Caddy trusts only private network addresses (the tunnel and the other containers), and takes the player's
address from `Cf-Connecting-Ip`. TomYum, in turn, only believes `X-Real-IP` and `CF-IPCountry` when they come from
a loopback or private address. So a player can't fake their address or country by sending those headers
themselves, as long as nothing outside Cloudflare can reach the stack.

## Plain HTTP for old clients

Builds from before late 2015 talk plain HTTP and don't follow redirects. The Caddyfile answers the game's hosts on
`http://` too, and only sends browsers on `osu.` to HTTPS. Cloudflare must not redirect them either: leave
**Always Use HTTPS** off, or add a rule that exempts the game's hosts. See [old clients](/clients/old-clients).

## Hostnames of your own

Anything else you run (a status page, your own tools) gets its own hostname: a public hostname on the tunnel and a
site block in a Caddyfile of your own. The stack's Caddyfile only answers the hostnames above.

## On your computer

[`deploy/caddy/Caddyfile.local`](https://github.com/somtum-fun/TomYum-OSS/blob/main/deploy/caddy/Caddyfile.local)
serves the same hostnames on `localtest.me` with Caddy's own local certificates. See
[Try it on your computer](/guide/local-testing).
