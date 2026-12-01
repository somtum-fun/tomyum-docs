# Moving from bancho.py

`tools/ImportBanchoPy` moves a bancho.py server onto TomYum and its website. It works with
[bancho.py](https://github.com/osuAkatsuki/bancho.py), [bancho.py-ex](https://github.com/osu-NoLimits/bancho.py-ex),
[kawata.py](https://github.com/kawatapw/kawata.py) and forks of them. It reads the old database's tables to tell
which one it is.

## What your players keep

- **Their ids, names and passwords.** Nobody has to reset a password: bancho.py and osu-web store passwords the
  same way.
- **Their scores, with the same ids**, so replays and old links keep working.
- **Friends, blocks, favourites, medals, restrictions** and staff roles (bancho.py's privileges become the
  website's groups: nominators, NAT, moderators, admins and so on).
- **Their known computers**, so nobody is asked to verify a PC they already played on.

Not moved: offline mail, login IPs, donation records, screenshots, API keys and open map requests.

pp is always worked out again: bancho.py's pp came from another calculator, so the import ends with a
[pp rework](/features/pp-reworks) of every mode. Rankings pause until it's done.

## The steps

1. **Install TomYum** with [Production setup](/guide/production), start it once (so it makes its tables and
   BanchoBot), then **stop** it: `docker compose stop server`. A running server would announce every imported
   score.
2. **Check BanchoBot's id.** bancho.py's bot is user 1; TomYum's is 3. On most bancho.py servers the owner is
   user 3. Either give the bot id 2 before TomYum's first start (`TOMYUM_BANCHO__BOTUSERID=2` in `tomyum.env`
   and `BANCHO_BOT_USER_ID=2` in `osu-web.env`), or move that player with `--remap 3=<free id>`.
3. **Load the old database** into the new MySQL as its own database (for example `bpy_import`), and copy
   bancho.py's `.data/` folder (at least `osr/` and `osz/`) somewhere the containers can read.
4. **Look at the plan**, then **import**. The tool runs inside a one-off `server` container, which already has the
   settings and the network:
   ```bash
   run              # prints what it would import, and anything in the way (clashing names, ids, emails)
   run --apply      # imports; about a minute per 50,000 scores
   ```
5. **Start TomYum** again and start the pp rework: `run --rework --server-url http://server:8080`.
6. **Bring the media over** (avatars, banners, clans, me! pages) with the website's
   `tomyum:import-bpy-media` command, and the old server's own medals with `tomyum:custom-medals-import`.

The tool's [README](https://github.com/somtum-fun/TomYum-OSS/blob/main/tools/ImportBanchoPy/README.md) has the
exact commands for each step (including the `run` helper), every option, and what to check afterwards. Read it
before you start, and take a [backup](/operations/backups) of the new server first.

::: tip Try it on a copy first
Run the import on a test machine with a copy of the dump. `run` without `--apply` changes nothing, so you can
fix clashing names or ids before the real move.
:::
