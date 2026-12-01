# Monitoring and alerts

## The watchdog

`deploy/production/watchdog.sh` checks your server every minute and sends you a Discord direct message when something
goes wrong, and another when it's fine again. It runs outside the containers, so it still works when TomYum is down.

When the whole machine is down it can't tell you anything, so pair it with an outside uptime monitor (any free one
that checks `https://osu.example.com`).

### Setting it up

1. Make a Discord bot (any [Discord application](https://discord.com/developers/applications) with a bot user), and
   invite it to a Discord server you're in. It only needs to send you DMs, so it needs no permissions.
2. Find your Discord user id: Discord settings → Advanced → Developer Mode on, then right-click your name → Copy
   User ID.
3. In `deploy/production/.env`:
   ```ini
   WATCHDOG_DISCORD_TOKEN=<the bot's token>
   WATCHDOG_DISCORD_USER=<your Discord user id>
   ```
   Without `WATCHDOG_DISCORD_USER`, the checks still run but no message is sent.
4. Check it reaches you:
   ```bash
   ./watchdog.sh --test       # sends a test DM
   ./watchdog.sh --status     # prints every check's reading, sends nothing
   ```
   Allow DMs from members of the Discord server you share with the bot.
5. Add it to cron (`crontab -e`):
   ```
   * * * * * $HOME/TomYum-OSS/deploy/production/watchdog.sh
   ```

Each message starts with your domain, so one person can follow several servers. `deploy.sh` pauses the checks while it
restarts things.

### What it checks

| Check | Alerts when | After |
|---|---|---|
| Website, bancho, osu!stable's `/web`, osu!lazer's servers | The public address doesn't answer as expected (through Cloudflare and the tunnel) | 2 checks in a row |
| Disk | `/` is 85% full or more. The message says how big Docker's build cache is, the usual culprit. | 3 checks |
| Memory | Less than 10% of memory is available. Names the three containers using the most. | 3 checks |
| CPU | The 5-minute load is over 2 per CPU. Names the three busiest containers. | 5 checks |
| Containers | A service isn't running, or its health check fails | 2 checks |
| Crashes | Docker restarted a container by itself. The message has its last log lines. | at once |
| Slow requests | 10 or more requests took over 3 seconds in the last five minutes. Names the slowest addresses. | 2 checks |

Connections that stay open on purpose (websockets, downloads, uploads) don't count as slow.

### Changing the limits

Put them in front of the command in the crontab line:

```
* * * * * WATCHDOG_DISK_PERCENT=90 $HOME/TomYum-OSS/deploy/production/watchdog.sh
```

| Variable | Default | Meaning |
|---|---|---|
| `WATCHDOG_DISK_PERCENT` | `85` | Disk use (%) that alerts |
| `WATCHDOG_MEMORY_PERCENT` | `10` | Available memory (%) below which it alerts |
| `WATCHDOG_LOAD_FACTOR` | `2` | 5-minute load per CPU above which it alerts |
| `WATCHDOG_SLOW_SECONDS` | `3` | How long a request takes to count as slow |
| `WATCHDOG_SLOW_COUNT` | `10` | Slow requests in five minutes that alert |
| `WATCHDOG_DIR` | `~/.tomyum-watchdog` | Where it remembers what it saw last |

## When the disk fills up

Docker's build cache is almost always what fills the disk, because every update builds images again. `deploy.sh`
keeps the 20 GB used most recently. To free space between updates:

```bash
docker builder prune -af --max-used-space 20GB
```

## Logs

```bash
docker compose logs -f server                 # TomYum
docker compose logs --tail 200 osu-web php    # the website
docker compose logs -f spectator              # osu!lazer's multiplayer and spectating
```

TomYum logs errors and warnings, and a line for each start (`TomYum 1.2.0 starting`). Every SQL statement is only
logged in `Development`.

## Metrics (Prometheus)

The `tomyum-metrics` plugin, in TomYum-OSS's `plugins/` folder, serves `GET /metrics` in Prometheus' format: players
online by client, logins, scores submitted, registered players, open multiplayer rooms, the version, and the
process's CPU and memory. It answers only on internal host names (`server:8080` inside Docker, `localhost`), never
on your public ones. Install it like any plugin ([Installing plugins](/operations/plugins)); for the lazer score and
registered-player numbers, also list it as trusted. Its
[README](https://github.com/somtum-fun/TomYum-OSS/tree/main/plugins/tomyum-metrics) has the details.
