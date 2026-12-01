# Chat, IRC and commands

Chat on a TomYum server is one conversation everywhere: a message in `#osu` from the game shows up on the website,
in osu!lazer and over IRC, and private messages follow the player wherever they're online.

## BanchoBot commands

Send `!help` to BanchoBot (or type it in a channel) for the commands you can use. Staff see more.

**For everyone**

| Command | What it does |
|---|---|
| `!help` | Lists the commands you can use |
| `!roll [max]` | A random number, 1 to 100 (or to `max`) |
| `!version` | The TomYum version the server runs, and its commit |
| `!report <player> <reason>` | Reports a player to staff |
| `!irc` | An IRC password, on servers without website accounts (below) |
| `/np` | Sent to BanchoBot: the map you're on, its status, and its pp from 95 to 100% |

**In a multiplayer room**

`!mp` with `start`, `abort`, `timer`, `host`, `kick`, `invite`, `map`, `mods` and more. Tournament referees get the
full set: see [Multiplayer and tournaments](/features/tournaments#referees).

**For nominators** (BNs, NAT)

| Command | What it does |
|---|---|
| `!map <rank\|love\|qualify\|unrank\|reset> [set\|map]` | Changes the status of the map from your last `/np`, the whole set or one difficulty |

**For staff**

| Command | What it does |
|---|---|
| `!restrict <player> <reason>`, `!unrestrict <player> <reason>` | Restricts a player (off leaderboards and rankings), or lifts it |
| `!silence <player> <10m\|1h\|1d\|1w> <reason>`, `!unsilence <player>` | Silences a player, or lifts it |
| `!alert <message>`, `!alertu <player> <message>` | A notification to everyone online, or to one player |
| `!alts <player>`, `!verify <player>` | Accounts that share a computer; lets an account through by hand |
| `!lock`, `!unlock` (or `!moderated on/off`) | In a channel: only staff can talk while it's locked |
| `!setpriv <player> <role>` | Gives a role (`player`, `supporter`, `mod`, `admin`, `dev`, `owner`) |
| `!stats` | The server's numbers: players online, memory, uptime |

Everything staff do is in the staff log on the website. [Plugins](/develop/plugins) can add their own commands.

## IRC

TomYum has an IRC server like osu!'s `irc.ppy.sh`. People can chat and run bots from any IRC client, in the same
channels and private messages as everyone else.

### Connecting

1. Get an IRC password: on the website, **account settings → Legacy API → IRC** makes one. (On a server without
   website accounts, send `!irc` to BanchoBot.)
2. In the IRC client:
   - server `irc.example.com`, port **6667**, no TLS,
   - nick: the username, with `_` instead of spaces,
   - server password: the IRC password from step 1.
3. `/join #osu`, or message a player or BanchoBot as in the game.

One session per player: while someone is in the game, IRC refuses them, and logging in to the game ends their IRC
session. Restricted players can't use IRC, and silences apply as in the game.

### Making it reachable

IRC is raw TCP, which Cloudflare's tunnel doesn't carry. The production compose file opens port 6667 on your machine
(`IRC_PORT` in `.env` changes it). For players elsewhere, pick one:

- **Open the port** and point a DNS record for `irc.example.com` at your machine, **DNS only** (grey cloud). This
  shows your machine's address.
- **Run the [Gateway](/operations/gateway)** on another small machine and point `irc.example.com` there. It carries
  IRC to TomYum over HTTPS, so your main machine's address stays private.

### Settings

| Setting | Default | |
|---|---|---|
| `TOMYUM_IRC__ENABLED` | `true` | Turns the IRC server off |
| `TOMYUM_IRC__PORT` | `6667` | The port inside the container |
| `TOMYUM_IRC__SERVERNAME` | `irc.<your domain>` | The server's name in IRC replies |
| `TOMYUM_IRC__MAXCONNECTIONSPERADDRESS` | `16` | Connections one address may have open at once. Private addresses aren't limited. |
