# What you need

## For a public server

| What | Notes |
|---|---|
| **A Linux machine** | A VM or a dedicated server. 4 vCPUs and 8 GB of memory hold a few hundred daily players. `setup.sh` warns below 6 GB of memory: the website's build and Elasticsearch need it. |
| **About 40 GB of free disk** | The images and databases take about 25 GB to start with. Replays, screenshots and the database grow from there. `deploy.sh` keeps Docker's build cache to 20 GB. |
| **Docker Engine 27 or newer** | Install Docker's own packages ([docs.docker.com/engine/install](https://docs.docker.com/engine/install/)). Older engines can't mount the website's key file into the other services. |
| **Docker Compose 2.26 or newer** | The `docker-compose-plugin` package (`docker compose version` to check). |
| **git and openssl** | `setup.sh` clones the website and makes passwords with them. |
| **A domain** | The game uses many subdomains of it: `osu.`, `c.`, `a.` and more. See [Hostnames and Caddy](/guide/domains). |
| **A Cloudflare account** | The free plan is enough. The server is reached through a Cloudflare Tunnel, so your machine needs no open web ports. See [Your domain and Cloudflare](/guide/domain-setup). |

You don't install MySQL, Redis or Elasticsearch yourself: they come with the compose file (MySQL 8.4,
Redis 7, Elasticsearch 7.17).

### How far one machine goes

From load tests with simulated players on TomYum 1.0 (bots are busier than people, so read these as "about"):

- A **4 vCPU / 16 GB** machine took about **1,500 players online**.
- What runs out first is **MySQL, when scores come in**: about 37 scores a second on that machine. More memory for
  MySQL (`innodb_buffer_pool_size`, about half of what it has) and more vCPUs help most.
- Next is the **website and osu!lazer's API**: about 320 requests a second on 4 vCPUs.
- Bancho itself (logins, chat, spectating) and Redis stay far below their limits.

Running TomYum on several machines isn't supported yet ([roadmap](/reference/roadmap)): grow the one machine first.
[Growing your server](/operations/scaling) has what to change, in order.

### Nice to have

- An **osu! API v1 key** ([osu.ppy.sh/home/account/edit#legacy-api](https://osu.ppy.sh/home/account/edit#legacy-api)).
  Beatmap lookups work without one, through mirrors, but some details (object counts, genre, language) come
  from osu!'s API.
- An **osu! API v2 OAuth application** ([osu.ppy.sh/home/account/edit#oauth](https://osu.ppy.sh/home/account/edit#oauth)):
  beatmap descriptions and nominators on your website.
- A **mail server** (SMTP) for the website: sign-up checks, password resets, [support tickets](/features/tickets).
- A **Discord bot token**, if you want the [watchdog](/operations/monitoring) to send you alerts.

## For trying it on your computer

[Try it on your computer](/guide/local-testing) runs TomYum alone. It needs:

- the **.NET 10 SDK** ([dot.net](https://dot.net)),
- **Docker** (Docker Desktop on Windows and macOS) for MySQL and Redis,
- **git**.

If you want the whole stack (website included) on your computer, run the production setup with
`./setup.sh --local`. Give Docker at least 6 GB of memory for that.

## For working on TomYum's code

The .NET 10 SDK (the exact version is pinned in `global.json`), plus MySQL and Redis for the integration
tests. [Building and testing](/develop/project-structure) has the details.
