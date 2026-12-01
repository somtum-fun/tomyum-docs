# Kubernetes and k3s

TomYum's production setup is Docker Compose, on one machine or, with [cluster mode](/operations/scaling#cluster-mode),
on a few. That's what we recommend. This page is about when Kubernetes (or k3s, a small Kubernetes) is worth it
instead, and what TomYum-OSS has for it.

## Should you? {id=should-you}

Stay on **Docker Compose** (with `tomyum-cluster` when you need more nodes) while:

- you have up to about five machines and one or two people looking after them;
- a dead machine can wait for a person (its players are back on the other nodes in seconds anyway);
- you'd like to be able to read every moving part in an evening.

Kubernetes becomes worth it when you want any of:

- machines replaced or added without a person (autoscaling, spot machines);
- many machines, several regions, or several people deploying to it;
- the rest of your tooling is already Kubernetes (monitoring, secrets, deploys).

What it costs you: another system to learn and keep updated, about half a GB of memory per machine for k3s itself,
an image registry, slower recovery from a dead machine unless you tune it, and secrets kept in Kubernetes. MySQL is
best kept on a plain machine either way (see the note on
[managed MySQL](/operations/scaling#mysql-on-its-own-machine)).

## What's in TomYum-OSS {id=whats-there}

- [`deploy/k8s/tomyum.yaml`](https://github.com/somtum-fun/TomYum-OSS/blob/main/deploy/k8s/tomyum.yaml): TomYum as
  a cluster of nodes. A StatefulSet (two pods to start with) gives every pod a stable name, which is its
  `Cluster:NodeId`; a headless Service (`tomyum-nodes`) gives it the address the others reach it on
  (`Cluster:InternalUrl`); the `tomyum-server` Service is for your load balancer. It has settings, secrets and
  resource requests, and from 1.4.0 it starts as shipped once MySQL and Redis are filled in:
  - the first start may take up to 5 minutes (it sets up the database) before Kubernetes counts it as stuck;
  - nodes go on different machines where they can, so a dead machine takes one node's players, not several;
  - shared files ([object storage](/operations/object-storage)), the website's accounts, and a LoadBalancer for IRC
    are there as commented lines to fill in.
- [`deploy/k3s/README.md`](https://github.com/somtum-fun/TomYum-OSS/blob/main/deploy/k3s/README.md): what's
  different on k3s (its built-in Traefik, storage and load balancer).

It's **TomYum only**: MySQL and Redis are yours to provide (keep them in the same region as the pods), and the
website, ppy's services and the rest of the stack have no manifests yet, so Docker Compose is the supported way to
run them. The manifest is a starting point. It was tested on k3s with three nodes: when a node crashed, another
became the leader in about 25 seconds (2 when it was stopped normally), and when a machine was switched off its players
were told to reconnect while the others weren't affected.

TomYum's settings work the same as anywhere: environment variables (`TOMYUM_<Section>__<Key>`) from a ConfigMap and
a Secret. Production loads no development settings, so set `TOMYUM_DATABASE__ENABLED=true` and the database
settings, or TomYum runs with its state in memory. All the settings are in the
[configuration reference](/reference/configuration). Files go to [object storage](/operations/object-storage), not a
volume.

## Trying it on k3s {id=trying-it}

```sh
# From the repository's root: build TomYum's image
docker build -f deploy/docker/Dockerfile --build-arg PROJECT=src/TomYum.Server/TomYum.Server.csproj -t tomyum/server:dev .

# Give it to k3s (no registry needed on one machine)
docker save tomyum/server:dev | sudo k3s ctr images import -

# Fill in MySQL and Redis (and, if you want them, the commented storage lines) first, then:
kubectl apply -f deploy/k8s/tomyum.yaml

# More nodes later:
kubectl -n tomyum scale statefulset tomyum-server --replicas=3
```

One node on its own also works: `replicas: 1` and `TOMYUM_CLUSTER__ENABLED` set to `false`.
