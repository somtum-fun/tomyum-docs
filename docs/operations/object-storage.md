# Object storage

TomYum can keep a copy of its files in an object store: **replays**, **screenshots** and **custom beatmap sets and
their media**. The server always keeps its own folders (the `server-data` volume) as before; the store holds a copy:

- a file written on the server is uploaded in the background;
- a file the server's folders don't have (a new machine, a cleaned disk) is fetched from the store the first time
  something opens it;
- whether a file exists in the store is asked once and remembered for a minute;
- a store that's slow or down never fails a request (reads give up after 10 seconds and answer "not there") and
  never stops the server; uploads are retried.

It's off unless you configure a provider.

## Providers

| `kind` | For | Needs |
|---|---|---|
| `AwsS3`, `CloudflareR2`, `OvhS3` | Any S3-compatible store: AWS S3, Cloudflare R2, MinIO, Backblaze B2, Wasabi, OVH | `endpoint`, `bucket`, `region` (`auto` on R2), an access key and secret |
| `AzureBlob` | Azure Blob Storage (or Azurite) | `bucket` (the container), and a connection string, or `endpoint` + account name + key |
| `Local` | Another folder (a mounted network disk, say) | `bucket` (the folder) |

The S3-compatible kinds are the same provider: requests are path-style (`{endpoint}/{bucket}/{key}`) and signed with
AWS Signature V4. Create the bucket or container before turning storage on.

## Settings

