# Configuration

Every TomYum setting has a name like `Section:Key`, and you can set it in four places. Later ones win:

1. `config/appsettings.json`
2. `config/appsettings.<environment>.json` (`appsettings.Development.json` on your computer)
3. `config/tomyum.yaml` (copy it from `config/tomyum.yaml.example`)
4. **environment variables**, which is what the production setup uses: `tomyum.env`, plus what `docker-compose.yml`
   sets from `.env`.

TomYum also reads `config/.env` when it exists, for running outside Docker.

## Writing a setting as an environment variable

Add `TOMYUM_`, then the name with each `:` replaced by **two** underscores. Case doesn't matter.

| Setting | Environment variable |
|---|---|
| `Irc:Port` | `TOMYUM_IRC__PORT` |
| `Bancho:Tcp:Enabled` | `TOMYUM_BANCHO__TCP__ENABLED` |
| `Plugins:Trusted` (a list) | `TOMYUM_PLUGINS__TRUSTED__0`, `TOMYUM_PLUGINS__TRUSTED__1`, ... |

The same in `config/tomyum.yaml`:

```yaml
irc:
  port: 6667
bancho:
  tcp:
    enabled: true
plugins:
  trusted:
    - tomyum.metrics
```

After changing `tomyum.env` on a production server, `docker compose up -d` applies it. Settings in the compose file
(`TOMYUM_DATABASE__*`, `TOMYUM_REDIS__CONFIGURATION`, `TOMYUM_SERVER__DOMAIN` and others) come from `.env`: change
them there, not in `tomyum.env`.

