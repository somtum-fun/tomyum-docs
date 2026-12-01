# Custom beatmaps

Custom beatmaps are sets that exist only on your server: maps your community made, uploaded by staff or submitted
by mappers from the game's editor. Players download and play them like any other map, with leaderboards and pp
once they're ranked.

They use ids from **10,000,000** for sets and difficulties, so they never clash with osu!'s.

## Uploading from the website

**BN panel → Upload a custom beatmap set**, then choose an `.osz` exported from the osu! editor (up to 100 MB).

- **A new set**: leave "Update custom set" empty. It gets the next free ids.
- **An update**: give the custom set's link or id. Difficulties with the same name keep their id and their scores;
  new ones get new ids; ones left out are removed. A ranked, qualified or loved set can't be updated: set it back to
  pending first.

When the upload arrives, TomYum writes the new ids into each `.osu` file, stores the set, works out star ratings,
and saves it as **pending**. On the website the set belongs to its mapper (the account named in the files'
`Creator`, or the uploader), shows up in the listing, and puts "has submitted a new beatmap" in the mapper's
activity, as on osu!.

Refused: files that aren't `.osz`, sets with no difficulties, and difficulties already on the server.

## Submitting from the game

Mappers can submit their own sets from the editor, as on osu!.

- **osu!stable**: Editor → **Submit**. Nothing to set up: the game sends it to the server it's connected to.
- **osu!lazer**: Editor → **Submit**. In the add-on ruleset's settings, leave "Beatmap Submission Service Url" empty,
  so lazer uses `https://osu.example.com/beatmap-submission`, which goes to TomYum.

The rules are ppy's:

- Only the set's owner can change it, and nobody can once it's ranked, qualified or loved.
- Not while restricted or silenced.
- 1 to 128 difficulties.
- A limited number of unranked sets at once: 4, plus one per ranked set the mapper has (up to 8). Supporters get 8,
  up to 20. Administrators have no limit. Sets untouched for four weeks don't count.

Not supported yet: uploading a guest difficulty on its own from lazer. The set's owner includes it in the set.

## Ranking them

Custom sets are ranked like any other: from the BN panel's sets page, or with `!map rank` in the game after `/np`
(see [Nominators](/features/bn)). Sets nobody updates for four weeks go to the graveyard, as on osu!.

## Where they're served from

| What | Where |
|---|---|
| Download (`.osz`) | `/d/<set id>` on `osu.` (osu!direct and the website's download button) |
| osu!direct search | Custom sets come first on the first page |
| Thumbnails and audio preview | `b.example.com` |
| Covers on the website | Cut from the set's background the first time they're asked for, then kept |

The files live in TomYum's data volume (`data/beatmaps` by default, `Beatmaps:Path`), and in
[object storage](/operations/object-storage) too if you set it up.

Everything an upload goes through is in the staff log (`beatmapset.upload`) and under **Recent uploads** in the BN
panel.
