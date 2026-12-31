<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/05-infra/01-shape.md",
        "seen": "73bd1ad6"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md",
        "seen": "84d07bb6"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/03-blueprints/01-layers.md",
        "seen": "f4953669"
      }
    ]
  }
}
-->

# Estate Shape — the words, the edge, the layers and the doors

**Source of truth:** the foundation's `02-constructs/02-support/05-infra/01-shape.md` for what the estate is, and `04-capabilities/01-devex/04-utils/01-spnutils/01-utils.md` with `04-capabilities/02-support/05-infra/03-blueprints/01-layers.md` for the commands that act on it. Read this as the restatement; the book governs. The realization is `spnutils infra …`.

## Four groups of facts, and none borrows from another

A declaration asks four different questions, and each has its own group of facts. **No group ever borrows a value from another** — a posture is never a resource, and a namespace is never a provider. That separation is what lets a check reject a wrong value in one field without reading the rest of the file.

| Group | Answers | Where the detail is |
| --- | --- | --- |
| **Vocabulary** | which values may I write here | the fixed lists below, and each enum in the manifest |
| **The edge** | which of these is mine to bring, and which appears on its own | *What a company brings* below |
| **Coordinates** | where does this sit, and what is it called | [`naming.md`](naming.md) — the codes and the grammar that joins them |
| **Providers** | who actually runs it | [`packages.md`](../packages.md) and the cloud entries in the manifest |

**Each is stable only because of the other three.** The fixed lists are closed because SaaS Plane publishes the code that creates each value — that is the edge. The names compose because the values are short and fixed — that is the vocabulary meeting the coordinates. And the coordinates stay portable because no provider's own spelling is allowed to become one — the edge again, keeping a provider's words out of the model.

## Most fields take one value from a fixed list

**A field that looks like free text usually is not.** A value outside its list is refused before anything runs.

**A fixed list is checked before anything is created**, so a misspelling costs a second rather than half an estate. It is also a promise: SaaS Plane publishes code for each value, so writing one is asking for something that already exists. **Adding a value is a register decision, never a setting somebody switches on.** Sizes are the exception, because the size catalog is open: the estate manifest ships the defaults as data, and an organization may change one or add its own.

**Never count the values in a list.** A list is read by the rule that defines it, not by how many values it holds today (`RULE.DEVEX.WORKSPACE.162` · MUST · check:doc-check), and each list is stated once with every other mention pointing at that statement (`RULE.DEVEX.WORKSPACE.165` · GUIDE). A sentence that says *the four postures* stops being true the day a fifth is ruled in.

### What a package is, and which rung a fact sits on

Two lists sit at the top of every declaration, because a declaration has to say two things about itself.

`SPInfraEstateType` says **what kind of package you are holding**, so a tool can pick the right rules before reading a field: `SUPPORT` is the shared baseline every estate reads, `ORGANIZATION` is one company with its providers, regions and billing, `PLATFORM` is one product and the environments it runs, and `MODULE` is an attachable thing. **A `MODULE` carries identity alone and no usage**, because the same module is used differently by every platform that attaches it — putting the usage inside would give one fact as many sources as it has users.

