# Kubernetes and k3s

TomYum's production setup is Docker Compose on one machine, and that's what we recommend. This page is about when
Kubernetes (or k3s, a small Kubernetes) is worth it instead, and what TomYum-OSS has for it.

## Should you? {id=should-you}

Stay on **Docker Compose** while:

- one machine (or one for the game and one for the databases) is enough ([Growing your server](/operations/scaling));
- one or two people look after the server;
- you'd like to be able to read every moving part in an evening.

Kubernetes becomes worth it when you want any of:

- machines replaced or added without a person (autoscaling, spot machines);
- many machines, several regions, or several people deploying to it;
- the rest of your tooling is already Kubernetes (monitoring, secrets, deploys).

What it costs you: another system to learn and keep updated, about half a GB of memory per machine for k3s itself,
an image registry, and secrets kept in Kubernetes. MySQL is best kept on a plain machine either way (see the note on
[managed MySQL](/operations/scaling#when-one-machine-isn-t-enough)).

## What's in TomYum-OSS {id=whats-there}

- [`deploy/k8s/tomyum.yaml`](https://github.com/somtum-fun/TomYum-OSS/blob/main/deploy/k8s/tomyum.yaml): starter
  manifests for TomYum (namespace, settings, secrets, Redis, MySQL, the server and its services). They're a
  readable starting point, **not** a production setup: one TomYum replica, no resource limits, and MySQL and Redis
  as simple in-cluster placeholders.
- [`deploy/k3s/README.md`](https://github.com/somtum-fun/TomYum-OSS/blob/main/deploy/k3s/README.md): what's
  different on k3s (its built-in Traefik, storage and load balancer).

The website, ppy's services and the rest of the production stack have no manifests yet: Docker Compose is the
supported way to run them.

TomYum's settings work the same as anywhere: environment variables (`TOMYUM_<Section>__<Key>`) from a ConfigMap
and a Secret. Production loads no development settings, so set `TOMYUM_DATABASE__ENABLED=true` and the database
settings, or TomYum runs with its state in memory. All the settings are in the
[configuration reference](/reference/configuration). Files go to [object storage](/operations/object-storage)
rather than a volume.

Running several TomYum replicas behind one address isn't supported yet: keep `replicas: 1`. It's on the
[roadmap](/reference/roadmap).

## Trying it on k3s {id=trying-it}

```sh
# From the repository's root: build TomYum's image
docker build -f deploy/docker/Dockerfile --build-arg PROJECT=src/TomYum.Server/TomYum.Server.csproj -t tomyum/server:dev .

# Give it to k3s (no registry needed on one machine)
docker save tomyum/server:dev | sudo k3s ctr images import -

# Edit the settings and secrets in the file first, then:
kubectl apply -f deploy/k8s/tomyum.yaml
```
