# Bot accounts

Chat bots work as they do on osu!: an account in the **Chat Bots** group that talks over [IRC](/features/irc), in the
same channels and private messages as the game, the website and osu!lazer.

## Making one

Administrators and developers: **Staff panel → Bots → Make a bot**. Give it a name and an owner (a player; you by
default), and optionally a website password and a line about what it does. The panel shows the bot's IRC password
once, and its website password if it made one.

The bot gets the `bot` group (the website shows it as a bot), a placeholder email nobody reads, its owner's country,
and an IRC password.

## What a bot can do

| | |
|---|---|
| Connect over IRC (`irc.example.com:6667`, nick = its name with `_` for spaces, password = its IRC password) | Yes |
| Sign in to the website (join a team, post in the forum) | Yes. New sign-ins are confirmed with a code sent to its **owner's** email. |
| Log in to osu!stable or osu!lazer | No. The game refuses it: "Bot accounts can't log in to the game. Connect over IRC instead." |
| Submit scores | No |

## Managing one

The owner (from the user menu: **My bots**), administrators and developers can open a bot's page to:

- see, reset or set its IRC password (8 to 50 characters, no spaces),
- rename it (no monthly limit; the old name stays in its history),
- change its avatar, profile banner and me! page,
- set its website password and what it does.

Administrators and developers can also change its owner. Every change goes in the staff log.

BanchoBot is the server's own and isn't managed here. Its id (3 by default, as on osu!) and name are settings:
`TOMYUM_BANCHO__BOTUSERID` and `TOMYUM_BANCHO__BOTNAME` in `tomyum.env`. Set them before the first start; the
website's `BANCHO_BOT_USER_ID` must match.

## Bots with an API client

The website lets an API client owned by a bot account act as that bot (the `delegate` scope with client credentials),
as osu! does for chat bots. That's how a bot can send chat messages through the API instead of IRC.