## The server

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Server:Domain` | `TOMYUM_SERVER__DOMAIN` | `localhost` | Your domain. TomYum answers `c.<domain>`, `osu.<domain>` and the other [hostnames](/guide/domains) from it. Set from `DOMAIN` in `.env`. |
| `Server:Name` | `TOMYUM_SERVER__NAME` | `TomYum` | Your server's name in BanchoBot's messages and the in-game restart notice. |
| `Bancho:BotUserId` | `TOMYUM_BANCHO__BOTUSERID` | `3` | BanchoBot's user id. Set it before the first start, and the same as the website's `BANCHO_BOT_USER_ID`. |
| `Bancho:BotName` | `TOMYUM_BANCHO__BOTNAME` | `BanchoBot` | BanchoBot's name. |
| `Ranking:InactiveDays` | `TOMYUM_RANKING__INACTIVEDAYS` | `0` | Players with no score in a mode for this many days leave its rankings until their next score. `0` turns it off. Use the same number as the website's `TOMYUM_RANKING_INACTIVE_DAYS`. |
| `Ranking:ClearScoresOnRank` | `TOMYUM_RANKING__CLEARSCORESONRANK` | `true` | When a difficulty becomes ranked or approved, its leaderboard starts empty (its earlier scores are deleted, in every mode). `false` keeps them, and they get pp. |
| `Beatmaps:SyncHours` | `TOMYUM_BEATMAPS__SYNCHOURS` | `6` | How often newly ranked and loved maps are imported from osu!. `0` turns it off. |
| `Osu:RequestsPerMinute` | `TOMYUM_OSU__REQUESTSPERMINUTE` | `50` | The budget for osu!'s API, shared by everything that asks it. |
| `GeoIp:Download` | `TOMYUM_GEOIP__DOWNLOAD` | `true` | Download DB-IP's free country database monthly, for players Cloudflare can't place. |
| `Bancho:MaxQueuedMegabytesTotal` | `TOMYUM_BANCHO__MAXQUEUEDMEGABYTESTOTAL` | none | A memory budget for all sessions' outgoing queues together. Past it, the sessions furthest behind are ended. |
| `Bancho:PacketBudget:Enforce` | `TOMYUM_BANCHO__PACKETBUDGET__ENFORCE` | `true` | Drops packets that make work for other players (presence, room changes) when one session sends far more than any game does. `false` only logs them. |
| `Admin:Hosts` | `TOMYUM_ADMIN__HOSTS__0`, ... | `server`, `localhost`, `127.0.0.1` | The host names the website's staff panels may reach TomYum's admin API on. Never a public one. |

## Where files go

All of these are inside `/app/data`, the `server-data` volume, in production. With [object storage](/operations/object-storage),
replays, screenshots and custom beatmaps are copied there too.

| Setting | Environment variable | Default | What's there |
|---|---|---|---|
| `Replays:Path` | `TOMYUM_REPLAYS__PATH` | `data/replays` | osu!stable replays |
| `Replays:LazerPath` | `TOMYUM_REPLAYS__LAZERPATH` | none | osu!lazer replays, written by the spectator server (the compose file sets it) |
| `Screenshots:Path` | `TOMYUM_SCREENSHOTS__PATH` | `data/screenshots` | Screenshots players upload from the game |
| `Beatmaps:Path` | `TOMYUM_BEATMAPS__PATH` | `data/beatmaps` | [Custom beatmap](/features/custom-beatmaps) sets |
| `Assets:CachePath` | `TOMYUM_ASSETS__CACHEPATH` | `data/assets` | Medal icons and badges fetched from ppy's servers, and your own |
| `GeoIp:Path` | `TOMYUM_GEOIP__PATH` | `data/geoip` | The country database |
| `Previews:MaxCached` | `TOMYUM_PREVIEWS__MAXCACHED` | `20000` | Audio previews kept on disk; the oldest go first |
| `Previews:Ffmpeg` | `TOMYUM_PREVIEWS__FFMPEG` | `ffmpeg` | The ffmpeg used to cut custom sets' audio previews |
| `OsuWeb:OAuthPublicKeyPath` | `TOMYUM_OSUWEB__OAUTHPUBLICKEYPATH` | `oauth-public.key` | The website's login key, to check osu!lazer's logins for beatmap submission (the compose file mounts it) |
| `OsuWeb:LazerClientId` | `TOMYUM_OSUWEB__LAZERCLIENTID` | `5` | osu!lazer's login client on the website |

## Database

MySQL. The production compose file sets all of these; on your computer, `config/appsettings.Development.json` does.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Database:Enabled` | `TOMYUM_DATABASE__ENABLED` | `false` | Whether MySQL persistence is active. When `false` the server falls back to the in-memory repository (tests and quick local runs without a database). Turn on in `config`/env once a database is reachable. |
| `Database:Host` | `TOMYUM_DATABASE__HOST` | `localhost` | Database host. Defaults to `localhost` for local development. |
| `Database:Port` | `TOMYUM_DATABASE__PORT` | `3306` | Database port. |
| `Database:Name` | `TOMYUM_DATABASE__NAME` | `tomyum` | Schema/database name. |
| `Database:User` | `TOMYUM_DATABASE__USER` | `tomyum` | Database user. |
| `Database:Password` | `TOMYUM_DATABASE__PASSWORD` | none | Database password (injected from the environment, never committed). |
| `Database:ConnectionString` | `TOMYUM_DATABASE__CONNECTIONSTRING` | none | Optional full connection string. When set (non-empty), it is used verbatim and the discrete fields are ignored; useful for environments that supply a single connection URI. |
| `Database:OsuWebName` | `TOMYUM_DATABASE__OSUWEBNAME` | none | Name of osu-web's database on the same MySQL server (typically `osu`). When set, player accounts live in osu-web's `phpbb_users` instead of TomYum's own `users` table, so one account works on the website and in-game. Empty keeps TomYum's own table. See `docs/osu-web.md`. |
| `Database:OsuWebIndexPrefix` | `TOMYUM_DATABASE__OSUWEBINDEXPREFIX` | none | osu-web's Elasticsearch index prefix (its `ES_INDEX_PREFIX`, empty by default). New scores are queued for osu-web's score indexer under this prefix. |
| `Database:OsuWebChatName` | `TOMYUM_DATABASE__OSUWEBCHATNAME` | `osu_chat` | osu-web's chat database (its `DB_DATABASE_CHAT`), where private messages are. |
| `Database:OsuWebMpName` | `TOMYUM_DATABASE__OSUWEBMPNAME` | `osu_mp` | osu-web's multiplayer database (its `DB_DATABASE_MP`), where match history is. |
| `Database:OsuWebImportPacks` | `TOMYUM_DATABASE__OSUWEBIMPORTPACKS` | `false` | Whether the osu! API's beatmap pack tags create packs on the website (`osu_beatmappacks`) and set each imported set's pack membership. Off by default: staff make this server's packs on the website (Staff panel › Beatmap packs). `TOMYUM_DATABASE__OSUWEBIMPORTPACKS=true` brings back osu!'s packs. |
| `Database:MaxPoolSize` | `TOMYUM_DATABASE__MAXPOOLSIZE` | `48` | Most connections TomYum keeps to each database (its own, the website's, multiplayer's: one pool each). MySQL refuses connections past its `max_connections` (151 by default) for everyone, the website included, so a burst (everyone logging in again after a restart) waits briefly for a pooled connection instead. Three pools of 48 stay under MySQL's default limit. MySqlConnector's own default is 100 per database. Ignored when ConnectionString sets it. |
| `Database:PoolIdleSeconds` | `TOMYUM_DATABASE__POOLIDLESECONDS` | `60` | Seconds an unused pooled connection is kept open (MySqlConnector's default is 180). |

## Redis

Redis, for shared state and caches. Required when accounts are the website's.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Redis:Configuration` | `TOMYUM_REDIS__CONFIGURATION` | none | A StackExchange.Redis configuration (e.g. `redis:6379`); empty or `none`: no Redis, state in memory. |

## The website (OsuWeb)

How TomYum reaches the website's internal API. Both values are needed: without them medals are written straight to the website's tables, without activity entries.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `OsuWeb:InteropUrl` | `TOMYUM_OSUWEB__INTEROPURL` | none | Where TomYum reaches osu-web, e.g. `http://nginx` inside osu-web's compose network. osu-web verifies the signature against the URL it sees, so use a URL whose host it receives unchanged (no port rewriting proxy in between). |
| `OsuWeb:InteropSecret` | `TOMYUM_OSUWEB__INTEROPSECRET` | none | osu-web's `SHARED_INTEROP_SECRET` (a secret: set via `TOMYUM_OSUWEB__INTEROPSECRET`). |

## osu!'s API (Osu)

osu!'s API, for beatmap details. Without a key, lookups use mirrors only. `Osu:RequestsPerMinute` (default 50) is the budget shared by everything that asks it.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Osu:ApiKey` | `TOMYUM_OSU__APIKEY` | none | osu! v1 API key. When empty, the keyless mirror is used. |
| `Osu:ClientId` | `TOMYUM_OSU__CLIENTID` | none | osu! API v2 OAuth application id (descriptions, nominators); optional. |
| `Osu:ClientSecret` | `TOMYUM_OSU__CLIENTSECRET` | none | osu! API v2 OAuth application secret; optional. |

## Lookup mirror (Mirror)

The beatmap mirror asked before osu!'s API, until staff set mirrors in the admin panel ([Beatmaps and mirrors](/features/beatmaps)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Mirror:Enabled` | `TOMYUM_MIRROR__ENABLED` | `true` | Whether map lookups ask the mirror first (default yes). |
| `Mirror:Url` | `TOMYUM_MIRROR__URL` | `https://catboy.best/` | A mirror with osu!'s v2 answers at `api/v2/b\|s\|md5/…` (catboy.best's API). |
| `Mirror:RequestsPerMinute` | `TOMYUM_MIRROR__REQUESTSPERMINUTE` | `120` | How many requests a minute this server makes to it. |
| `Mirror:UserAgent` | `TOMYUM_MIRROR__USERAGENT` | none | How the server introduces itself; defaults to naming its website (catboy.best refuses anonymous clients, and ones whose link doesn't lead anywhere public). |

## osu!direct and downloads (Direct)

osu!direct search and the download mirror, until staff set mirrors in the admin panel.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Direct:MirrorBaseUrl` | `TOMYUM_DIRECT__MIRRORBASEURL` | `https://osu.direct` | Base URL of the beatmap mirror (no trailing slash). Default: `https://osu.direct`. |
| `Direct:SearchPath` | `TOMYUM_DIRECT__SEARCHPATH` | `/api/search` | Path appended to MirrorBaseUrl for search requests. Default: `/api/search`. |
| `Direct:SetPath` | `TOMYUM_DIRECT__SETPATH` | `/api/s/{0}` | Path template for a single beatmap set lookup by set id. `{0}` is replaced with the set id. Default: `/api/s/{0}`. |
| `Direct:BeatmapPath` | `TOMYUM_DIRECT__BEATMAPPATH` | `/api/b/{0}` | Path template for one difficulty by its id (its `ParentSetID` gives the set). Default: `/api/b/{0}`. |
| `Direct:ChecksumPath` | `TOMYUM_DIRECT__CHECKSUMPATH` | `/api/md5/{0}` | Path template for one difficulty by its checksum (its `ParentSetID` gives the set). Default: `/api/md5/{0}`. |
| `Direct:DownloadPath` | `TOMYUM_DIRECT__DOWNLOADPATH` | `/api/d/{0}` | Path template for .osz downloads redirected to the mirror. `{0}` is replaced with the set id. Default: `/api/d/{0}`. |
| `Direct:ThumbnailBaseUrl` | `TOMYUM_DIRECT__THUMBNAILBASEURL` | `https://b.ppy.sh` | Base URL for beatmap assets (thumbnails, audio previews, etc.) served from ppy's CDN. Every request to the `b.` subdomain is redirected to this base with the path forwarded verbatim; the same strategy as bancho.py's `map.py` domain. Default: `https://b.ppy.sh`. |

## Beatmap pack downloads (Packs)

Zips of a beatmap pack's sets, built on demand and kept on disk.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Packs:Path` | `TOMYUM_PACKS__PATH` | `data/packs` | Folder of the built zips (default `data/packs`, inside the server's data volume). |
| `Packs:MaxBytes` | `TOMYUM_PACKS__MAXBYTES` | 4 GiB | The most one pack's zip may weigh; a bigger pack fails to build (default 4 GiB). |
| `Packs:DelayBetweenSets` | `TOMYUM_PACKS__DELAYBETWEENSETS` | 1 s | Pause between two sets' downloads, to go easy on the mirror. |

