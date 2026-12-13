# bancho.py API (v1 & v2)

The [tomyum-bpy-api](https://github.com/somtum-fun/tomyum-bpy-api) plugin serves [bancho.py](https://github.com/osuAkatsuki/bancho.py)'s public **v1** and **read-only v2** APIs directly from TomYum's and the website's databases, so bots, overlays and server lists written for bancho.py (including [osu-server-list.com](https://osu-server-list.com)) work out of the box.

- **100% read-only:** every query is a `SELECT`. Write, session, account-creation and private-relationship routes are omitted (`404` or `405`).
- **No conflict with osu!'s API v2:** osu!lazer and OAuth tools keep using `https://osu.<domain>/api/v2/...` untouched. `tomyum-bpy-api` lives on `https://api.<domain>/{v1,v2}/...` and `https://osu.<domain>/bpy-api/{v1,v2}/...`.
- **Public data only:** restricted and deleted accounts are hidden everywhere, and no emails, IP addresses, passwords or client hashes are ever read or returned.

## Where it is served

| API | Primary URL (`api.`) | Secondary URL (`osu.`) |
|---|---|---|
| bancho.py v1 | `https://api.<domain>/v1/...` | `https://osu.<domain>/bpy-api/v1/...` |
| bancho.py v2 (read-only) | `https://api.<domain>/v2/...` | `https://osu.<domain>/bpy-api/v2/...` |

Modes use bancho.py's numbering: `0`–`3` vanilla (`osu!`, `taiko`, `catch`, `mania`), `4`–`6` Relax (`osu!`, `taiko`, `catch`), and `8` Autopilot (`osu!`). See [Score ids](/reference/score-ids) for how vanilla and Relax/Autopilot score ids map across APIs.

## Read-only v2 endpoints

Every v2 endpoint returns `{"status": "success", "data": ..., "meta": {...}}` on success, `{"status": "error", "error": "..."}` on `4xx`/`5xx`, and FastAPI's `422 {"detail": [...]}` when a path or query parameter fails validation.

| Endpoint | Parameters | What it returns |
|---|---|---|
| `GET /v2/server/stats` | — | `online_players` (osu!stable + IRC + osu!lazer) and `total_players` |
| `GET /v2/clans` | `page`, `page_size` | Paginated teams (`id`, `name`, `tag`, `owner`, `created_at`) and `meta.total` |
| `GET /v2/clans/{clan_id}` | — | One team by id |
| `GET /v2/maps` | `set_id`, `server` (`osu!` or `priv`), `status`, `artist`, `creator`, `filename`, `mode`, `frozen`, `page`, `page_size` | Paginated beatmaps and `meta.total` |
| `GET /v2/maps/{map_id}` | — | One beatmap by id |
| `GET /v2/maps/{map_id}/rating` | — | Average player rating (`average`, `count`) for the map's set |
| `GET /v2/maps/{map_id}/scores` | `scope` (`best` or `recent`), `mode`, `limit` | Map leaderboard or recent scores with embedded `player` |
| `GET /v2/scores` | `map_md5`, `mods`, `status`, `mode`, `user_id`, `page`, `page_size` | Paginated scores across vanilla and Relax/Autopilot (both osu!stable and osu!lazer) and `meta.total` |
| `GET /v2/scores/{score_id}` | — | One score with embedded `beatmap` and `player` |
| `GET /v2/scores/{score_id}/replay` | — | Full `.osr` replay (`application/x-osu-replay`) |
| `GET /v2/players` | `priv`, `country`, `clan_id`, `clan_priv`, `preferred_mode`, `play_style`, `page`, `page_size` | Paginated public player profiles and `meta.total` |
| `GET /v2/players/search` | `q` (2–32 chars) | Matching visible players (`id`, `name`) |
| `GET /v2/players/{player_id_or_name}` | `key` (`id` or `username`, optional) | One public player profile by id or username |
| `GET /v2/players/{player_id}/status` | — | Live presence for an online player (`404` when offline) |
| `GET /v2/players/{player_id}/stats` | `page`, `page_size` | Stats across all 8 modes (`rank` and `country_rank` are `null` when unranked) |
| `GET /v2/players/{player_id}/stats/{mode}` | — | Stats for one mode |
| `GET /v2/players/{player_id}/scores` | `scope` (`best` or `recent`), `mode`, `limit`, `include_loved`, `include_failed` | Player scores with embedded `beatmap` |
| `GET /v2/players/{player_id}/most_played` | `mode`, `limit` | Most-played beatmaps in `mode` |
| `GET /v2/players/{player_id}/favourites` | — | Favourite beatmapset ids |
| `GET /v2/leaderboards/{mode}` | `sort` (`pp`, `rscore`, `tscore`, `acc`, `plays`, `playtime`), `country`, `page`, `page_size` | Global or country ranking for `mode` |

## Public v1 endpoints

All 25 public `GET` routes from bancho.py's `/v1` API are also served:

- **Players:** `/v1/get_player_count`, `/v1/get_player_info`, `/v1/get_player_status`, `/v1/get_player_scores`, `/v1/get_player_most_played`, `/v1/get_player_achievements`, `/v1/search_players`, `/v1/get_recent_players`, `/v1/get_all_users`, `/v1/special_players`, `/v1/statistics`
- **Beatmaps:** `/v1/get_map_info`, `/v1/get_beatmapset_info`, `/v1/get_map_scores`, `/v1/search_beatmaps`
- **Scores & replays:** `/v1/get_score_info`, `/v1/get_replay`, `/v1/get_recent_scores`, `/v1/get_top_osu_std_scores`, `/v1/get_top_play`, `/v1/get_total_scores`
- **Rankings & teams:** `/v1/get_leaderboard`, `/v1/get_clan`, `/v1/get_clans_leaderboard`, `/v1/get_rank_one_history`

## Configuration

Mount `tomyum-bpy-api/plugin` into `/app/plugins/tomyum-bpy-api:ro` and add `tomyum.bpy-api` to `Plugins:Trusted` (see [Installing plugins](/operations/plugins)). Optional settings under `Plugins:tomyum.bpy-api`:

| Setting | Default | Purpose |
|---|---|---|
| `osuWebDatabase` | `osu` | The website's database name |
| `tomyumDatabase` | `tomyum` | TomYum's database name |
| `apiSubdomain` | `api` | Subdomain for `/v1` and `/v2` (`""` = every host) |
| `apiPrefix` | `/v1` | v1 path prefix on `apiSubdomain` |
| `apiV2Prefix` | `/v2` | v2 path prefix on `apiSubdomain` (`""` = off) |
| `websiteSubdomain` | `osu` | Secondary subdomain |
| `websitePrefix` | `/bpy-api/v1` | v1 path prefix on `websiteSubdomain` (`""` = off) |
| `websiteV2Prefix` | `/bpy-api/v2` | v2 path prefix on `websiteSubdomain` (`""` = off) |
| `inactiveDays` | `0` | Hide players inactive in a mode for this many days from rankings (`0` = off; match `Ranking:InactiveDays`) |
| `modeScoreIdOffset` | `10000000000` | Offset added to TomYum Relax/Autopilot score ids |
