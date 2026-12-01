# osu!lazer

osu!lazer talks to ppy's open-source services, and a TomYum server runs them next to the website:

- **the website** (osu-web) is lazer's API, login and chat;
- **the spectator server** does multiplayer, spectating and the online list;
- **the score processor** works out pp and stats for lazer plays.

They share accounts, chat and leaderboards with TomYum. The production setup runs all of them: there's nothing
to turn on.

## Connecting

osu!lazer has no setting for another server. Players add a ruleset that sets the addresses:
[LazerAuthlibInjection](https://github.com/MingxuanGame/LazerAuthlibInjection).

::: danger Use a separate install
Sign out of any osu.ppy.sh account in lazer before installing it, and preferably use a separate lazer install for
your server. Using this ruleset against ppy's servers gets accounts banned. Remove the file to go back.
:::

1. In lazer: **Settings → Open osu! folder** (on Windows, `%AppData%\osu!`).
2. Download `osu.Game.Rulesets.EnhancedAuth.dll` from its
   [latest release](https://github.com/MingxuanGame/LazerAuthlibInjection/releases) and put it in the
   `rulesets` folder.
3. Restart lazer. In **Settings → Rulesets**, set **API Url** and **Website Url** to `https://osu.example.com`.
   Leave the Spectator, Multiplayer and Metadata Urls empty, and keep the default client id and secret. Turn off
   the g0v0-server features (the `--non-g0v0-server` option).
4. Sign in with an account from your website, or make one with lazer's own **Create account**.

## What works

- Solo play with scores, pp and leaderboards shared with osu!stable. Total pp keeps each player's best play per
  map, whichever client set it, as on osu.ppy.sh.
- Multiplayer, playlists, spectating, the daily challenge and Ranked Play (matchmaking).
- Relax and Autopilot plays, on TomYum's Relax and Autopilot leaderboards with their own pp.
- Submitting beatmaps from the editor ([custom beatmaps](/features/custom-beatmaps)).
- [Custom rulesets](/features/custom-rulesets) from rulesets.info.

lazer plays don't show in the osu!stable client, as on osu.ppy.sh.

## Ranked mods

A lazer play gives pp only when every mod on it is ranked, and osu! decides that in its own code. TomYum builds
ppy's score processor with one change: mods your staff switch on in **Admin panel → Ranked mods** count as
ranked too.

When a mod's setting changes, lazer scores with that mod get their pp worked out again (checked every 30
seconds), and players' totals follow. The lazer client still shows the mod as unranked while playing; only the
server's answer changes.

## Daily challenge

The website opens each day's room at 00:05 UTC from its queue, and TomYum keeps that queue filled: a week ahead,
one random ranked map a day, 1 to 5 minutes long, from a set that hasn't been a daily challenge before. Star
ratings follow osu!'s week, from 3-3.5★ on Thursday up to 6-6.5★ on Wednesday.

In `tomyum.env` (these are the defaults):

```ini
TOMYUM_DAILYCHALLENGE__ENABLED=true     # false: fill the website's daily_challenge_queue yourself
TOMYUM_DAILYCHALLENGE__DAYSAHEAD=7
TOMYUM_DAILYCHALLENGE__WEEKLY=true      # false: every day between MINSTARS and MAXSTARS
TOMYUM_DAILYCHALLENGE__MINSTARS=4
TOMYUM_DAILYCHALLENGE__MAXSTARS=6.5
TOMYUM_DAILYCHALLENGE__RULESETS=osu     # one per day in turn, e.g. osu,osu,taiko,osu,osu,catch,mania
```

On a new server, open the first room without waiting for 00:05:

```bash
docker compose run --rm artisan daily-challenge:create-next
```

## Last.fm

Players can connect Last.fm in the website's account settings. Their passed plays (osu!stable and lazer) are then
scrobbled as the map's song, and shown as "now playing" while they play. Make a
[Last.fm API account](https://www.last.fm/api/account/create) with the callback
`https://osu.example.com/home/account/lastfm/callback`, then in `tomyum.env`:

```ini
TOMYUM_LASTFM__APIKEY=...
TOMYUM_LASTFM__APISECRET=...
```

and `docker compose up -d`.

## When something doesn't work

| What happens | Why, and what to do |
|---|---|
| "Incorrect sign in" with the right password | The add-on isn't loaded, so lazer is asking osu.ppy.sh. Check the DLL is in `rulesets` and restart lazer. |
| Signing in works but multiplayer doesn't connect | The spectator server isn't reachable. `docker compose ps spectator`, and check `spectator.` is on the tunnel. |
| Plays submit but give no pp | The map isn't ranked, or a mod on the play isn't ranked. See Ranked mods above. |
| A map shows as "not submitted" | The website imports maps it doesn't have from osu! through TomYum, and remembers maps osu! doesn't know for an hour. Try again later, or check the [beatmap mirrors](/features/beatmaps). |
