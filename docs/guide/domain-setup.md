# Your domain and Cloudflare

Do this before you run `setup.sh`. It takes about fifteen minutes, plus however long your registrar takes to
switch nameservers.

Everything below uses `example.com`. Use your own domain everywhere.

## 1. Put your domain on Cloudflare

1. Buy a domain from any registrar. Avoid the free ones (`.tk`, `.ml`, `.ga`, `.cf`, `.gq`): Cloudflare limits
   them, and they get taken back.
2. Sign up at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up) and choose **Add a domain**. Enter the
   bare domain (`example.com`, not `osu.example.com`). The **Free** plan is enough.
3. Cloudflare shows two nameservers. At your registrar, replace the domain's nameservers with those two. It takes
   from a few minutes to a day; Cloudflare emails you when the domain is active.

## 2. Choose how setup.sh gets in

Players reach your server through a **Cloudflare Tunnel**: `cloudflared`, running in the stack, keeps an outgoing
connection to Cloudflare, and Cloudflare sends your hostnames through it. Your machine needs no open web port.

Pick one:

### Let setup.sh make the tunnel (easiest)

Make an API token at **My Profile → API Tokens → Create Token → Create Custom Token** with these permissions:

- Account → **Cloudflare Tunnel** → Edit
- Zone → **Zone** → Read (for your domain)
- Zone → **DNS** → Edit (for your domain)

Copy the token and your **account id** (on your domain's overview page, bottom right). Then:

```bash
./setup.sh --domain example.com --cloudflare-api-token <token> --cloudflare-account <account id>
```

It makes a tunnel called `tomyum-example.com`, routes every hostname to the stack, and makes the DNS records.

### Make the tunnel yourself

1. In **Zero Trust → Networks → Tunnels**, create a tunnel of type **Cloudflared**.
2. Copy its token from the "Install connector" step. Don't run the install command it shows: the stack's
   `cloudflared` service is the connector.
3. On the tunnel's **Public hostnames** tab, add one row per hostname, each with the service **HTTP** and the URL
   `caddy:80`:

   `osu`, `c`, `ce`, `c1`, `c2`, `c3`, `c4`, `c5`, `c6`, `cho`, `a`, `b`, `assets`, `s`, `spectator`, `api`

   (each followed by `.example.com`). Cloudflare makes the DNS records for you.
4. Run:
   ```bash
   ./setup.sh --domain example.com --tunnel-token <token>
   ```

## 3. Cloudflare settings

In your domain's dashboard:

- **Network → WebSockets**: on (it is by default). osu!lazer's multiplayer needs it.
- **Network → IP Geolocation**: on. Cloudflare then sends each player's country, which TomYum shows as their flag.
- **SSL/TLS → Edge Certificates → Always Use HTTPS**: **off** if you want [old clients](/clients/old-clients).
  Builds from before late 2015 talk plain HTTP and don't follow redirects. The website still moves browsers to
  HTTPS on its own.
- **Caching**: leave the default. Don't add "Cache Everything" rules: the website and bancho answer each player
  differently.

Cloudflare's Free plan takes uploads up to **100 MB**, so that's the biggest beatmap set anyone can upload.

## 4. IRC (optional)

IRC is raw TCP, which the tunnel can't carry. If you want [IRC](/features/irc), add a DNS record by hand:

| Type | Name | Content | Proxy |
|---|---|---|---|
| `A` | `irc` | your machine's public IPv4 address | **DNS only** (grey cloud) |

and allow port 6667 in your machine's firewall. This shows your machine's address to anyone who looks it up. To
avoid that, run the [Gateway](/operations/gateway) on another machine.

## 5. Check it

Once `setup.sh` has finished:

```bash
curl -sI https://osu.example.com | head -1    # HTTP/2 200
curl -s https://c.example.com/ | head -c 100  # TomYum's bancho page
```

| You see | It means |
|---|---|
| Cloudflare error **1033** | The tunnel isn't connected. `docker compose logs cloudflared`. |
| Cloudflare error **502** | The tunnel works but Caddy or the service behind it doesn't answer. `docker compose ps`. |
| `Could not resolve host` | The DNS record isn't there (or hasn't spread yet). Check the tunnel's public hostnames. |

[Hostnames and Caddy](/guide/domains) explains what each hostname is for.

## Without the tunnel

You can run without `cloudflared`: proxied DNS records pointing at your machine, ports 80 and 443 open, and a
Caddy on the machine that ends HTTPS and passes everything to the stack's Caddy. The repository's previous docs
describe it step by step: [domain setup without a tunnel](https://github.com/somtum-fun/tomyum-docs/blob/d2fe6d2/docs/guide/domain-setup.md#_3b-with-proxied-records-and-an-origin-certificate).

If you do this, only let Cloudflare's addresses reach ports 80 and 443. The stack takes the player's address from
the `Cf-Connecting-Ip` header, so anyone who could reach your machine directly could send a fake one.
