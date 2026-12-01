# Multiplayer and tournaments

Multiplayer works as on osu!: the lobby, rooms, teams, ScoreV2, and the host's `!mp` commands. osu!lazer's
multiplayer and playlists run on the spectator server. Match history shows on the website for both clients.

## Referees

A referee runs a tournament match from its chat channel, without playing in it.

`!mp make <name>` makes a tournament room. Unlike a normal room, it stays open when everyone leaves, until a referee
types `!mp close`. Its referees run it from the room's `#mp_<id>` channel, in the game or over [IRC](/features/irc),
with osu!'s referee commands:

| Command | What it does |
|---|---|
| `!mp settings` | Shows the room's state: map, mods, players, teams |
| `!mp set <teammode> [scoremode] [size]` | Team and score mode, and the number of slots |
| `!mp size <n>` | The number of slots |
| `!mp map <id> [mode]` | Changes the map |
| `!mp mods <mods>` | Sets the mods (`!mp mods HD HR`, or `freemod`) |
| `!mp team <player> <red\|blue>`, `!mp move <player> <slot>` | Moves a player |
| `!mp lock`, `!mp unlock` | Stops players from changing slots or teams |
| `!mp name <name>`, `!mp password [password]` | Renames the room, sets or clears its password |
| `!mp host <player>`, `!mp clearhost` | Gives or takes the host |
| `!mp invite <player>`, `!mp kick <player>` | Invites or removes a player |
| `!mp ban <player>`, `!mp unban <player>` | Keeps a player out of the room |
| `!mp timer [seconds]`, `!mp aborttimer` | A countdown in the room's chat |
| `!mp start [seconds]`, `!mp abort` | Starts the match (now, or after a countdown), or aborts it |
| `!mp addref <player>`, `!mp removeref <player>`, `!mp listrefs` | Manages the referees |
| `!mp close` | Closes the room |

Referees can be any account, online or not.

## The tournament client

The tournament client shows every player of a match side by side, for streams.

### osu!lazer

lazer's tournament client is the game started with `--tournament`. It reads its server from the same settings as
the game, so a lazer install pointed at your server works as a tournament client with nothing else to set up.

### osu!stable

osu!stable's tournament client (a build whose version ends in `tourney`) logs in once per window, all with the same
account. TomYum treats those windows as extra sessions: they don't replace the player's own game, aren't listed
online, and get no channels or login announcement. Each window follows its match and spectates its player.

Only these accounts can follow a match with it:

- staff (moderators, administrators, developers),
- the Tournament Committee (the website's `tc` group),
- the room's own host and players.

Restricted accounts never can, and windows following a match never get the room's password.

::: warning The windows ignore -devserver
osu!stable starts the tournament windows by itself, without the `-devserver` option the player used. They connect
to osu!'s servers, not yours, unless something on the player's computer sends them to yours.
:::

Until there's a fix in the client, players can redirect osu!'s addresses to yours with a proxy on their own computer,
such as [Fiddler Classic](https://www.telerik.com/fiddler/fiddler-classic):

1. **Tools → Options → HTTPS**: tick *Capture HTTPS CONNECTs* and *Decrypt HTTPS traffic*, and trust Fiddler's
   certificate when Windows asks.
2. **Rules → Customize Rules**. In `OnBeforeRequest`, add (with your domain instead of `example.com`):
   ```js
   if (oSession.RequestMethod != "CONNECT") {
       var h = oSession.hostname.ToLower();
       if (h == "ppy.sh" || h.EndsWith(".ppy.sh")) {
           // c.ppy.sh -> c.example.com, osu.ppy.sh -> osu.example.com, ...
           var newHost = h.Substring(0, h.Length - 6) + "example.com";
           oSession.utilCreateResponseAndBypassServer();
           oSession.oResponse.headers.HTTPResponseCode = 307;
           oSession.oResponse.headers.HTTPResponseStatus = "307 Temporary Redirect";
           oSession.oResponse["Location"] = "https://" + newHost + oSession.PathAndQuery;
           oSession.oResponse["Cache-Control"] = "no-cache";
       }
   }
   ```
3. With Fiddler running, start `osu!.exe` (with `tournament.cfg` in its folder) **without** `-devserver`, and log in
   with an account on your server.

::: danger Tell your players what this does
While the rule is on, everything on their computer that goes to ppy.sh goes to your server, osu!'s website in their
browser included, and Fiddler can read all of their HTTPS traffic. They should only run it for the tournament,
close Fiddler afterwards, and remove its certificate when they're done (**Tools → Options → HTTPS → Actions → Reset
All Certificates**). Discord may take the traffic for a hacked account: tell them not to change account settings or
buy anything on Discord while Fiddler is open.
:::
