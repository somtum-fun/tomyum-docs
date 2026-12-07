# Roadmap

TomYum is at **1.5.0** (7 December 2026) and follows [Semantic Versioning](https://semver.org): a minor version adds
things without breaking your settings; a major version may change them, and the changelog says how.

What changed in each version is in the [changelog](https://github.com/somtum-fun/TomYum-OSS/blob/main/CHANGELOG.md).
The detailed checklist lives next to the code: [docs/ROADMAP.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/docs/ROADMAP.md).

## Next

- [x] **Several TomYum nodes behind one address** ([cluster mode](/operations/scaling#cluster-mode): 1.3.0, working
      across nodes in the game from 1.4.0), with `tomyum-cluster` and [one-script joins](/operations/scaling#join) for
      plain machines and a Kubernetes manifest for TomYum.
- [ ] Kubernetes manifests for the rest of the stack (the website, ppy's services), tried on a real cluster.
- [ ] Less of somtum.fun's own choices in the core: welcome texts, store, maintenance texts and ticket categories as
      settings or plugins.

## Versions so far

| Version | Date | Highlights |
|---|---|---|
| `1.5.0` | 2026-12-07 | `ppy.osu.Game` `2026.1204.0` pp update; AI-generated beatmap detection and BN/NAT handling; Relax/Autopilot `BoardPp` and `rankChange`; `tomyum.stable-spectate` 0.2.1 cluster/live-frame fixes; `PerformanceIndexes` and security/proxy/IRC/Pla-ra hardening; `deploy/cluster` `images`/`rework` commands; Redis DB 1 cache isolation. |
| `1.4.0` | 2026-12-01 | Cluster mode works across nodes in the game: channels, spectating, multiplayer, presence (1.3.0 clusters should update); [a new node joins with one script](/operations/scaling#join); the Kubernetes manifest starts as shipped (tried on k3s, three nodes); a `PlayerLogoutEvent` for plugins; an idle-session fix. |
| `1.3.0` | 2026-12-01 | [Cluster mode](/operations/scaling#cluster-mode): several TomYum nodes behind one address, sharing who's online and private messages through Redis; `tomyum-cluster` to set up the machines; TomYum on Kubernetes as a set of nodes. |
| `1.2.0` | 2026-12-01 | Plugins can end a player's session and see their client's version; plugin routes recognise osu!lazer players; every sign-up from the game goes to TomYum; clearer new-device messages. |
| `1.1.0` | 2026-12-01 | [Custom medals](/features/custom-medals); [object storage](/operations/object-storage) (S3, R2, MinIO, B2, Wasabi, OVH, Azure Blob); an [update check](/guide/updating#hearing-about-new-versions) that tells you about new releases; the `plara` service in the production stack; mod filters for plugins; fixes. |
| `1.0.0` | 2026-12-01 | Tournament referees (`!mp make` and osu!'s referee commands, in the game and over IRC); limits under load and abuse; score submission about 3x faster under load; background jobs that survive faults; impossible score values refused, pp never NaN; a size cap on the `.osu` cache. SemVer from here. |
| `0.9.0` | 2026-11-23 | Pla-ra pp for custom rulesets; beatmaps stored whole, with a sync of newly ranked maps; beatmap mirrors in the admin panel, with failover; the rankings' inactivity rule in the admin panel; Redis and Elasticsearch passwords. |
| `0.7.1` | 2026-11-01 | Logins and scores that survive Redis timeouts; ppy's rulesets 2026.1026.0; security updates. |
| `0.7.0` | 2026-10-28 | osu!lazer Relax and Autopilot plays count like osu!stable's; pp history; converts' star ratings on the website. |
| `0.6.0` | 2026-10-25 | A much bigger plugin API; custom osu!lazer rulesets from rulesets.info. |
| `0.5.5` | 2026-10-14 | Security fixes: who can follow a match from the tournament client, wrong-password lockouts, trusted proxy headers. |
| `0.5.0` | 2026-10-12 | The first stable release: every old client from 2008 to 2015, the bancho.py importer, a security review. |
| `0.3.0` | 2026-10-03 | Old clients, Relax and Autopilot with Akatsuki's pp, pp reworks, the watchdog, metrics. |
| `0.2.0` | 2026-10-01 | osu!lazer and the website, staff panels, IRC, bot accounts, nominators, support tickets. |
| `0.1.0` | 2026-07-07 | The `.osu` cache, the pp sidecar, database migrations, the plugin host. |
