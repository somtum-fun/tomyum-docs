# Installing plugins

Plugins add features to TomYum without changing its code: `!` commands, reactions to game events, HTTP pages. TomYum
loads them at startup from its `plugins` folder. A plugin that fails to start is logged and skipped: it never takes
the server down.

Writing your own? See [Writing a plugin](/develop/plugins).

## Installing one

The production image has no plugins in it. Mount each plugin's folder at `/app/plugins/<name>` with a
`docker-compose.override.yml` next to `docker-compose.yml` in `deploy/production`. For example, the metrics plugin that
comes with TomYum:

```yaml
services:
  server:
    volumes:
      - ../../plugins/tomyum-metrics:/app/plugins/tomyum-metrics:ro
```

```bash
docker compose up -d server
docker compose logs server | grep plugin
```

```
plugin loaded: tomyum.metrics v1.0.0 by ...
plugin host: 1 plugin(s) active from /app/plugins
```

`!plugins` to BanchoBot lists what's loaded. You can either restart TomYum (`docker compose restart server`) or hot-reload individual plugins without restarting the server (below).

A plugin comes in one of two shapes:

- **Compiled**: a `.dll`, placed as `plugins/<Name>/<Name>.dll` (the folder named like the DLL) or straight in
  `plugins/`.
- **Loose source**: a folder with `plugin.json` and `.cs` files, compiled when TomYum starts. These need
  `Plugins:AllowLooseSource`, which is on by default.

::: warning Don't build inside a plugin folder TomYum loads
Running `dotnet build` in a loose-source plugin's folder leaves `bin/` and `obj/` behind. Build a copy elsewhere if you
want to check it compiles.
:::

## Settings

A plugin's settings live under `Plugins:<plugin id>`. In production, put them in `tomyum.env`:

```ini
TOMYUM_PLUGINS__example.greet__reply=sawasdee
```

The plugin's id is in its `plugin.json` or its README. Plugin ids often contain dots; that's fine in an environment
variable name.

| Setting | Default | |
|---|---|---|
| `TOMYUM_PLUGINS__DIRECTORY` | `plugins` | Where plugins are loaded from |
| `TOMYUM_PLUGINS__ALLOWLOOSESOURCE` | `true` | `false`: only compiled plugins load |
| `TOMYUM_PLUGINS__TRUSTED__0`, `__1`, ... | none | Plugin ids allowed into the database (below) |

## Hot-reloading plugins (without restarting)

TomYum loads each plugin in its own collectible `AssemblyLoadContext` (loading DLLs and dependencies from memory streams so files on disk are not locked) and tracks every event subscription, chat command, and HTTP route registered by that plugin. This allows reloading, unloading, or loading individual plugins at runtime over the signed Admin API without dropping connected players:

| Endpoint | Effect |
|---|---|
| `GET /_admin/plugins` | Lists loaded plugins (`id`, `name`, `version`, `authors`, `description`, `trusted`, `source`, `loadedAt`) |
| `POST /_admin/plugins/{id}/reload` | Shuts down the plugin, tears down all tracked event/command/HTTP registrations, unloads its `AssemblyLoadContext`, and recompiles/reloads from its source path |
| `POST /_admin/plugins/{id}/unload` | Shuts down and unloads a plugin cleanly |
| `POST /_admin/plugins/load` | Body `{"source": "<name-in-plugins-dir>"}` — loads a new plugin from inside `Plugins:Directory` |
| `POST /_admin/plugins/reload-all` | Reloads all currently loaded plugins sequentially |

::: warning Caveats for hot-reload
- Always stop background loops, timers, and external sockets inside `ShutdownAsync` (or `Dispose`) so the old `AssemblyLoadContext` can be collected.
- Avoid holding cross-plugin object references across hot-reloads; if two plugins share a custom published service, reload the consumer after the provider (or use `reload-all`).
- For major server updates or shared dependency upgrades, a normal container restart is still recommended.
:::

## Trusted plugins

By default a plugin can only use what the plugin API offers: events, commands, non-core HTTP routes, and read-only views of
the server. Untrusted plugins cannot shadow core game/auth HTTP routes or overwrite host-owned services. A **trusted**
plugin also gets a direct database connection, and the services that act on accounts, chat, replays, sessions, or run
commands as a player.

Only trust plugins whose code you've read. List them by id:

```ini
TOMYUM_PLUGINS__TRUSTED__0=tomyum.metrics
TOMYUM_PLUGINS__TRUSTED__1=tomyum.stable-spectate
```

## Plugins to start with

| Plugin | What it does |
|---|---|
| `tomyum-metrics` (in TomYum-OSS's `plugins/`) | Prometheus metrics ([monitoring](/operations/monitoring#metrics-prometheus)) |
| `tomyum-stable-spectate` (in TomYum-OSS's `plugins/`) | osu!lazer players watching osu!stable players ([spectating](/features/spectating)) |
| [tomyum-bpy-api](https://github.com/somtum-fun/tomyum-bpy-api) | [bancho.py's public v1 and read-only v2 APIs](/reference/bpy-api) on TomYum's data, so tools, bots and server lists made for bancho.py keep working (on `api.example.com/{v1,v2}` and `osu.example.com/bpy-api/{v1,v2}`) |
| [tomyum-votes-plugins](https://github.com/somtum-fun/tomyum-votes-plugins) | Votes from osu-server-list.com, with a reward |
| [tomyum-example-plugins](https://github.com/somtum-fun/tomyum-example-plugins) | Three to learn from, with tests: `score-inspector` (staff look at a player's plays), `pp-cap` (alerts staff about plays over a pp line) and `replay-check` (checks new plays' replays) |
