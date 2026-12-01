# Backups

`deploy/production/backup.sh` backs up the whole server. Run it from cron every night:

```bash
crontab -e
```

```
30 4 * * * $HOME/TomYum-OSS/deploy/production/backup.sh
```

## What's in a backup

Each run makes a folder `~/backups/<date>_<time>/` with:

| File | What's in it |
|---|---|
| `databases.sql.gz` | Every database, in one dump: the website's (`osu`, `osu_chat`, `osu_mp` and the others) and TomYum's (`tomyum`) |
| `server-data.tar.gz` | TomYum's files: replays, screenshots, custom beatmaps |
| `osu-web-uploads.tar.gz`, `osu-web-storage.tar.gz` | The website's uploads (avatars, covers, osu!lazer replays) and its storage |
| `redis-data.tar.gz` | Redis: IRC passwords, link codes and other short-lived state |
| `config.tar.gz` | `.env`, `tomyum.env`, `osu-web.env`, `Caddyfile`, and your `docker-compose.override.yml` if you have one |
| `backup.log` | What happened |

The script checks the database dump finished (a dump that stopped early fails the backup). The search index isn't
backed up: it's rebuilt from the database.

Seven days are kept on the machine. Backups hold every account and your passwords, so the folders are readable by
you only. Keep any copies private too.

## Copies off the machine

A backup on the same machine doesn't help if the machine is lost. `backup.sh` also copies each run to Proton Drive
when an [rclone](https://rclone.org) remote called `proton` exists (30 days kept there, in `tomyum-backups/`). Set it
up once, on the machine:

```bash
sudo -v && curl -fsSL https://rclone.org/install.sh | sudo bash    # rclone 1.64 or newer
rclone config     # n (new remote) → name: proton → storage: protondrive → your Proton login
rclone lsd proton:    # check it works
```

Use a separate Proton account for the server's backups, so your own password isn't on the machine.

To use another storage provider, copy the backup folder there yourself after `backup.sh` (rclone supports most of
them), or edit the last lines of your copy of the script.

## Restoring

On a machine with TomYum checked out (a fresh one, or the same one after a disaster), from one backup folder:

```bash
cd ~/TomYum-OSS/deploy/production
tar xzf ~/backups/<run>/config.tar.gz            # puts back .env, tomyum.env, osu-web.env, Caddyfile

docker compose up -d db redis
sleep 20                                          # give MySQL time to start
gzip -dc ~/backups/<run>/databases.sql.gz \
  | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'

for v in server-data osu-web-uploads osu-web-storage redis-data; do
  docker run --rm -v tomyum_$v:/v -v ~/backups/<run>:/in alpine sh -c "cd /v && tar xzf /in/$v.tar.gz"
done

docker compose up -d
docker compose run --rm -T artisan es:index-documents --no-interaction </dev/null    # rebuild search
docker compose run --rm -T score-indexer queue pump-all </dev/null                   # rebuild the scores' index
```

On a fresh machine, build the images first (`docker compose --profile build build osu-web-build && docker compose
build`), and clone the website and spectator server next to TomYum as `setup.sh` would.

::: tip Test a restore
A backup you haven't restored is a guess. Once in a while, restore last night's backup on a spare machine (or with
`./setup.sh --local`) and log in.
:::
