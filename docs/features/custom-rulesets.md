# Custom rulesets

Custom osu!lazer rulesets from [rulesets.info](https://rulesets.info) (sentakki, tau, Rush!, soyokaze and others)
can have their own leaderboards, rankings and profile stats on your server. Your staff choose which ones count.

## Turning one on

1. In the website's **Admin panel → Custom rulesets** (administrators), find the ruleset and turn it on.
2. Turning it on **pins** the release as it is now: TomYum keeps the DLL's address and its SHA-256, and gives the
   ruleset an id from 10 up. (sentakki, tau, Rush!, hishigata and soyokaze keep ids 10 to 14, the ones other
   servers use.)
3. When the ruleset's author releases a new version, **Pin again** moves to it. Turning a ruleset off stops new
   plays from submitting; its scores stay.

## For players

Players put the pinned DLL in their osu!lazer's `rulesets` folder. A play only submits from exactly the pinned
file: with any other version, the game is told to update it.

Plays are on osu! maps, which the ruleset converts. Each player's best counts on the map's leaderboard, by score,
as on osu!. The website has:

- an **Other rulesets…** menu on beatmap pages, for their leaderboards,
- rankings at `/rankings/rulesets/<slug>`, by pp or by ranked score,
- a **…** menu on profiles, with the player's rank and plays in that ruleset.

Plays with Autoplay, Cinema, Relax or Autopilot aren't ranked.

## pp: Pla-ra

Custom rulesets are ranked by **pp** from [Pla-ra](https://github.com/somtum-fun/plara), one calculator for every
custom ruleset. It uses the ruleset's own difficulty and performance code where it's a real one, and a shared
timing model where it isn't. Staff can rank a ruleset by **ranked score** instead (**Custom rulesets → ranked by**):
its plays then show no pp. Pla-ra keeps working pp out in the background, so switching back is instant.

A mod Pla-ra doesn't know gives no pp (the play still counts on score boards), so a new mod in a re-pinned ruleset
can't be farmed before someone has looked at it.

The `plara` service runs in the production stack. On a server set up before TomYum-OSS f5accb00 (December 2026),
`./deploy.sh` adds it. Then work out pp for plays made before it was there:

```bash
docker compose run --rm artisan tomyum:plara-recalculate --missing
```

Pla-ra runs the rulesets' own code, so it's a separate service from TomYum. How its formula works:
[docs/plara.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/docs/plara.md).

## For plugins

`IRulesetRegistry` lists the rulesets turned on and gives any ruleset's name. `ScoreProcessedEvent` arrives for
their plays too, with `RulesetId` 10 and up. See the [plugin reference](/develop/plugin-reference).
