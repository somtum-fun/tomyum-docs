# Growing your server

How many players one TomYum server takes, what runs out first, and what to change before you need more. The numbers
come from load tests with simulated players on TomYum 1.0 and 1.1. Bots are busier than people in most ways (they
chat and poll nonstop) and lighter in one (people submit scores in bursts when a map ends), so read them as "about".

## The short version

| Players online | What you need | What to watch |
|---|---|---|
| a few hundred | the [minimum](/guide/requirements): 4 vCPUs, 8 GB | nothing in particular |
| up to about 1,500 | 4 vCPUs, **16 GB**, MySQL given more memory (below) | MySQL's CPU when scores come in |
| more | a bigger machine first; then the databases on a machine of their own | score submission, then the website |

Running TomYum itself on several machines behind one address isn't supported in TomYum-OSS yet: see the
[roadmap](/reference/roadmap). Everything on this page works with the normal Docker Compose setup.

## What runs out first

**Score submission (MySQL).** About **37 scores a second** on a 4 vCPU machine shared with everything else, roughly
6,000 to 7,000 people playing at once. MySQL's CPU is what runs out: a score takes a few hundred small queries.

- Give MySQL more memory. In `docker-compose.override.yml`:

  ```yaml
  services:
    db:
      command: ["--max-connections=500", "--innodb-buffer-pool-size=4G"]
  ```

  About half of what the machine can spare is a good buffer pool. (The `command` replaces the one in
  `docker-compose.yml`, so keep `--max-connections`.)
- Then a machine with more vCPUs: MySQL grows up, not out, and 8 vCPUs should roughly double the rate.

**The website and osu!lazer's API.** About **320 requests a second** on 4 vCPUs, or about 700 lazer players in song
select at once. More vCPUs help directly.

**Bancho** (logins, chat, spectating, multiplayer) stays far below its limit at these sizes: 4,000 players logging
in at once took 13 seconds. The worst case is one channel where thousands of people talk at once, since every line
goes to everyone in it.

**Redis, Elasticsearch and the score processor** kept up in every test. Redis never used more than 5% of a core.

## When one machine isn't enough

In this order, stopping at the first that's enough:

1. **A bigger machine.** The simplest step by far, and the one that helps MySQL most.
2. **The databases on a machine of their own.** MySQL (and Redis and Elasticsearch, if you like) on a second machine
   on the same private network, the rest of the stack pointing at it. The stack expects them next to it, so every
   service that uses one needs its host changed in `docker-compose.override.yml` (`TOMYUM_DATABASE__HOST` for
   TomYum, `DB_HOST` for the website and the processors, and the same for Redis and Elasticsearch). Keep them on a
   private network only, with their passwords set.
3. **Files in [object storage](/operations/object-storage)**, so replays, screenshots and custom beatmaps don't all
   live on one disk, and backups get smaller.

::: tip Managed MySQL is slower for TomYum
A managed MySQL (Azure Database for MySQL, Amazon RDS) is fine in bulk, but each query takes far longer to come back
than from a MySQL on your own machine next to TomYum: in our test 0.72 ms against 0.06 ms, twelve times longer. TomYum
and the website send many small queries one after another, so with the same size managed MySQL, scores went from
37 to 27 a second and osu!lazer's API from 80 ms to 1.5 s. Choose managed MySQL for its backups and standby copy,
and give it more vCPUs than the machine it replaces.
:::

## Watching it

[Monitoring](/operations/monitoring) has the metrics to watch. The ones that tell you it's time to grow: MySQL's
CPU while scores come in, the time score submission takes, and the website's response time.
