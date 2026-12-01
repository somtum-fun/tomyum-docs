# Custom medals

Besides osu!'s own [medals](/features/achievements), players can ask for **custom medals**: a medal
of their own design, with a rule that says which plays earn it. The **Medal Team** checks each request before it's
out.

## Asking for one

On the website, **Community → Medals** lists the medals and has the request form: a name, a description, a hint,
a category, an icon (fitted to osu!'s medal size) and the unlock rule. The rule can be built from choices (accuracy,
mods, misses, star rating, the map's status, …) or written by hand. The game server checks the rule before the
request is sent. Each player may send 10 requests an hour.

## Approving

The website's `medal` group is the Medal Team (`tomyum:setup` makes it; add members in the admin panel).
Its members get **Custom medals** in the staff panel: the requests with their rule and icon, to approve, reject, edit
or take out. An approved medal becomes an `osu_achievements` row from id 100000 up, in the Community group.

## Rules

Rules are [bancho.py](https://github.com/osuAkatsuki/bancho.py)'s medal conditions: a small part of Python over one
play. For example:

```python
score.acc >= 99 and score.mods & 64 and score.bmap.diff >= 6     # 99% with Double Time on 6★ or harder
score.perfect and mode_vn == 0 and not score.mods & 1           # a full combo in osu!, without No Fail
score.nmiss == 0 and score.bmap.total_length >= 300              # no misses on a map of 5 minutes or more
```

What a rule can read:

- `score.acc`, `score.pp`, `score.score`, `score.max_combo`, `score.perfect`, `score.passed`, `score.grade`,
  `score.rank` (its place on the map), `score.mods` (osu!'s mod bits), `score.n300`, `score.n100`, `score.n50`,
  `score.nmiss`, `score.ngeki`, `score.nkatu`, `score.sr` (star rating with its mods), `score.time_elapsed`;
- `score.bmap.diff`, `score.bmap.bpm`, `score.bmap.ar`, `score.bmap.od`, `score.bmap.cs`, `score.bmap.hp`,
  `score.bmap.status`, `score.bmap.total_length`, `score.bmap.id`, `score.bmap.set_id`, `score.bmap.artist`,
  `score.bmap.title`, `score.bmap.version`, `score.bmap.creator`;
- `mode_vn` (0 osu!, 1 taiko, 2 catch, 3 mania) and `mode` (with Relax/Autopilot).

Arithmetic faults (a division by zero, say) make a rule simply not match.

## Earning them

Medals are earned by new passes, not by plays from before the medal: osu!stable plays when they're submitted (with
the in-game pop-up), lazer plays when the score processor has processed them. Restricted players earn none.

## From bancho.py

The website command `tomyum:custom-medals-import` (`docker compose run --rm artisan tomyum:custom-medals-import ...`) brings a bancho.py server's custom medals over, with their icons and who
unlocked them (`--database`, `--icons` for its `.data/assets/medals` folder, `--first` for its first custom medal id,
`--by` for the staff member recorded as approving them, `--dry-run` to only see what would happen).
