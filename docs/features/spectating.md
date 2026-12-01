# Spectating

Players can watch each other play in real time. Nothing needs setting up.

## osu!stable

Click **Spectate** on an online player. Their game streams its frames through TomYum to everyone watching them,
and everyone watching sees each other as fellow spectators. If a spectator doesn't have the map, the others are told,
and the spectator's game starts watching once the map has downloaded.

While a player is watched, TomYum opens a `#spectator` channel for them and their spectators: the chat tab osu!stable
shows while spectating. `!` commands work there too.

## osu!lazer

lazer's spectating, multiplayer and online list are ppy's spectator server, the `spectator` service in the stack. It
also saves lazer replays to the website's uploads, where the website and TomYum read them.

## Watching osu!stable players from osu!lazer (experimental)

With the `tomyum-stable-spectate` plugin, lazer players can see who's playing on osu!stable in **Currently online**
and their friends list, and watch them.

- While someone watches, BanchoBot spectates the stable player (they see it join). That makes their game stream its
  frames, which go on to lazer.
- lazer's accuracy and combo come from stable's frames. The score lazer shows is an estimate, because stable sends
  hit counts rather than every hit. A play joined halfway starts from the first frame received.
- It needs a lazer client that asks for it, such as somtum.fun's [TumThai](https://github.com/somtum-fun/TumThai)
  (**Settings → Online → Show osu!stable players**, off by default). Other lazer clients see nothing new.

To turn it on:

1. Copy `plugins/tomyum-stable-spectate` from TomYum-OSS into your plugins folder and list it as trusted
   ([Installing plugins](/operations/plugins)).
2. Run a [tomyum-spectator](https://github.com/somtum-fun/tomyum-spectator) build that includes
   `TomYumStableSpectate.cs` (the default checkout does).

The two talk through Redis. The plugin's one setting is `intervalSeconds` (2). More in its
[README](https://github.com/somtum-fun/TomYum-OSS/tree/main/plugins/tomyum-stable-spectate).

## The tournament client

The tournament client's windows spectate players like a game does, each showing its own player. See
[Multiplayer and tournaments](/features/tournaments#the-tournament-client).

## Limits

Online state, spectating included, lives in one TomYum process. Several copies of TomYum behind one address aren't
supported yet ([roadmap](/reference/roadmap)).

## For plugins

Plugins can read spectator frames (`SpectateFrameEvent`) and have BanchoBot spectate an osu!stable player
(`IHostSpectating`) so their frames flow without anyone watching. See the [plugin reference](/develop/plugin-reference).
