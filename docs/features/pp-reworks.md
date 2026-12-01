# pp and pp reworks

## Where pp comes from

| Plays | Calculator |
|---|---|
| Vanilla (no Relax or Autopilot), osu!stable and osu!lazer | ppy's own, `ppy.osu.Game.Rulesets.*`. TomYum uses it in the game, and ppy's score processor uses the same version for the website, so the two numbers match. |
| Relax and Autopilot | ppy's calculator by default. Optionally [akatsuki-pp-rs](https://github.com/osuAkatsuki/akatsuki-pp-rs) (Akatsuki's Relax formula), through the `pp-sidecar` (below). |
| [Custom rulesets](/features/custom-rulesets) | Pla-ra. |

Only ranked and approved maps give pp.

Relax and Autopilot have their own leaderboards and rankings, so a Relax play's pp never mixes with vanilla pp.
If you'd rather Relax and Autopilot plays get the same pp a vanilla play would, set `Performance:VanillaPp` to
`relax`, `autopilot`, or both (`TOMYUM_PERFORMANCE__VANILLAPP=relax,autopilot`).

## Akatsuki's pp for Relax and Autopilot

The production stack doesn't include the `pp-sidecar`. To use it, add it with a `docker-compose.override.yml` next
to `docker-compose.yml` in `deploy/production` (Docker Compose reads both):

```yaml
services:
  pp-sidecar:
    build:
      context: ../../sidecars/pp-sidecar
    restart: unless-stopped
  server:
    environment:
      TOMYUM_PERFORMANCE__ROUTES__0__MODES__0: vanilla
      TOMYUM_PERFORMANCE__ROUTES__0__BACKEND: official
      TOMYUM_PERFORMANCE__ROUTES__1__MODES__0: relax
      TOMYUM_PERFORMANCE__ROUTES__1__MODES__1: autopilot
      TOMYUM_PERFORMANCE__ROUTES__1__BACKEND: akatsuki
      TOMYUM_PERFORMANCE__BACKENDS__akatsuki__TYPE: http
      TOMYUM_PERFORMANCE__BACKENDS__akatsuki__URL: http://pp-sidecar:9000/pp
      TOMYUM_PERFORMANCE__BACKENDS__akatsuki__TIMEOUTMS: "2000"
      TOMYUM_PERFORMANCE__BACKENDS__akatsuki__FALLBACK: official
```

```bash
docker compose up -d --build pp-sidecar server
```

Then start a pp rework of Relax and Autopilot (below), so older scores get the new pp too.

How routing works:

- Each route lists modes and the backend that works out their pp. The first route that matches wins; modes no
  route matches use `Performance:Default` (`official`).
- A mode can be a group (`vanilla`, `relax`, `autopilot`, `all`), a short name (`rx!catch`) or a number (0 to 11).
- `fallback: official` uses ppy's calculator while the sidecar is down. Without a fallback, a score that comes in
  while it's down gets 0 pp.
- TomYum refuses to start if a route names a backend that isn't defined, so a typo can't quietly give everyone 0 pp.

## pp reworks

A pp rework works out every score's pp again in some modes. Start one in **Admin panel → pp rework** (choose the
modes and write why), or let the pp updater start it after an update.

While it runs:

- Its modes are paused: their ranks and in-game pp don't change, and the website's rankings show the numbers from
  before.
- New scores in those modes wait for their pp.
- Every passed score is worked out again, a batch at a time. It carries on after a restart.
- Every page on the website shows a banner with the modes, the reason and the progress.

When it's done, everything switches over at once: new pp, each player's best per map, everyone's totals. Vanilla
modes then wait for ppy's score processor to redo the website's copies, and the rankings go live again. Cancelling
keeps the old pp.

## Keeping the pp libraries up to date

[`deploy/pp-updater`](https://github.com/somtum-fun/TomYum-OSS/tree/main/deploy/pp-updater) is a small service that
runs on the machine itself (it drives Docker, so no container needs Docker's socket). Every 6 hours, or when staff
press **Check now**, it compares the versions in use with the newest ones. **Admin panel → pp rework → pp libraries**
shows both, and **Update** asks it to:

- **Vanilla**: move ppy's score processor and TomYum's ppy packages to the newest version, check TomYum builds,
  restart both, then start a rework of the vanilla modes.
- **Relax and Autopilot**: update akatsuki-pp-rs, rebuild and restart the `pp-sidecar`, then start a rework of
  Relax and Autopilot. This needs the `pp-sidecar` added as above.

If a build fails, the versions are put back and the running containers are left alone. The error shows in the panel.
It commits the new versions in your checkout but doesn't push them.

To install it, set `ExecStart` in the service file to your checkout's `updater.py`, then:

```bash
sudo cp deploy/pp-updater/tomyum-pp-updater.service /etc/systemd/system/
sudo systemctl enable --now tomyum-pp-updater
sudo python3 deploy/pp-updater/updater.py check     # one check by hand
```

## From the command line

`tools/RecalcPp` works out pp again for TomYum's stored best scores, outside a rework. It reads the same `TOMYUM_*`
settings as the server, so point them at your database first:

```bash
dotnet run --project tools/RecalcPp -- --dry-run   # work it out, save nothing
dotnet run --project tools/RecalcPp                # save
dotnet run --project tools/RecalcPp -- --mode 0    # osu! only
```

For a live server, prefer a rework from the admin panel: it pauses the rankings while it runs.
