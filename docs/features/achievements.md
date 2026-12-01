# Medals

TomYum awards osu!'s medals under **osu!'s own ids and rules**, so they're the same medals the website shows and ppy's
score processor gives for osu!lazer plays. When an osu!stable play earns one, the game pops it up, and it shows on the
player's profile.

Your community can also make medals of its own: see [Custom medals](/features/custom-medals).

## Who awards what

| Medals | osu!stable plays | osu!lazer plays |
|---|---|---|
| Skill (pass and full combo, per ruleset and star rating), mod introduction | TomYum | ppy's score processor |
| Combo (500, 750, 1000, 2000) | TomYum | none (stable only, as on osu!) |
| Beatmap packs, challenge packs, spotlights, Project Loved | TomYum | TomYum |
| Statistics, rank milestones, daily challenge | ppy's score processor | ppy's score processor |

## The rules

They're osu!'s, as ppy's score processor applies them:

- **Skill medals** look at the map's star rating in the ruleset played, with the play's mods. A catch convert of a 6★
  osu! map counts at its catch rating, and DT raises it. Only ranked and approved maps count, and no
  difficulty-reducing mods (EZ, NF, HT, SO), Relax, Autopilot or unranked mods.
- **Combo medals**: every milestone the play reached. A 2100 combo gives all four.
- **Mod introduction**: the play used exactly that mod. Nightcore and Perfect include the mod they build on.
- **Pack medals**: every set of the pack passed. A pack only counts once your server has all of it, since nobody
  can pass a set the server doesn't have.

No medals for Relax or Autopilot plays, failed plays, maps without a leaderboard, or restricted players.

## The website's list

At startup TomYum writes osu!'s full medal list into the website, read from osu.ppy.sh. If osu.ppy.sh can't be
reached, it writes its own list for now and tries again at the next start. The log says which.

Your own beatmap packs are numbered from 20000, so ppy's processor never takes one for an osu! pack.

## Medal icons

The game and the website load medal icons from `assets.example.com/medals/client/<name>.png`. TomYum fetches each
one from ppy's servers the first time and keeps it (in `data/assets`, `Assets:CachePath`).
