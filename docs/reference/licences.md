# Licences and credits

## TomYum

TomYum-OSS is under the **MIT licence**: use it, change it and run it for anything, as long as you keep the copyright
notice. See [LICENSE](https://github.com/somtum-fun/TomYum-OSS/blob/main/LICENSE).

Copyright © 2026 blueskychan-dev, somtum.fun and sundeiii.

## The other parts of a server

| Part | Licence |
|---|---|
| [osu-web](https://github.com/ppy/osu-web) and [osu-web-tomyum](https://github.com/somtum-fun/osu-web-tomyum) | AGPL-3.0. If you change the website and run it publicly, you must offer your players its source. |
| [osu-server-spectator](https://github.com/ppy/osu-server-spectator), [tomyum-spectator](https://github.com/somtum-fun/tomyum-spectator) | MIT |
| ppy's score processor, score indexer, notification server | MIT (check each repository) |
| [Pla-ra](https://github.com/somtum-fun/plara) | MIT |
| [akatsuki-pp-rs](https://github.com/osuAkatsuki/akatsuki-pp-rs), used by the optional `pp-sidecar` | MIT |

## Bundled packages

The server image ships about 150 NuGet packages, mostly MIT or Apache-2.0, many through ppy's `osu.Game` and
`osu.Framework`. They're listed with their licences in
[docs/third-party-packages.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/docs/third-party-packages.md).

Two to know about:

- **ppy.osu.Game.Resources** (osu!'s sounds, textures and fonts) is under CC BY-NC 4.0, non-commercial. TomYum never
  shows or serves them, but the file is in the image. If your server makes money, check this with ppy, or keep the
  package out of what you ship.
- **LGPL** packages (OpenTabletDriver, TagLibSharp) come in through `osu.Framework`.

Code and data from others, with their notices: [THIRD-PARTY-NOTICES.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/THIRD-PARTY-NOTICES.md).
Players' countries, when Cloudflare doesn't give one, come from [DB-IP](https://db-ip.com)'s free database (CC BY 4.0),
downloaded when the server runs.

## osu! itself

TomYum is a fan project, not affiliated with or endorsed by ppy Pty Ltd. "osu!" and "ppy" are ppy's trademarks: run
your server under your own name and branding. ppy's game resources have [their own licence](https://github.com/ppy/osu-resources).

## Credits

TomYum is heavily inspired by [bancho.py](https://github.com/osuAkatsuki/bancho.py), and learned from:

- [BanchoNET](https://github.com/NovemoG/BanchoNET) and [Sunrise](https://github.com/SunriseCommunity/Sunrise), osu!stable
  servers in C#;
- [g0v0-server](https://github.com/GooGuTeam/g0v0-server), an osu!lazer server;
- [osuTitanic](https://github.com/osuTitanic) and Lekuruu's [chio](https://github.com/Lekuruu/chio.py) and
  [osz2-go](https://github.com/Lekuruu/osz2-go), for old clients and `.osz2` packages;
- [rosu-pp](https://github.com/MaxOhn/rosu-pp) and [akatsuki-pp-rs](https://github.com/osuAkatsuki/akatsuki-pp-rs), for pp;
- ppy's own open-source [osu!](https://github.com/ppy/osu), [osu-web](https://github.com/ppy/osu-web) and
  [osu-server-spectator](https://github.com/ppy/osu-server-spectator).

Thanks to everyone who plays on, tests and reports bugs on somtum.fun.
