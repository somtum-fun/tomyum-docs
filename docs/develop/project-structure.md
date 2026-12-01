# Building and testing

## Building

You need the .NET 10 SDK (the exact version is in `global.json`).

```bash
git clone https://github.com/somtum-fun/TomYum-OSS.git
cd TomYum-OSS
dotnet build TomYum.sln          # warnings are errors: it must finish with 0 warnings
```

To run what you built, see [Try it on your computer](/guide/local-testing).

## Testing

```bash
dotnet test TomYum.sln
```

The unit tests need nothing. The integration tests (the website's tables, Redis caches) need a **throwaway** MySQL and
Redis, and are skipped unless these are set:

```bash
docker compose -f deploy/docker/docker-compose.yml up -d mysql redis

export TOMYUM_TEST_MYSQL="Server=127.0.0.1;Port=3306;User=root;Password=dev-root;AllowPublicKeyRetrieval=true;"
export TOMYUM_TEST_REDIS="127.0.0.1:6379"
dotnet test TomYum.sln
```

`TOMYUM_TEST_MYSQL` is a connection string without a database name: the tests make their own databases and drop them.
**Never point it at a real server's MySQL.** GitHub's CI runs the same tests with the same two variables.

## What lives where

The game server is one ASP.NET Core process, `TomYum.Server`. The other projects are libraries it uses, or extra
services for special setups.

```
src/
  TomYum.Server/              the game server (the process that runs)
    Program.cs                  wiring: settings, services, routes, background jobs
    Bancho/                     osu!stable's bancho: logins, sessions, chat, BanchoBot, matches, TCP bancho
      Packets/                  one handler per client packet
    Beatmaps/                   /web/* endpoints: scores, leaderboards, osu!direct, downloads, replays,
                                custom beatmaps, the osu! API and mirrors
    OsuWeb/                     keeping the website in step: stats, ranks, medals, presence, jobs
    Admin/                      the API the website's staff panels call, moderation, imports, pp reworks
    Achievements/               medals and custom medals
    Anticheat/                  the hooks anti-cheat plugins build on
    Irc/                        the IRC server
    Gateway/                    the link TomYum.Gateway relays through
    LastFm/                     Last.fm scrobbling
    Plugins/                    the plugin host: events, commands, HTTP routes, data access
  TomYum.Bancho/              the bancho protocol: packets, logins, old builds' layouts, mods
  TomYum.Domain/              entities, enums, repository interfaces
  TomYum.Persistence/         MySQL with EF Core: TomYum's tables and migrations, and the website's tables
  TomYum.Caching/             Redis
  TomYum.Performance/         pp: ppy's calculator, routing to sidecars, the .osu file cache
  TomYum.Storage/             object storage: local, S3-compatible, Azure Blob
  TomYum.Irc/                 IRC line parsing
  TomYum.Plugins.Abstractions/  the plugin API (all a plugin compiles against)
  TomYum.Plugins.Loader/      loads plugins: .dll files and loose C# source
  Somtum.Plara/               Pla-ra, pp for custom rulesets
services/
  TomYum.Gateway/             TCP bancho and IRC on another machine
  TomYum.Plara/               the Pla-ra service the website asks for custom rulesets' pp
sidecars/pp-sidecar/          Rust: Relax/Autopilot pp with akatsuki-pp-rs
plugins/                      examples, tomyum-metrics, tomyum-stable-spectate
tools/                        ImportBanchoPy, RecalcPp, MigrateToOsuWeb
tests/                        xUnit tests
deploy/
  production/                 the Docker Compose stack, its Caddyfile and scripts
  docker/                     compose files for development
  caddy/                      Caddyfiles for running locally
  gateway/                    the Gateway's compose file
  k8s/, k3s/                  a start; not supported yet
config/                       settings examples for a local run
docs/                         notes on each feature, next to the code
```

`services/` also has a few early stubs (`TomYum.BeatmapSubmission`, `TomYum.ReplayStore`, `TomYum.ScoreQueue`,
`TomYum.Spectator`) that the stack doesn't use.

## How a request finds its code

| The client asks for | Host and path | Code |
|---|---|---|
| Logging in, staying online (osu!stable) | `c.` `/` | `Bancho/BanchoEndpoints.cs`, `BanchoLoginHandler.cs`, then `BanchoPacketDispatcher` |
| Submitting a score (osu!stable) | `osu.` `/web/osu-submit-modular-selector.php` | `Beatmaps/ScoreSubmissionEndpoint.cs` |
| A leaderboard (osu!stable) | `osu.` `/web/osu-osz2-getscores.php` | `Beatmaps/WebEndpoints.cs` |
| osu!direct | `osu.` `/web/osu-search.php`, `/d/<id>` | `Beatmaps/DirectEndpoints.cs` |
| Submitting a beatmap from the editor | `osu.` `/web/osu-osz2-bmsubmit-*`, `/beatmap-submission` | `Beatmaps/SubmissionEndpoints.cs`, `BeatmapSubmissions.cs` |
| A staff action on the website | internal `/_admin/*` | `Admin/*Endpoints.cs`, checked by `AdminAuthFilter.cs` |
| Anything osu!lazer | `osu.` `/api/v2`, `spectator.` | the website and ppy's spectator server, not TomYum |

## Where the data is

- **Accounts, scores, stats, medals, beatmaps**: the website's database. TomYum reads and writes them through
  `TomYum.Persistence/OsuWeb`.
- **TomYum's own tables** (client hashes, custom beatmaps, Relax/Autopilot data, match history and more): the `tomyum`
  database. EF Core migrations create and update it when TomYum starts (`TomYum.Persistence/Migrations`).
- **Online state** (who's online, channels, matches, spectators): TomYum's memory. That's why it runs as one copy.
- **Files** (replays, screenshots, custom sets, caches): `/app/data`, the `server-data` volume, and object storage if
  you set it up.

## Changing the database

Database changes go in an EF Core migration:

```bash
dotnet tool restore
dotnet ef migrations add <Name> --project src/TomYum.Persistence --startup-project src/TomYum.Server
```

TomYum applies it at its next start. Keep migrations additive where you can, so an older TomYum still runs on the newer
database.
