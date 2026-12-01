# Gateway (raw TCP)

Two things a TomYum server can offer are raw TCP rather than web traffic:

- **IRC** on port 6667 ([Chat, IRC and commands](/features/irc)),
- **bancho over TCP** on ports 13380 to 13384, for osu! builds up to mid-2013 ([old clients](/clients/old-clients)).

Cloudflare's tunnel only carries web traffic, so whatever takes those connections shows its real address. If that's
your main server, an attack on port 6667 takes your whole server down.

**TomYum.Gateway** runs those ports on a separate, cheap machine instead. It accepts the connections and carries each
one to your main server over HTTPS, through Cloudflare. If it's attacked, only IRC and the oldest clients go down,
and your main server's address stays private.

## Your two options

| | On the main server | Gateway on its own machine |
|---|---|---|
| What runs | TomYum's own IRC and TCP bancho | The gateway there; TomYum's own listeners off |
| DNS records (**DNS only**, grey cloud) | `irc.` and `server.` → the main server | `irc.` and `server.` → the gateway machine |
| If those ports are attacked | The whole server is hit | Only IRC and old clients go down |

### On the main server

IRC is already open on port 6667. For TCP bancho, in `deploy/production/.env`:

```ini
TCP_BANCHO=true
TCP_BANCHO_BIND=0.0.0.0     # without it, the ports only listen on 127.0.0.1
```

`docker compose up -d`, and allow TCP 13380 to 13384 (and 6667) in the firewall.

### Gateway on its own machine

The gateway and TomYum share a secret, `GATEWAY_KEY`. With it, TomYum trusts the player's address the gateway passes
on, and uses it for logins, countries and limits instead of the gateway's own.

1. **On the main server**: set `GATEWAY_KEY` in `deploy/production/.env` (make one with `openssl rand -hex 32`), keep
   `TCP_BANCHO=false`, and `docker compose up -d`. To hand IRC to the gateway too, set `TOMYUM_IRC__ENABLED=false` in
   `tomyum.env`, and remove the `6667` port from the `server` service with a `docker-compose.override.yml`.
2. **On the gateway machine** (Docker installed, TomYum-OSS cloned):
   ```bash
   cd TomYum-OSS/deploy/gateway
   cp gateway.env.example gateway.env    # set your domain and the same key
   docker compose up -d --build
   ```
3. **DNS**: point `server.example.com` and `irc.example.com` at the gateway machine, **DNS only**. Open TCP 13381 and
   6667 there. Nothing else is exposed (its health check is on `127.0.0.1:8081`).
4. **Cloudflare**: all old-client traffic now comes from the gateway's one address. Add a WAF skip rule (rate limiting,
   bot fight mode) for that address on `c.example.com`, so Cloudflare doesn't block it.

Without the key, TomYum ignores the address header and refuses the gateway's connections.

## Gateway settings

In `gateway.env` (`TOMYUM_GATEWAY__...`):

| Setting | Default | |
|---|---|---|
| `DOMAIN` | required | Your main server's domain |
| `KEY` | required | The shared secret |
| `UPSTREAM` | `https://c.<domain>` | Where the main server is |
| `MAXCONNECTIONSPERIP` | `8` | Connections at once from one address, per service |
| `BANCHO__ENABLED`, `BANCHO__PORTS__0` | `true`, `13381` | Add more ports with `BANCHO__PORTS__1=13382` and so on |
| `IRC__ENABLED`, `IRC__PORT` | `false`, `6667` | The example file turns IRC on. Turn it off if TomYum keeps IRC. |
