# osu!stable

Today's osu!stable connects to a TomYum server with its built-in `-devserver` option. Players don't need to patch
or install anything.

## Connecting

Players make a shortcut to `osu!.exe` and add `-devserver` and your domain to the end of its target:

```
"C:\Users\you\AppData\Local\osu!\osu!.exe" -devserver example.com
```

The game then talks to `c.example.com`, `osu.example.com`, `a.example.com` and the other
[hostnames](/guide/domains) over HTTPS. They can register from the game's login screen or on the website: it's
the same account either way.

::: warning Sign out of osu.ppy.sh first
A client started with `-devserver` sends its saved login to your server. Players should sign out of their
osu.ppy.sh account in that client, or use a separate osu! folder for your server.
:::

## What works

- Login, sign-up from the game, chat, private messages, friends (shared with osu!lazer and the website).
- Scores and leaderboards: global, selected mods, friends and country, with replays.
- Relax and Autopilot, with their own leaderboards ([pp](/features/pp-reworks)).
- Multiplayer and `!mp` commands, match history on the website, the tournament client
  ([multiplayer](/features/tournaments)).
- [Spectating](/features/spectating).
- osu!direct, including your server's [custom beatmaps](/features/custom-beatmaps); favourites, screenshots,
  comments, ratings, star ratings with mods.
- Submitting beatmaps from the editor.
- [Medals](/features/achievements).

BanchoBot's commands are on [Chat, IRC and commands](/features/irc#banchobot-commands).

## Device verification

TomYum can ask for what osu! asks for: a login from a **new device** is refused until the player confirms it on
the website (`osu.example.com/p/verify`). An account's first device is trusted. It's off by default. To turn it
on, in `tomyum.env`:

```ini
TOMYUM_CLIENTVERIFICATION__ENABLED=true
```

Only builds from b20151228 on can be asked to verify a device. What happens to older builds is set by
`TOMYUM_CLIENTVERIFICATION__OLDCLIENTS`:

- `Unverified` (the default): they log in without the check.
- `Refuse`: they're turned away when their device would need verifying, with a link to the website's download
  page (or `TOMYUM_CLIENTVERIFICATION__DOWNLOADSURL`).

If you want [old clients](/clients/old-clients) on your server, leave verification off.

## Accounts sharing a computer

Every login records a few hardware hashes from the player's computer. When a new account logs in from a
computer a **restricted** account used, TomYum stops it or flags it to staff, depending on how sure the match is.
Staff can see which accounts share a computer with `!alts <player>`, and let an account through by hand with
`!verify <player>`. Staff and bots are never checked.

## Wrong passwords

TomYum counts wrong passwords per account and per address, for 15 minutes, across the game, the `/web` endpoints
and IRC. An address that keeps guessing is refused for that account for a while, even with the right password.
An address that hasn't been guessing, such as the player's own game, is never refused, so nobody can lock a player
out by trying their name.

## The tournament client

osu!'s tournament client logs in once per window, all with the same account. TomYum treats those windows as extra
sessions: they don't replace the player's own game, aren't listed as online players, and get no chat channels
or login announcement. Each window follows its match and spectates its player like a game does.

The tournament client starts its windows by itself, without `-devserver`, so they'd connect to osu!'s servers
unless the player's computer sends them to yours. [Multiplayer and tournaments](/features/tournaments) explains
the setup.

## Bot accounts

[Bot accounts](/features/bots) can't log in to the game. They're refused with a message telling them to connect
over IRC instead.
