# Plugin reference

Everything here is in `TomYum.Plugins.Abstractions`, the only project a plugin references. The source has a doc comment
on every member: [src/TomYum.Plugins.Abstractions](https://github.com/somtum-fun/TomYum-OSS/tree/main/src/TomYum.Plugins.Abstractions).
Start with [Writing a plugin](/develop/plugins).

## IPlugin

```csharp
public interface IPlugin
{
    PluginManifest Manifest { get; }   // Id, Name, Version, Authors, Description
    Task InitializeAsync(IPluginContext context, CancellationToken cancellationToken = default);
    Task ShutdownAsync(CancellationToken cancellationToken = default);
}
```

Register everything in `InitializeAsync`, and dispose of all of it in `ShutdownAsync`.

## IPluginContext

| Member | What it's for |
|---|---|
| `Config` | Your settings, from `Plugins:<your id>`. `Get<T>(key, default)`, or `Bind<TOptions>()` for the whole section. |
| `Logger` | `Info`, `Warn`, `Error(message, exception)`, tagged with your plugin's id. |
| `Commands` | `Register(name, description, handler)` adds a `!` command; the handler returns the reply (or `null`). Another overload takes `CommandOptions`: `RequiredGroups` (website groups that may use it; owners and developers always can), `Usage` and `Hidden` for `!help`. |
| `Events` | `Subscribe<TEvent>(handler)`. See the events below. |
| `Http` | `Map(method, pattern, handler, requireAuth, subdomain)` serves a route. With no `subdomain`, the route answers on every host, so check the `Host` header yourself if it should only answer on one. Paths under `/_admin` and `/_gateway` are TomYum's. The handler's request has `AuthenticatedUserId` when the caller is logged in: an osu!stable session, or an osu!lazer player's login (`Authorization: Bearer`, checked by TomYum). With `requireAuth`, other callers are refused. |
| `GetHostService<T>()` | A view of the server (below), or `null` when the server doesn't have what it needs. |
| `PublishHostService<T>(service)` | Offers a service of yours to other plugins (they get it with `GetHostService<T>()`). It can't replace TomYum's own (the host services below that every plugin gets). |
| `State` | A key/value store with expiry (`GetAsync`, `SetAsync(key, value, ttl)`, `RemoveAsync`), separate for each plugin. Redis when the server has it, memory otherwise. |
| `Scheduler` | `Every(interval, handler)` runs recurring work, at least a second apart and never overlapping itself. A handler that throws is logged and runs again next time. |
| `Data` | A raw database connection (`OpenConnectionAsync`), for **trusted** plugins only. `null` otherwise. |

## Events

Subscribe with `context.Events.Subscribe<TEvent>((e, ct) => ...)`. The main fields of each are below; some have more.

**From the game, as it happens**

| Event | When | Main fields |
|---|---|---|
| `PlayerLoginEvent` | A player logged in to osu!stable | `UserId`, `Username`, `CountryIso` |
| `PlayerLogoutEvent` | An osu!stable or IRC session ended (once, after it left the online list; from 1.4.0) | `UserId`, `Username`, `Reason`: `logout` (the client logged out), `timeout` (it stopped polling or its connection dropped), `kicked` (ended by the server: a plugin, staff) or `relog` (the same account logged in again) |
| `PlayerLoginRefusedEvent` | An osu!stable login was refused | `Username`, `Held` (true when only for now: maintenance, a device to verify) |
| `ChatMessageEvent` | A player sent a message in the game | `SenderUserId`, `SenderUsername`, `Channel` (null for a private message), `Text` |
| `ActionChangedEvent` | A player's status changed (idle, playing...) | `UserId`, `Action`, `BeatmapMd5`, `BeatmapId`, `Mods`, `GameMode` |
| `SpectateFrameEvent` | A bundle of spectator frames from a watched player | `HostUserId`, `RawFrame` |
| `ScoreSubmittingEvent` | An osu!stable score is about to be stored. **Can be refused**: `Veto(reason)`, or `Veto(reason, playerMessage)` to tell the player. | the score, map and player |
| `ScoreSubmittedEvent` | An osu!stable score was stored (failed plays too) | `ScoreId`, `UserId`, `BeatmapId`, `BeatmapSetId`, `GameMode`, `Mods`, `Accuracy`, `TotalScore`, `MaxCombo`, `Misses`, `Grade`, `Pp`, `Passed`, `ClientVersion` |
| `ChatRecordedEvent` | A message was recorded anywhere: game, IRC, website, osu!lazer, or a plugin | `Channel`, `SenderId`, `Sender`, `Text`, `RecipientId`, `Origin` |
| `ServerErrorEvent` | TomYum logged an error (each kind at most once a minute) | `Category`, `Message`, `Exception`, `Suppressed` |

**From the website's records, a few seconds after they're stored** (in order, from what's new after TomYum started)

| Event | When | Main fields |
|---|---|---|
| `ScoreProcessedEvent` | A score has its pp: osu!stable plays once copied to the website, osu!lazer plays once ppy's score processor is done | `WebsiteScoreId`, `UserId`, `BeatmapId`, `RulesetId`, `Pp`, `Rank`, `Accuracy`, `TotalScore`, `MaxCombo`, `Passed`, `Ranked`, `IsLazer` |
| `MedalAwardedEvent` | A player earned a medal (custom ones too) | `UserId`, `AchievementId`, `Name` |
| `UserRegisteredEvent` | A new account | `UserId`, `Username`, `Country` |
| `BeatmapStatusChangedEvent` | A set's status changed: by staff, by nominators, or automatically | `BeatmapSetId`, `Status`, `ActorId`, `Automatic` |
| `ReportFiledEvent` | A player was reported | `ReporterId`, `TargetUserId`, `Reason`, `Comments` |
| `StaffLogEvent` | An entry in the staff log | `Action`, `ActorId`, `TargetId`, `Summary`, `Result` |

**From the server**

| Event | When | Main fields |
|---|---|---|
| `UpdateAvailableEvent` | A newer TomYum release is out (the [update check](/guide/updating#hearing-about-new-versions)), once per release | `CurrentVersion`, `LatestVersion`, `Url`, `IsSecurity`, `PublishedAt` |

**Between plugins**

| Event | What it's for |
|---|---|
| `StaffAlertEvent` | Something staff should look at, raised by a plugin (say, a play that looks wrong): who found it, the player, a headline, the reasons and a severity from 0 to 100. Another plugin (a Discord bot, for example) shows it to staff. |

## Host services

Get them with `context.GetHostService<T>()`.

| Service | What it does |
|---|---|
| `IHostPlayerView` | Who's online on osu!stable, with what they're doing, their map and mods, and their client: `ClientVersion` (the version it logged in with) and `ClientKind` (`legacy` for builds from before 2016, `stable` for later ones). |
| `IHostPlayerControl` | `EndSessionAsync(userId, reason, refuseSameBuild)` ends an osu!stable player's session. With `refuseSameBuild` (the default), that account's logins on the same client version are refused for an hour with `reason` as the login error, while another build gets in at once. Use it only for clients whose version changes with every release. `false` when the player isn't online. |
| `IHostOnlineCounts` | Players online by client (osu!stable, IRC, osu!lazer) and open multiplayer rooms. |
| `IHostMessenger` | Sends a BanchoBot message, or a notification, to an online osu!stable player. |
| `IHostSpectating` | Has BanchoBot spectate an osu!stable player, so their game streams frames (`SpectateFrameEvent`) without anyone watching. `BotName` is the bot's name. |
| `IHostBeatmaps` | A beatmap by id or MD5 (fetched when unknown), and its cached `.osu` file. |
| `IHostPerformance` | pp with the server's own calculators (as scores get it), full-combo pp at given accuracies, and star ratings with mods. |
| `IRulesetRegistry` | The custom osu!lazer rulesets turned on (id 10 and up, slug, name, pinned version and SHA-256), and any ruleset's name. |

**Trusted plugins only** (others get `null`):

| Service | What it does |
|---|---|
| `IHostCommands` | `RunAsAsync(userId, "!silence peppy 10m spam")` runs a BanchoBot command as that account, with its permission checks and staff log; `RunAsBotAsync(line)` runs one as BanchoBot. It never gets around permissions. |
| `IHostAccounts` | An account: name, country, website groups, restricted, silenced until, supporter until, bot. |
| `IHostChat` | `PostAsync(channel, asUserId, text, originTag)` says something in a channel as a player (unless they're restricted or silenced). `ChatRecordedEvent` carries your `originTag`, so a relay can skip its own messages. |
| `IHostReplays` | A complete `.osr` replay by website score id or TomYum score id. |

## Loading rules

- **Compiled**: `plugins/<Name>/<Name>.dll` (a folder named like the DLL, without a `plugin.json`), or a DLL straight in
  `plugins/`. Each loads into its own unloadable `AssemblyLoadContext`.
- **Loose source**: a folder with `plugin.json` (`id`, `name`, `version`, `authors`, `description`, `entryPoint`) and
  `.cs` files, compiled with Roslyn when TomYum starts. Off when `Plugins:AllowLooseSource` is `false`.
- A plugin that throws while starting is logged and skipped.
- Command names must be unique: a plugin can't take one of TomYum's own, or another plugin's.