`SPInfraEstateScopeType` says **which rung a fact sits on** — `ORGANIZATION`, `PLATFORM`, `SHARED` (a product's shared level), `ENVIRONMENT`. Every fact in an estate belongs to exactly one, the coordinates are built from them, and the configuration plane spells its paths the same way, so a path says which rung it belongs to and nothing else.

### What an environment's row writes

An environment declares very little: its `setup`, `region` and `networkIndex`, then its `workload`, `size`, `hosting` and `deploy` trigger. `env` and the cloud's own region are computed at resolve and never declared.

**A size is machines alone, and the posture is safety** (`RULE.SUPPORT.INFRA.148` · MUST · skill:spn-infra/implement). A size is an open catalog code, not a closed list; the default catalog has seven, `XS` to `3XL`, one ladder that reads the same under `PROD` and `NP`; the posture adds the zones, replicas, backups and deletion protection. The environment's size is the default for everything it holds, and its nodes are raised to hold the biggest pod chosen. The organization owns what each size's machines are, in `providers.cloud.sizes` keyed by size code, and a platform only chooses among them.

**The row holds nothing for the web firewall** (`RULE.SUPPORT.INFRA.117` · MUST · skill:spn-infra/implement). The blueprint builds one on every cluster's public load balancer, as it builds the two gateways and the two load balancers. So an environment has nothing to choose, and no environment stands without one.

## What a company brings, and what is created for it

**An estate is built from the outside in.** At the outside is the company, which has already bought and signed for things no software can create for it: **somewhere to keep code, somewhere to run it, and a domain**. Just inside sits the declaration — a few short codes, written once, saying what the company is called, what its products are called, and what its running targets are called. From those codes, published code creates the estate, and the applications deploy on top.

**Nothing points backwards.** What the company brings becomes a provider binding and a set of codes; the fixed lists supply the values those codes may hold; the estate is created from them; the applications run on it. A rule that would need the estate to decide what the company brings is a rule in the wrong place.

## Layer nouns × commands

The layers are nouns; each takes `up · down · status`, and `--plan` on `up` or `down` is the plan. Start them in order, and a lower layer missing is the usual reason a higher one will not start. Locally, `infra platform up` and `down` each take `--space <code>` or `--module <code>`, never both, to act on that one group of the standing platform alone (`RULE.SUPPORT.INFRA.171` · MUST · skill:spn-infra/run); `platform status` takes neither. `down` with one names the apps that would lose it, and refuses a module an app still uses unless `--force`. The ground is a noun of its own, `infra ground up --cloud`, run once before any layer above it; it stands the state store, and `organization up --cloud` refuses by name while the store is absent. **A platform-scoped command names its platform first, as an argument** (`RULE.DEVEX.UTILS.072` · MUST · skill:spn-devex/build): `infra platform <verb> <spc>`, `infra environment <verb> <spc> <env>`, and the same for `config`, `show`, `logs tail`, `web` and `domain up|down`. No environment entry selects a platform. The organization layer takes none, because a repository has at most one organization.

| Noun | Commands | Locally | In the cloud |
| --- | --- | --- | --- |
| `organization` | up · down · status | the machine's trust bootstrap — the CA, its one trust prompt, the local resolver, the shared ingress, and the root door that `up` installs once so the resolver's files ask for nothing (`RULE.DEVEX.UTILS.073` · MUST · skill:spn-devex/build); `down --clean` keeps the CA and its trust, so the next `up` asks for nothing, and `up --reset-certs` replaces the CA on purpose | accounts, root guardrails, registry pairs, zones |
| `platform` | up · down · status — `<spc>` | the platform's container group — engines + each module's local rendering + every stored route registered with the ingress; converges org prerequisites in place | containers, workload accounts, policies, zone, instruments, each workload's shared level, the tenant edge and its route store |
| `environment` | up · down · status — `<spc> <env>`, **`--cloud` only** | **no local form exists** — the machine is one environment; targeting it locally is refused by name | network → resources → compute → engines (`CLUSTER` hosting) → each world's users and facts, in order |
| `app` | up · down — `<package>` | the app's derived converge — schemas, certificates and the ingress vhost for the package named; `down --clean` also removes its certificates | — (deploys ride the pipeline) |

**Every provisioning run names its mode, and there is no default** (`RULE.SUPPORT.INFRA.094` · MUST · skill:spn-infra/implement). `up` and `down` each take exactly one of `--plan` or `--apply`. A command that plans when you forget a flag is a command doing another command's job, and a default would decide the direction of the mistake for you.

Beside the layers: `logs tail <spc> [service]` · `show <spc>` (resolution per layer, incl. **PINNED @ version or a path**) · `console up|down|refresh <console> [spc] [env]` (a machine console, started when asked and stopped when told: `queue` is the one Kafka UI, `spnutils-queue-console`, showing every running world's broker as a cluster at its `{world}-queue-console` host, and `storage` says where the storage console answers) · `organization trust-ca [--force]` (trust the machine's own CA — what the local `organization up` does as part of its bootstrap) · `domain up <spc> <host>` and `domain down [host]` (register a host with the local proxy, `--app <kind code>`, needing no privilege and writing no `/etc/hosts` — what the local edge provider calls for every route, and what a test calls for its own `lc-test` domain) · the `config` commands (`set · get · list · export · import · diff · render · check` — the app plane only, never the ledger; `check <spc> <env> <code>` compares an app's key list with the cloud and prints no value) · `web deploy|rollback <spc> <env> <app>` (a built bundle copied to `public/webapps/{app}/releases/{hash}/` in the environment's static bucket, and a landed release back onto the route — no separate store) · `web configure <spc> <env> <app> --out <file>` (a web app's build values for one environment, as `VITE_*` lines, written before each web build so a bundle carries its environment) · `bases release <version> --repository <host/repository>` (the release's stack base and runtime base, pushed to the organization's base repository by the estate's bases workflow) · `domain read-zone <code> <file>` and `check-zone <code> <file> --name-server <host>` (moving a domain's DNS to the estate before the registrar is switched; both read the zone exported from the DNS host and reach no account, `read-zone` listing the records the declaration lacks or holds with other values, `check-zone` asking a nameserver of the zone the estate stood for every record) · `ground up --cloud --plan|--apply [--approve]` (the ground, cloud only: the plan prints the checks, the state store it would stand and the mail groups it would make or correct; the apply stands the store, then makes the missing groups, aliases and settings through your own sign-in, and never deletes) · `deployments up|status <spc> --env <env> --cloud` and `deployments rollback <spc> --env <env> --version <digest> --cloud` (the deployments layer, cloud only with no local form; a person may plan and read its status, only the pipeline's identity applies it, by image digest) · `artifacts deploy|rollback [spc] [env] --level organization|shared|environment` (move a level's sites and datasets to a version the store holds) · `image push <image> --as <package@version>` (an image into the local registry, marked local) · `scaffold repo|organization|platform|module` · `validate` · `test <run>` · `version bump <package>` · `release <package>`.

## Doors — who may run what, where

The commands divide by **what is being changed**, never by who runs them. Each group has a door, and the repository's own `spn.devex.repo.json` is the door.

| Group | Subject | Door |
| --- | --- | --- |
| `workspace` | the folder your day runs in | anywhere — it needs no repository at all, because minting the folder comes before any repository declares anything |
| `repo` | the repository and its remote | any repository |
| `apps` | the apps domain's nodes | repositories claiming the apps world |
| `infra` | the estate | authoring in `INFRA` repositories; realization wherever a declaration resolves, by tree or by pin |
| `data` | the datasets and sites a repository holds | any repository |
| `store` | the machine store of local builds | anywhere — it reads the machine, not a repository |

**Cloud mutation only where the declaration is authored, plus CI.** A code repository never checks the estate out — the declaration arrives pinned, and an app's local values come from its own tree.

## Local is the default; cloud is asked for by name

- `--cloud` is never implicit — the target that provisions real accounts must be named; a cloud apply adds `--approve`.
- Locally an organization's accounts and a platform's guardrails have **no counterpart — absent, not stubbed**. What local realizes fully is everything stateful: same engines, same versions, same schemas, roles and key list. Each level's storage is a MinIO of its own, and a local bucket is the cloud name without `{env}`. **Every level is realized locally**: the organization's static pair, database and apps under `infra organization up`; one shared level beside the one environment a laptop stands under `infra platform up`, its database its own database on the local Postgres; a shipped app as its pinned image in Docker on its level's ports.
- **A world's platform-wide things** — the data engines and the store host, which is the app bucket's public root and replaces the earlier documents host — belong to no single application, have no domain of their own and stay on the platform domain. The organization, each shared level and each environment also stand a static pair, a CDN and an internal load balancer (`static.{company domain}`, `{workload}-{spc}-static…`, `{env}-{spc}-static…`).
- Nothing downstream of a declaration learns which target produced it.

## The refusals — every one is a gate, not a bug

| Refusal | Why it holds |
| --- | --- |
| `environment` commands without `--cloud` | the machine is one environment; no local form exists |
| `up` or `down` naming neither `--plan` nor `--apply` — or both | a provisioning run states its mode; a shape that can express a contradiction leaves somebody to refuse it |
| a cloud apply that cannot reach the account | the check reads the provider the estate **declared** and expects that provider's session variables; nothing in the driver names a vendor |
| a cloud command with a missing layer below → **named refusal** | in the cloud each layer has its own principals; locally prerequisites converge in place instead |
| a cloud apply with a pin that is a path, or a build only the machine store holds | a cloud apply runs from released packages; the one exception is the founder's first organization apply, before any registry exists |
| a whole-estate command | "all layers" of an unstated subject is a context nothing can resolve |
| an `<spc>` in an apps repository that differs from its `spn.devex.repo.json` pin | the platform is named on every platform-scoped command, and the repository already says which one it belongs to (`RULE.DEVEX.UTILS.072` · MUST · skill:spn-devex/build) |
| `down` on stateful resources | teardown removes network and compute and **refuses its data** — destroying data is a separate act, named and confirmed separately; `--clean` runs only on an explicit instruction against a named target |
| an unknown `${…}` reference at `config diff` or `config render` | one direction, one pass, resolved against the composed rungs — a literal `${…}` reaching a vendor is the failure this stops; credentials themselves never live in files, see `../README.md` § 2 |
| a release version already present in the registry pair | a published version is immutable — bump instead, never re-publish; the machine store keeps the same rule |
| an unlisted scope on release | `scopes` routes everything; refused by name |
| a silent default | everything contextual derives — stack from the repo's claim, estate from pins or tree, registry from the organization, project from the cwd; a flag may override, absence of both refuses by name |
| a burstable size (`XS` or `SM`) on a `PROD` environment, or on a deployment or data service in one (`RULE.SUPPORT.INFRA.149` · MUST · skill:spn-infra/implement) | those sizes run on burstable machines that slow down under steady load; validation refuses them by name rather than warning |
| `CLUSTER` hosting under the `PROD` workload | the platform's engine families are managed in production; a module's own workload is pods everywhere |

## The organization stands a private network, and declares two things for it

**The organization declares only `home`, one code of its `regions`, and `providers.local.ports { first: 9500, last: 9999 }` (a platform takes its own range beside it, such as `dmo`'s `9000`–`9499` and `lpd`'s `10500`–`10999`), and `infra organization up` stands the rest** (`RULE.SUPPORT.INFRA.168` · MUST · skill:spn-infra/implement): its storage pair and the CDN of the public store, a private-only network `{org}-internal-net-{region}` at `10.(240+R).0.0/16` (address slot 15 is reserved for the organization), a private link to the storage, the internal load balancer in front of the private store, the private zone `internal.{company domain}`, and the staff VPN `{org}-vpn`. The network has no public subnets, no NAT and no routes to any platform. A platform on address slot 15, and a platform local port range that meets 9500 to 9999, are refused by name.
