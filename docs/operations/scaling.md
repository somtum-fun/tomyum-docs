# Growing your server

How many players one TomYum server takes, what runs out first, and what to add next: a bigger machine, a machine for
the background work, more TomYum nodes, copies of the website, MySQL on its own. The numbers come from load tests
with simulated players on Azure (TomYum 1.0 to 1.3). Bots chat and poll more than people, but people also browse the
website, so read the numbers as "about" and watch the signs below.

## The steps

Stop at the first that's enough.

| Step | What | Roughly good for |
|---|---|---|
| 0 | **One machine** with the whole stack (`setup.sh`, 4 vCPUs, 16 GB) | 2,000 to 3,000 osu!stable players online; about 700 osu!lazer players in song select or 300 website pages a second. The website runs out first. |
| 1 | **A bigger machine** (8 vCPUs) | about twice the website and osu!lazer load |
| 2 | **A workers machine** for search and the score queues | takes 1 to 1.5 cores of score work off the main machine |
| 3 | **More TomYum nodes** ([cluster mode](#cluster-mode)) | about 2,000 more osu!stable players per 2 vCPU node |
| 4 | **Copies of the website** on other machines | about 80 more osu!lazer requests a second per vCPU |
| 5 | **MySQL on its own machine** | when MySQL passes 1.5 cores, or score submission takes over 2 s |

## The signs

- **osu!stable players lag** (slow polls, late chat): a TomYum node is out of CPU. Add a node. A 2 vCPU node holds
  about 2,000 players in normal chat. The worst case is one channel where everyone talks every few seconds.
- **The website or osu!lazer is slow** (leaderboards, profiles): `php` uses every core on the main machine. A bigger
  machine, then website copies.
- **Scores take seconds to submit**: MySQL. Our test machine took about 35 scores a second, roughly 6,000 people
  each submitting a score every 3 minutes; a score costs MySQL a few hundred small queries. Give MySQL more memory
  (below), then move it to its own machine (step 5) before adding anything else for scores.
- **Queues lag** (the score processor's or indexer's queue stays for minutes): a workers machine (step 2).
- **osu!lazer spectating and multiplayer**: ppy's spectator server is one process on the main machine. 500 players
  connecting at once is fine; 1,000 at the very same moment runs its database connections dry.

Redis, IRC and the old clients' TCP bancho stay far below their limits: Redis never used more than 5% of a core.

## More memory for MySQL

Before anything else for scores, in `docker-compose.override.yml`:

```yaml
services:
  db:
    command: ["--max-connections=500", "--innodb-buffer-pool-size=4G"]
```

About half of what the machine can spare is a good buffer pool. (The `command` replaces the one in
`docker-compose.yml`, so keep `--max-connections`.)

## Cluster mode {id=cluster-mode}

From TomYum 1.3.0, several TomYum nodes can run behind one address. Each player's session lives on one node, the one
they logged in on; what the other nodes need to know (who's online where, chat, spectating, multiplayer rooms) goes
through Redis, and jobs that write shared tables run on one node at a time, the leader. If the leader stops, another
takes over within 30 seconds. With cluster mode off, nothing changes for a single server.

| Setting | Variable | Default | What |
|---|---|---|---|
| `Cluster:Enabled` | `TOMYUM_CLUSTER__ENABLED` | `false` | This node is one of several. Needs Redis: TomYum won't start without it. |
| `Cluster:NodeId` | `TOMYUM_CLUSTER__NODEID` | the machine name | The node's name, different on every node. |
| `Cluster:InternalUrl` | `TOMYUM_CLUSTER__INTERNALURL` | none | Where the other nodes reach this one on your private network, e.g. `http://node-2:8080`. |

Every node needs the same files, so put replays, screenshots and custom beatmaps in
[object storage](/operations/object-storage) first: [Garage](/operations/object-storage#garage-on-your-own-machine)
on your own machine works well.

### Setting up the machines

TomYum-OSS has a tool for this: [`deploy/cluster`](https://github.com/somtum-fun/TomYum-OSS/tree/main/deploy/cluster)
(`tomyum-cluster`). It works on any cloud's machines over ssh, joins them with WireGuard, and puts them behind
Cloudflare (a tunnel, DNS records, or a Cloudflare Load Balancer). Its README has the details.

```sh
cd deploy/cluster && cp cluster.example.ini cluster.ini   # list your machines; one is the main one
./tomyum-cluster mesh            # WireGuard between them
./tomyum-cluster main            # the main machine joins the cluster (once)
./tomyum-cluster workers         # step 2: the machine with role = workers
./tomyum-cluster add node-2      # step 3: a new node
./tomyum-cluster deploy          # a new TomYum everywhere, one node at a time
./tomyum-cluster remove node-2   # its players log in again on another node
./tomyum-cluster status
```

What players notice: an update or a removed node costs that node's players one new login (10 to 15 seconds). A node
that dies costs its players up to about 14 seconds; everyone else doesn't notice.

Keep every machine in one region: every request reaches the one MySQL and Redis.

### Routing polls to their node

A request that reaches the wrong node is passed on to the right one, so any load balancer works. To save that hop,
send osu!stable's polls straight to their node: the session token starts with the node's name. With Caddy:

```caddyfile
@n1 header_regexp osu-token ^node-1~
handle @n1 { reverse_proxy 10.0.0.11:8080 }
@n2 header_regexp osu-token ^node-2~
handle @n2 { reverse_proxy 10.0.0.12:8080 }
handle { reverse_proxy 10.0.0.11:8080 10.0.0.12:8080 { lb_policy round_robin } }
```

`tomyum-cluster` sets this up for you.

### What stays on the main machine

The website (unless you copy it, step 4), ppy's spectator server, IRC and the old clients' TCP bancho (they serve
players on every node, but connect to the main machine's address), MySQL and Redis.

## Copies of the website

A copy of the website (its `php` and `nginx`) on another machine, added to the stack's Caddy with
`lb_policy least_conn`. With round robin, a smaller copy slows everyone down. Uploads (avatars, covers) need to be
on shared storage for every copy to see them.

## MySQL on its own machine

Every service finds MySQL as `db`. To move it: make the new MySQL in the same region on your private network, load a
[backup](/operations/backups) into it, point `db` at its address (an `extra_hosts: {db: <address>}` on each service in
`docker-compose.override.yml`, and the same on the nodes and the workers machine), restart, then stop the old one.
Keep `max_connections` at 500 or more.

::: tip Managed MySQL is slower for TomYum
A managed MySQL (Azure Database for MySQL, Amazon RDS) is fine in bulk, but each query takes far longer to come
back than from a MySQL on your own machine on the same private network: in our test 0.72 ms against 0.06 ms, twelve
times longer. TomYum and the website send many small queries one after another, so with the same size managed
MySQL, scores went from 37 to 27 a second and osu!lazer's API from 80 ms to 1.5 s. If you go managed: 4 vCPUs or
more, private access in the same zone as your machines, and a standby copy when downtime matters.
:::

## Kubernetes

Not needed for a handful of machines. When it's worth it, and what TomYum-OSS has for it:
[Kubernetes and k3s](/operations/kubernetes).

## More detail

How cluster mode works inside, and the load tests:
[docs/scaling.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/docs/scaling.md) and
[docs/scale-up.md](https://github.com/somtum-fun/TomYum-OSS/blob/main/docs/scale-up.md) in TomYum-OSS.
