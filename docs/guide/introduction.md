# What is TomYum?

TomYum is an open-source server for the rhythm game osu!, written in C# on .NET 10. Players connect to it
with the normal game clients and play on your server instead of osu.ppy.sh.

It takes:

- **osu!lazer**, with a small add-on that points it at your server,
- **today's osu!stable**, with its built-in `-devserver` option,
- **old osu!stable builds from 2008 to 2015**, with a loader that redirects them.

All of them use the same accounts and share leaderboards, chat and friends.

These docs are for two kinds of people:

- you want to **run your own server**: start with [What you need](/guide/requirements), then
  [Try it on your computer](/guide/local-testing);
- you want to **change TomYum or write a plugin**: see [Building and testing](/develop/project-structure)
  and [Writing a plugin](/develop/plugins).

::: info TomYum-OSS and somtum.fun
[somtum.fun](https://osu.somtum.fun) runs its own copy of TomYum with a few extra parts that aren't open
source (its Discord bot and anti-cheat, for example). These docs describe **TomYum-OSS**, the open-source
version. If you saw something on somtum.fun that isn't here, it's probably one of those extras.
:::

::: warning Not affiliated with ppy
TomYum is a fan project. It isn't made or endorsed by ppy Pty Ltd, and "osu!" is ppy's trademark. Run your
server under your own name.
:::

## What's in a server

A TomYum server is a few programs working together. You don't install them one by one: the production
setup starts all of them with Docker Compose.

| Part | What it does |
|---|---|
| **TomYum** | The game server. Logs players in, takes scores, runs chat, multiplayer and IRC, serves beatmap downloads. |
| **The website** | ppy's [osu-web](https://github.com/ppy/osu-web) with TomYum's changes ([osu-web-tomyum](https://github.com/somtum-fun/osu-web-tomyum)): profiles, rankings, beatmap pages, the forum, the staff panels, and the API osu!lazer logs in with. |
| **ppy's services** | The score processor (pp for lazer plays), the spectator server (lazer multiplayer and spectating), the score indexer and the notification server. |
| **MySQL, Redis, Elasticsearch** | Where everything is stored. |
| **Caddy** | Sends each request to the right program, by hostname. |

TomYum and the website share **one account system**. An account made on the website logs in to the game, and
a sign-up from the game shows up on the website. Scores are copied to the website as they come in, so
profiles and rankings fill up as people play.

## What it can do

**Playing**

- Login and sign-up from the game, one account for every client.
- Scores and leaderboards (global, selected mods, friends, country), with replays.
- Relax and Autopilot, with their own leaderboards and rankings ([pp](/features/pp-reworks)).
- Multiplayer, tournament referees and the tournament client ([multiplayer](/features/tournaments)).
- Spectating, including lazer players watching stable players ([spectating](/features/spectating)).
- osu!direct, favourites, screenshots, comments, star ratings with mods.
- osu!lazer's multiplayer, playlists, daily challenge and Ranked Play ([osu!lazer](/clients/lazer)).
- Custom lazer rulesets from rulesets.info, with their own pp ([custom rulesets](/features/custom-rulesets)).
- Beatmaps uploaded to your server, next to the official ones ([custom beatmaps](/features/custom-beatmaps)).
- Medals, including ones your community makes ([medals](/features/achievements), [custom medals](/features/custom-medals)).

**Running it**

- Staff panels on the website: restrictions, silences, a chat log, score removal, beatmap statuses.
- BanchoBot commands, an IRC server and bot accounts ([chat and IRC](/features/irc)).
- pp reworks started from the admin panel ([pp reworks](/features/pp-reworks)).
- Nightly backups, a watchdog that sends alerts, metrics for Prometheus ([backups](/operations/backups),
  [monitoring](/operations/monitoring)).
- Files copied to S3, R2 or Azure if you want ([object storage](/operations/object-storage)).
- Plugins in C#: commands, events and HTTP routes ([plugins](/develop/plugins)).

## Status

TomYum is at **1.5.0**. From 1.0.0 on it follows [Semantic Versioning](https://semver.org): a minor update
(1.0 to 1.1) adds things without breaking your settings, and a major one (2.0) says in the
[changelog](https://github.com/somtum-fun/TomYum-OSS/blob/main/CHANGELOG.md) what you need to change.

It runs somtum.fun in production. One machine with 4 vCPUs and 8 GB of memory holds a few hundred daily
players, and a bigger one a few thousand online. Past that, several TomYum nodes can run behind one address: see
[Growing your server](/operations/scaling).

## Getting help

Ask in the **tomyum-bancho** category on the [somtum.fun Discord](https://discord.gg/U6Ztb3mRyz):

- **#discussion** for questions, setting up your server, plugins and ideas;
- **#bug-problem** when something is broken. Say what you did, what happened, and paste the logs.

Bugs and pull requests are welcome on GitHub at
[somtum-fun/TomYum-OSS](https://github.com/somtum-fun/TomYum-OSS). Please read [Contributing](/develop/contributing)
first. Found a security problem? Don't open an issue: email [mind@somtum.fun](mailto:mind@somtum.fun).

## Thanks

TomYum is heavily inspired by [bancho.py](https://github.com/osuAkatsuki/bancho.py), and learned a lot from
[BanchoNET](https://github.com/NovemoG/BanchoNET), [Sunrise](https://github.com/SunriseCommunity/Sunrise),
[g0v0-server](https://github.com/GooGuTeam/g0v0-server) and ppy's own open-source
[osu!](https://github.com/ppy/osu), [osu-web](https://github.com/ppy/osu-web) and
[osu-server-spectator](https://github.com/ppy/osu-server-spectator). More in [Licences and credits](/reference/licences).