## pp (Performance)

Which calculator works out each mode's pp. Routes and backends are described on [pp and pp reworks](/features/pp-reworks#akatsuki-s-pp-for-relax-and-autopilot).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Performance:Default` | `TOMYUM_PERFORMANCE__DEFAULT` | `official` | Backend used when no route matches. Must be a key in Backends. |
| `Performance:Routes` | `TOMYUM_PERFORMANCE__ROUTES` | none | See [pp and pp reworks](/features/pp-reworks). |
| `Performance:Backends` | `TOMYUM_PERFORMANCE__BACKENDS` | none | See [pp and pp reworks](/features/pp-reworks). |
| `Performance:OsuCacheDirectory` | `TOMYUM_PERFORMANCE__OSUCACHEDIRECTORY` | none | Directory for the on-disk raw `.osu` cache (see OsuFileCache). When null or empty, defaults to `data/osu-cache` under the app base directory. Point this at a shared volume to dedupe downloads across replicas, or at the same path the sidecar uses. |
| `Performance:OsuCacheMaxMegabytes` | `TOMYUM_PERFORMANCE__OSUCACHEMAXMEGABYTES` | `5120` | Size cap of the `.osu` cache in megabytes (default 5120 = 5 GB): past it, the least recently used downloaded files are removed (they're downloaded again when needed). Custom maps are never removed. 0 = no cap. |
| `Performance:VanillaPp` | `TOMYUM_PERFORMANCE__VANILLAPP` | none | The variants whose scores are worth what the same score without Relax/Autopilot is worth ("relax", "autopilot", both separated by commas or spaces, or none; none by default): a 727pp play is 727pp on the relax and autopilot boards too, instead of ppy's or a sidecar's relax formula. The variant still picks the route (backend). A string, not a list: the config binder adds to a list's defaults. |

## osu!lazer's daily challenge (DailyChallenge)

TomYum keeps the website's daily challenge queue filled ([osu!lazer](/clients/lazer#daily-challenge)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `DailyChallenge:Enabled` | `TOMYUM_DAILYCHALLENGE__ENABLED` | `true` | Keep the queue filled (false: staff fill `daily_challenge_queue` themselves). |
| `DailyChallenge:DaysAhead` | `TOMYUM_DAILYCHALLENGE__DAYSAHEAD` | `7` | How many days are kept queued. |
| `DailyChallenge:Weekly` | `TOMYUM_DAILYCHALLENGE__WEEKLY` | `true` | Star ratings by weekday, as osu! does it (WeeklyStars): Thursday 3–3.5★ up to Wednesday 6–6.5★. False: every day between MinStars and MaxStars. |
| `DailyChallenge:MinStars` | `TOMYUM_DAILYCHALLENGE__MINSTARS` | `4.0` |  |
| `DailyChallenge:MaxStars` | `TOMYUM_DAILYCHALLENGE__MAXSTARS` | `6.5` |  |
| `DailyChallenge:Rulesets` | `TOMYUM_DAILYCHALLENGE__RULESETS` | `osu` | The rulesets, one per day in turn (e.g. `osu`, or `osu,osu,taiko,osu,osu,catch,mania`). |

## IRC (Irc)

The IRC server ([Chat, IRC and commands](/features/irc)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Irc:Enabled` | `TOMYUM_IRC__ENABLED` | `true` | Whether it runs (default yes). |
| `Irc:Port` | `TOMYUM_IRC__PORT` | `6667` | The TCP port (osu!'s is 6667). |
| `Irc:ServerName` | `TOMYUM_IRC__SERVERNAME` | none | The server's name in replies, e.g. `irc.sundei.eu`; defaults to `irc.<Server:Domain>`. |
| `Irc:KeyPageUrl` | `TOMYUM_IRC__KEYPAGEURL` | none | With website accounts: the account settings page where players make their IRC key. |
| `Irc:MaxConnectionsPerAddress` | `TOMYUM_IRC__MAXCONNECTIONSPERADDRESS` | `16` | How many connections one address may have open at once (a player needs one; a few bots more, and several players can share one address behind carrier-grade NAT). Loopback and private addresses aren't limited. |

## Bancho over TCP (Bancho:Tcp)

For osu! builds up to mid-2013 ([old clients](/clients/old-clients)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Bancho:Tcp:Enabled` | `TOMYUM_BANCHO__TCP__ENABLED` | `false` | Off by default: TCP needs a public address for the ports. |
| `Bancho:Tcp:Ports` | `TOMYUM_BANCHO__TCP__PORTS` | `[13380, 13381, 13382, 13383, 13384]` | The ports old clients connect to (osu!'s were 13380 to 13384). |
| `Bancho:Tcp:ProxyProtocol` | `TOMYUM_BANCHO__TCP__PROXYPROTOCOL` | `false` | Connections start with a PROXY protocol header (a relay such as frp): the player's real address. |
| `Bancho:Tcp:MaxConnectionsPerAddress` | `TOMYUM_BANCHO__TCP__MAXCONNECTIONSPERADDRESS` | `64` | Connections one public address may have open at once (players behind one carrier NAT share an address, and a tournament setup is 17). Loopback/private peers, and a PROXY-protocol relay, aren't limited. |

## Gateway

The link with TomYum.Gateway ([Gateway](/operations/gateway)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Gateway:Key` | `TOMYUM_GATEWAY__KEY` | none | The secret the gateway sends with every request (the same `Gateway:Key` on both). Empty turns the link off: the player address it passes on isn't trusted and its IRC relay is refused. |

## Device verification (ClientVerification)

Confirming new devices on the website, as osu! does ([osu!stable](/clients/stable#device-verification)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `ClientVerification:Enabled` | `TOMYUM_CLIENTVERIFICATION__ENABLED` | `false` | Whether new devices must be confirmed on the website. Default: off. |
| `ClientVerification:OldClients` | `TOMYUM_CLIENTVERIFICATION__OLDCLIENTS` | `Unverified` | What happens to a build that can't be asked to verify a device (before b20151228 and not patched for it, see docs/old-clients.md) when its device would need verifying (`TOMYUM_CLIENTVERIFICATION__OLDCLIENTS`). Default: Unverified. |
| `ClientVerification:DownloadsUrl` | `TOMYUM_CLIENTVERIFICATION__DOWNLOADSURL` | none | Where a refused client is sent for a client that can verify (`TOMYUM_CLIENTVERIFICATION__DOWNLOADSURL`). Default: the website's download page, `https://osu.<domain>/home/download`. |
| `ClientVerification:LegacyDownloadsUrl` | `TOMYUM_CLIENTVERIFICATION__LEGACYDOWNLOADSURL` | none | Where a legacy build is sent for client downloads. Default: `http://old.<domain>/download`. |
| `ClientVerification:LegacyVerifyUrl` | `TOMYUM_CLIENTVERIFICATION__LEGACYVERIFYURL` | none | Plain-HTTP verify page legacy builds are directed to (e.g. `http://old.<domain>/p/verify`). Default: `https://osu.<domain>/p/verify`. |

## Patched old builds (Anticheat:OldClients)

For servers that ship their own patched old builds ([old clients](/clients/old-clients#patched-builds-of-your-own)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Anticheat:OldClients:Require` | `TOMYUM_ANTICHEAT__OLDCLIENTS__REQUIRE` | `false` | Whether old builds that fail the check are refused (off: it's only logged). Default: off. |
| `Anticheat:OldClients:Secret` | `TOMYUM_ANTICHEAT__OLDCLIENTS__SECRET` | none | The secret the patched builds' keys are made from (the patcher gets the same one). Empty: off. |

## Last.fm (LastFm)

Scrobbling players' plays ([osu!lazer](/clients/lazer#last-fm)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `LastFm:ApiKey` | `TOMYUM_LASTFM__APIKEY` | none |  |
| `LastFm:ApiSecret` | `TOMYUM_LASTFM__APISECRET` | none |  |

## Several nodes (Cluster)

Cluster mode: several TomYum nodes behind one address, sharing state through Redis ([Growing your server](/operations/scaling#cluster-mode)). Off by default.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Cluster:Enabled` | `TOMYUM_CLUSTER__ENABLED` | `false` | Whether this node is one of several: leadership and the node list go through Redis, which is then required (TomYum won't start without it). |
| `Cluster:NodeId` | `TOMYUM_CLUSTER__NODEID` | none | This node's name, unique in the cluster. Empty: the machine (container) name. |
| `Cluster:InternalUrl` | `TOMYUM_CLUSTER__INTERNALURL` | none | Where the other nodes reach this one (its own HTTP address inside the cluster's network), if anywhere. |

## Update check (Updates)

Whether TomYum looks for newer releases on GitHub ([Updating](/guide/updating#hearing-about-new-versions)). Only GitHub is contacted, and nothing about your server is sent.

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Updates:Check` | `TOMYUM_UPDATES__CHECK` | `true` | Whether to look for new releases (default yes). False: GitHub is never contacted. |
| `Updates:IntervalHours` | `TOMYUM_UPDATES__INTERVALHOURS` | `24` | Hours between checks (default 24; at least 1). |
| `Updates:Repository` | `TOMYUM_UPDATES__REPOSITORY` | `somtum-fun/TomYum-OSS` | The GitHub repository releases come from (`owner/name`). |

## Plugins

The plugin host. Each plugin's own settings live under `Plugins:<plugin id>` ([Installing plugins](/operations/plugins)).

| Setting | Environment variable | Default | What it does |
|---|---|---|---|
| `Plugins:Directory` | `TOMYUM_PLUGINS__DIRECTORY` | `plugins` | Directory scanned for plugins, relative to the repo root (or absolute). |
| `Plugins:AllowLooseSource` | `TOMYUM_PLUGINS__ALLOWLOOSESOURCE` | `true` | When false, loose `.cs` plugin folders are ignored (only compiled `.dll` load). |
| `Plugins:Trusted` | `TOMYUM_PLUGINS__TRUSTED` | none | Plugin ids granted trusted raw DB access (`Data`) and privileged host services (account/session/chat/replay controls). Untrusted plugins get `Data == null` and cannot register core protocol HTTP paths or replace host services. |

## Object storage (storage)

Copying replays, screenshots and custom beatmaps to S3, R2, MinIO, B2, Wasabi, OVH or Azure Blob. It's off unless you
configure a provider; [Object storage](/operations/object-storage) has the settings with examples for each provider.

## The website's settings

The website has its own settings in `osu-web.env`: mail, sign-up rules, nominations, tickets. See
[The website](/guide/osu-web#the-website-s-settings).

---

This page was checked against TomYum-OSS's options classes and every setting the server reads. If you find one
missing or wrong, please [open an issue](https://github.com/somtum-fun/tomyum-docs/issues).