In `tomyum.env` (or `config/tomyum.yaml`, see [`tomyum.yaml.example`](https://github.com/somtum-fun/TomYum-OSS/blob/main/config/tomyum.yaml.example)).
Keys and connection strings go in the environment, never in a file you commit.

### AWS S3

```sh
TOMYUM_STORAGE__ENABLED=true
TOMYUM_STORAGE__DEFAULTPROVIDERS__0=s3
TOMYUM_STORAGE__PROVIDERS__S3__KIND=AwsS3
TOMYUM_STORAGE__PROVIDERS__S3__ENDPOINT=https://s3.eu-central-1.amazonaws.com
TOMYUM_STORAGE__PROVIDERS__S3__REGION=eu-central-1
TOMYUM_STORAGE__PROVIDERS__S3__BUCKET=my-server-files
TOMYUM_STORAGE__PROVIDERS__S3__ACCESSKEY=...
TOMYUM_STORAGE__PROVIDERS__S3__SECRETKEY=...
```

### Cloudflare R2

```sh
TOMYUM_STORAGE__ENABLED=true
TOMYUM_STORAGE__DEFAULTPROVIDERS__0=r2
TOMYUM_STORAGE__PROVIDERS__R2__KIND=CloudflareR2
TOMYUM_STORAGE__PROVIDERS__R2__ENDPOINT=https://<account id>.r2.cloudflarestorage.com
TOMYUM_STORAGE__PROVIDERS__R2__REGION=auto
TOMYUM_STORAGE__PROVIDERS__R2__BUCKET=my-server-files
TOMYUM_STORAGE__PROVIDERS__R2__ACCESSKEY=...
TOMYUM_STORAGE__PROVIDERS__R2__SECRETKEY=...
```

Use the account's S3 API endpoint above, not a custom domain in front of the bucket.

### MinIO, Backblaze B2, Wasabi

The same as AWS S3 with their endpoint: `http://minio:9000`, `https://s3.<region>.backblazeb2.com`,
`https://s3.<region>.wasabisys.com`.

MinIO's free edition was archived in early 2026 and has no official images any more. If you already run it, it keeps
working; for a new store on your own machines, use Garage.

### Garage (on your own machine)

[Garage](https://garagehq.deuxfleurs.fr) is a small S3-compatible store you run yourself: one more container, about
30 MB of memory. In our tests it was faster than MinIO and, with three machines, gave clear errors at once instead of
hanging when too many were down.

Add it to `docker-compose.override.yml`, next to the stack:

```yaml
services:
  garage:
    image: dxflrs/garage:v2.6.0
    restart: unless-stopped
    volumes:
      - ./garage.toml:/etc/garage.toml:ro
      - garage-meta:/var/lib/garage/meta
      - garage-data:/var/lib/garage/data
volumes:
  garage-meta:
  garage-data:
```

No `ports:`: TomYum reaches it over the stack's own network, and it should never be open to the internet.

```toml
# garage.toml (chmod 600)
metadata_dir = "/var/lib/garage/meta"
data_dir = "/var/lib/garage/data"
db_engine = "lmdb"
replication_factor = 1
rpc_bind_addr = "[::]:3901"
rpc_public_addr = "127.0.0.1:3901"
rpc_secret = "<openssl rand -hex 32>"

[s3_api]
s3_region = "garage"
api_bind_addr = "[::]:3900"
root_domain = ".s3.garage"
```

Start it, then once:

```sh
G="docker compose exec -T garage /garage"
$G layout assign -z dc1 -c 100G $($G node id -q | cut -d@ -f1)
$G layout apply --version 1
$G key create tomyum            # prints the key id (GK...) and the secret
$G bucket create tomyum
$G bucket allow --read --write --owner tomyum --key tomyum
```

And in `tomyum.env`:

```ini
TOMYUM_STORAGE__PROVIDERS__GARAGE__KIND=AwsS3
TOMYUM_STORAGE__PROVIDERS__GARAGE__ENDPOINT=http://garage:3900
TOMYUM_STORAGE__PROVIDERS__GARAGE__REGION=garage
TOMYUM_STORAGE__PROVIDERS__GARAGE__BUCKET=tomyum
TOMYUM_STORAGE__PROVIDERS__GARAGE__ACCESSKEY=GK...
TOMYUM_STORAGE__PROVIDERS__GARAGE__SECRETKEY=...
TOMYUM_STORAGE__DEFAULTPROVIDERS__0=garage
```

Garage's data is in two plain volumes: stop the container for a consistent copy, or copy the bucket out with
`rclone sync`. On the same machine as TomYum it doesn't protect against losing that machine, so keep your
[backups](/operations/backups).

### Azure Blob Storage

```sh
TOMYUM_STORAGE__ENABLED=true
TOMYUM_STORAGE__DEFAULTPROVIDERS__0=azure
TOMYUM_STORAGE__PROVIDERS__AZURE__KIND=AzureBlob
TOMYUM_STORAGE__PROVIDERS__AZURE__BUCKET=my-container
# Either a connection string (with an account key or a SAS):
TOMYUM_STORAGE__PROVIDERS__AZURE__CONNECTIONSTRING=DefaultEndpointsProtocol=https;AccountName=...;AccountKey=...;EndpointSuffix=core.windows.net
# or the endpoint with the account name and key:
# TOMYUM_STORAGE__PROVIDERS__AZURE__ENDPOINT=https://<account>.blob.core.windows.net
# TOMYUM_STORAGE__PROVIDERS__AZURE__ACCESSKEY=<account name>
# TOMYUM_STORAGE__PROVIDERS__AZURE__SECRETKEY=<account key>
```

### Per asset type

`DEFAULTPROVIDERS` applies to every asset type; a route picks others for one type (`Replay`, `Screenshot`,
`BeatmapSet`, `BeatmapMedia`): it's written to every provider in `WRITETO` and read from `READFROM` (the first of
`WRITETO` when unset).

```sh
TOMYUM_STORAGE__ROUTES__Replay__WRITETO__0=r2
TOMYUM_STORAGE__ROUTES__Replay__WRITETO__1=azure
TOMYUM_STORAGE__ROUTES__Replay__READFROM=r2
```

## A server that already has files

When storage is turned on, the replays, screenshots and custom beatmap files already on disk that the store doesn't
have are uploaded once in the background, with the progress in the log every 5,000 files. A Redis marker naming the
stores keeps later starts from checking every file again; add or change a provider and it runs again for that store.
