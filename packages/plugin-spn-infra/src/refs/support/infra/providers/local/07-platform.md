<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/10-providers/local/07-platform.md",
        "seen": "37e4bcda"
      }
    ]
  }
}
-->

# Platform — the container group from the pinned declaration

**Source of truth:** the foundation's `docs/04-capabilities/02-support/05-infra/10-providers/local/07-platform.md`. Read this as the restatement; that node governs.

**Each level's storage is a MinIO of its own, in its own compose project, and a local bucket is the cloud name without `{env}`.** The platform's `spn-dmo` project stands `spn-dmo-minio` with `spn-dmo-s3-static`, `spn-dmo-s3-static-private` and `spn-dmo-s3-app`, and a space's project, such as `spn-dmo-sas`, stands `spn-dmo-sas-minio` with `spn-dmo-sas-s3-app`. A clean reset of local storage stands every bucket empty, and nothing migrates.

**`spnutils infra platform up <spc>` stands the platform's container group from the pinned declaration.** Nothing about it is a separate local model: the layer reads the same manifests the cloud layer reads, and the driver executes compose trees where the cloud runs the engine.

## What it stands

**The engines of every resource world, at the same versions the cloud runs.** A world stands its own instance, so a platform and a space bound beside it hold separate engines rather than sharing one ([resources](../../resources.md)). Each family takes a world-marked hostname and a port from the five hundred the platform declares, which [`04-addressing.md`](04-addressing.md) states.

**Each installed module's local rendering.** A module package carries its own renderings and the tooling carries none: `src/local/` holds one `docker-compose.yml` and what it mounts, applied by `docker compose` with a `.env` the tooling writes (`RULE.SUPPORT.INFRA.078` · MUST · skill:spn-infra/implement). The tooling parses neither rendering and names no product on either side.

**A module with no local form is not a defect.** It ships cloud only, and the local stand-up warns by name and continues.

**The tenancy fixtures**, which stand here and are removed whole at platform down.

## The shared level runs here too

**`infra platform up <spc>` realizes the platform's shared level once, beside its environment.** The cloud stands one shared level per workload; a machine has no workload split, so one local shared level serves the local environment.

- **Static pair:** the platform's MinIO above, through the machine ingress.
- **Database:** a declared `resources.shared.database` is a database of its own, `shared`, on the platform's Postgres — no new port, no new container. An environment that declares no database leaves it nowhere to stand, and `platform up`, its plan and `infra validate` each name the skip.
- **`apps.shared` and `modules.shared`** run on the platform's own ports, each declared on its row by the same parts as an environment app's ([addressing](04-addressing.md)); a shared module's `src/local` rendering runs as an environment module's does.
- **Shared facts compose into the environment's settings as globals**, so an env file cites `${DMO_SHARED_…}` locally exactly as in the cloud.
- **The pipeline is simulated as at the organization** ([organization](06-organization.md)): `infra artifacts deploy` into the shared or the environment's local pair with its release pointer, an app's local deploy that resolves, verifies, migrates and starts, each site at its own `lc-` host through the ingress (from its checkout, or from the pair with `--serve`), and a `source` app resolved from the local registry first.

## What it fully realizes, and what it does not

**Everything stateful is realized fully** — the same engines at the same versions, the same schemas and roles, and the same list of configuration keys. So a missing key is found on your machine rather than in a pipeline ([modules](../../modules.md)).

**There is no orchestrator, and that is a decision rather than a shortfall.** A deployment is derived, so no manifest exists for a local cluster to validate. What it would buy is already zero, and what it costs is the machine's memory and a slower loop.

## Coming down

**`platform up` also registers every stored route with the ingress** — each `~/.saasplane/state/infra/platforms/{org}/{spc}/routes/{host}.json` the local edge provider kept — so a rebuilt machine serves every tenant it served before (`RULE.SUPPORT.INFRA.106` · MUST · skill:spn-infra/implement).

**A teardown removes what the platform owns and refuses its data.** Destroying a stateful resource is a separate act, named separately and confirmed separately (`RULE.SUPPORT.INFRA.024` · MUST · skill:spn-infra/implement). That rule holds on a laptop for the same reason it holds in an account: the habit is what carries.

**Estate caution holds here too.** `up` and `down` each take exactly one of `--plan` or `--apply`, with no default, and `tofu apply` or `tofu destroy` is never hand-run.
