# Writing a plugin

A plugin is a C# class that TomYum loads at startup. Through one object, `IPluginContext`, it can add `!` commands,
react to game events, serve HTTP routes and read the server's live state, without changing TomYum's code.

This page builds a small working plugin. The [plugin reference](/develop/plugin-reference) lists every event and
service.

## What you need

- The .NET 10 SDK, to try it on your computer.
- A TomYum to load it into: [Try it on your computer](/guide/local-testing) is enough.

A plugin only ever references `TomYum.Plugins.Abstractions`, never TomYum's other projects. That's what keeps
plugins working across TomYum updates.

## A plugin in two files

The quickest shape is **loose source**: a folder with a `plugin.json` and `.cs` files. TomYum compiles it when it
starts, so there's no build step.

This one answers `!greet` in the game and `GET /greet` over HTTP, with a greeting you can change in the settings.

`plugins/greet/plugin.json`:

```json
{
  "id": "example.greet",
  "name": "Greet",
  "version": "1.0.0",
  "authors": "Your name",
  "description": "Answers !greet in the game and GET /greet over HTTP.",
  "entryPoint": "GreetPlugin"
}
```

`plugins/greet/GreetPlugin.cs`:

```csharp
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using TomYum.Plugins.Abstractions;

public sealed class GreetPlugin : IPlugin
{
    private readonly List<IDisposable> registrations = new();

    public PluginManifest Manifest { get; } = new(
        Id: "example.greet",
        Name: "Greet",
        Version: "1.0.0",
        Authors: "Your name",
        Description: "Answers !greet in the game and GET /greet over HTTP.");

    public Task InitializeAsync(IPluginContext context, CancellationToken cancellationToken = default)
    {
        // Plugins:example.greet:reply in the config, "hello" when it isn't set.
        string reply = context.Config.Get("reply", "hello") ?? "hello";

        // !greet in the game (or over IRC).
        registrations.Add(context.Commands.Register("greet", "Says hello back.",
            (command, ct) => Task.FromResult<string?>($"{reply}, {command.InvokerUsername}!")));

        // GET /greet on any of the server's hosts.
        registrations.Add(context.Http.Map("GET", "/greet",
            (request, ct) => Task.FromResult(new PluginHttpResponse(200, "text/plain", Encoding.UTF8.GetBytes(reply)))));

        context.Logger.Info("ready");
        return Task.CompletedTask;
    }

    public Task ShutdownAsync(CancellationToken cancellationToken = default)
    {
        foreach (var registration in registrations)
            registration.Dispose();

        registrations.Clear();
        return Task.CompletedTask;
    }
}
```

The rules that matter:

- `id` in `plugin.json` must match `Manifest.Id`. It's your plugin's identity and the name of its settings section.
  Keep it stable and unique (`yourname.something`).
- `entryPoint` is the class that implements `IPlugin`.
- Everything you register in `InitializeAsync` returns an `IDisposable`. Dispose all of it in `ShutdownAsync`, so the
  plugin can be unloaded cleanly.
- A command name can't be one of TomYum's own (`!ping` and `!help` are taken, for example). TomYum refuses the plugin
  with a message saying which.

## Try it

Start TomYum with the plugin folder and a setting:

```bash
TOMYUM_PLUGINS__DIRECTORY=$PWD/plugins \
TOMYUM_PLUGINS__example.greet__reply=sawasdee \
scripts/dev-server.sh
```

The log says:

```
plugin loaded: example.greet v1.0.0 by Your name
plugin host: 1 plugin(s) active from /.../plugins
```

```bash
curl http://127.0.0.1:5000/greet
```

```
sawasdee
```

In the game, `!greet` to BanchoBot answers `sawasdee, <your name>!`.

If the plugin fails to start, the log says why (`plugin example.greet failed to initialize; skipping`), followed by the
exception. A plugin that fails never takes the server down.

## Reacting to events

Subscribe to an event in `InitializeAsync` and keep the subscription to dispose later:

```csharp
registrations.Add(context.Events.Subscribe<ScoreSubmittedEvent>((score, ct) =>
{
    if (score.Passed && score.Pp >= 500)
        context.Logger.Info($"{score.UserId} just set a {score.Pp:F0}pp play on beatmap {score.BeatmapId}");

    return Task.CompletedTask;
}));
```

Some events can be refused. `ScoreSubmittingEvent` arrives before a score is stored; `Veto(reason)` refuses it, and
`Veto(reason, playerMessage)` also tells the player why, as an in-game notification.

## Reading the server's state

`GetHostService<T>()` gives you views of the server, or `null` when the server doesn't have what one needs:

```csharp
var online = context.GetHostService<IHostOnlineCounts>();
var players = context.GetHostService<IHostPlayerView>();
```

Some services are only for **trusted** plugins: direct database access, accounts, chat, replays, and running commands
as a player. Server owners trust a plugin by listing its id in `Plugins:Trusted`
([Installing plugins](/operations/plugins#trusted-plugins)). Everything else gets `null` from those.

## Settings, state and timers

- **Settings**: `context.Config.Get("key", defaultValue)` reads `Plugins:<your id>:key`; `context.Config.Bind<T>()`
  binds the whole section to a class of yours.
- **State**: `context.State` is a small key/value store with expiry, kept in Redis (or memory without Redis), and
  separate for each plugin. Use it for cooldowns and marks.
- **Timers**: `context.Scheduler.Every(TimeSpan.FromMinutes(5), handler)` runs work regularly, never overlapping
  itself. It stops when your plugin unloads.

## A compiled plugin

For anything bigger, a compiled plugin is easier to work on: your editor's tooling, unit tests, NuGet packages. Make a
class library that references only `TomYum.Plugins.Abstractions`, and ship `<Name>.dll` (with its own dependencies) in
`plugins/<Name>/`. [`plugins/examples/CompiledPlugin`](https://github.com/somtum-fun/TomYum-OSS/tree/main/plugins/examples/CompiledPlugin)
has the project file.

The [plugin template](https://github.com/somtum-fun/tomyum-plugin-template) has both shapes ready to copy, and
[tomyum-example-plugins](https://github.com/somtum-fun/tomyum-example-plugins) has three real plugins with tests.

## Putting it on a server

See [Installing plugins](/operations/plugins): mount the folder at `/app/plugins/<name>`, put the settings in
`tomyum.env`, restart TomYum.
