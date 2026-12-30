<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/01-kinds.md",
        "seen": "1ff782bb"
      }
    ]
  }
}
-->

# Kinds — what this stack realizes, and what it derives

**Source of truth:** the foundation's `10-providers/ts/01-kinds.md`. Read this as the restatement; that chapter governs.

**This stack joins at the server, the web and the universal runtime.** That is its coverage, and kinds exist only for the runtimes a stack covers. A kind you find here that the model does not hold is a defect rather than an extension.

**Declare one fact about a node — its kind — and derive the rest.** The runtime, the workspace folder, the tsconfig base, what it publishes, its structure profile and its test tiers all follow from it. Scaffolding, structure validation and capability extraction read one profile table, so they cannot disagree about what a kind means.

**Read the kind model itself in [`../../shape.md`](../../shape.md).** This ref carries only what TypeScript adds to it.

## The registry

| Kind | Runtime | Folder | Name grammar | Publishes | Barrel |
| --- | --- | --- | --- | --- | --- |
| `TOOLCHAIN` | universal | `packages/` | `toolchain-ts` — one per stack | files, consumed by path | none |
| `CONTRACT` | universal | `packages/` | `support-contract{-usecase}-ts` · `module-contract-{mod}-ts` | a library | generated |
| `SUPPORT_UNIVERSAL` | universal | `packages/` | `support{-usecase}-ts` | a library | generated |
| `SUPPORT_SERVER` | server | `packages/` | `support-server{-usecase}-ts` | a library | generated |
| `SUPPORT_WEB` | web | `packages/` | `support-web{-usecase}-ts` | a library | generated |
| `MODULE_SERVER` | server | `packages/` | `module-server-{mod}-ts` | a library | generated |
| `MODULE_WEB` | web | `packages/` | `module-web-{mod}-ts` | a library | generated |
| `CLIENT_API` | universal | `packages/` | `client-{usecase}-api-ts` | a library | hand-written over `src/generated/` |
| `APP_SERVER` | server | `apps/` | `service-{usecase}-ts` | nothing — deploys as an image | none; `src/index.ts` boots it |
| `APP_WEB` | web | `apps/` | `web-{usecase}-ts` | nothing — deploys as an image | none; `src/index.tsx` boots it |
| `APP_UTILITY` | server | `apps/` | `utility{-usecase}-ts` | a library and a binary — installed, never deployed | none; `src/index.ts` is the executable |

**The family leads the name, and the runtime follows it.** Standing on a folder name you know the kind before opening anything, and the sort order groups the family rather than the use case.

**A superseded spelling is an unknown value, never a mapped one.** `SUPPORT_NODE`, `CLI` and `API_CLIENT` fail validation exactly as any unrecognized value does.

**A repository root is not a kind.** It declares its world in `spn.devex.repo.json` and is named `{usecase}-ts`. A root has no runtime, no source folder, no publish shape and no barrel.

**Never type the `-ts` suffix.** It is realization, appended by tooling, and a code arriving with it is rejected with the reason rather than quietly trimmed.

## What the manifest carries

```json
// spn.apps.kind.json — the single declaration, at the node's root
{ "kind": "MODULE_SERVER", "config": { "mtype": "MODULE_SERVER", "code": "IAM" } }
```

- **Write `config` as `null` where a kind adds nothing** — `TOOLCHAIN`, every `SUPPORT_*` kind and `CLIENT_API`. Never an empty object. A `CONTRACT` carries `{ "mtype": "CONTRACT", "code": "<MOD>" | null }`: the module's mnemonic, or `null` for a shared contract.
- **A module kind carries its mnemonic; an app kind carries its app code.** Declare nothing else, because nothing else is underivable — not the runtime, the folder, the publish shape, the barrel, the tiers or the stack.
- **A web node names its design language in `spn.surface.json`, and a web app keeps its themes in `src/spn.surface.app.json`** (`RULE.SUPPORT.SURFACE.586` · MUST · skill:spn-surface/language). The kind profile requires both of an `APP_WEB` and `spn.surface.json` of a `MODULE_WEB`, and `apps validate` refuses a missing one or an `mtype` that differs from `spn.apps.kind.json`'s. An app-owned module has neither.
- **The manifest replaces any `saasplane` key in `package.json`.** Two places declaring one fact will drift, and a module living inside an app has no package file at all.
- **Name and folder are checked against the declaration, never used to infer it.** A `MODULE_SERVER` named `service-…`, or sitting in `apps/`, is a visible defect.

## What a kind decides beyond the tree

**A contract is one kind, `CONTRACT`** (decision DEC.SUPPORT.APPS.285). It has no family in its kind name, like `TOOLCHAIN` and `CLIENT_API`, but the family still leads the package name: `support-contract{-usecase}-ts` for Support's own and for a shared contract such as Platform's `support-contract-domain-ts`, `module-contract-{mod}-ts` for a module's. `SUPPORT_UNIVERSAL` keeps `support{-usecase}-ts`, with no `-contract`, and `support-contract-ts` is not a use case of it. A contract with a code owns that code's prefix (permissions, env keys, API path), and its `@route` methods produce `openapi/openapi.json`; a contract with `code: null` carries no `@route` and no `openapi.json`. A contract imports only `CONTRACT` packages, and the graph between contracts has no cycle.

**`app/` publishes `app/entities/` and `app/utils/` and nothing else**, at every kind carrying module layers. Entities travel so a repository can express a declared cross-schema join; utils travel because a pure function exposes no interior. A leading underscore marks privacy at every level in every kind.

**A `MODULE_WEB` puts its surface under `entry/ui/`.** Only `SUPPORT_WEB` carries `ui/` at the source root, because there the UI is the published surface rather than a module's adapter to it.

**Every publishable kind emits a symbol index at build except `CLIENT_API` and `TOOLCHAIN`.** A generated client's types already are its index, and a toolchain publishes files consumed by path rather than an importable surface.

## Versioning

**Versions are lockstep inside a repository and independent across repositories.** Every publishable project releases at one version, and the source carries none of it.

- Keep a **placeholder version** in `package.json`; the real number is stamped at publish.
- Use the **workspace protocol** for internal dependencies, rewritten to the stamped version on publish.
- A consuming repository **pins** the published version rather than tracking a range.

So a release touches no manifest in git, and what the repository holds is the code rather than the code plus a number.

## Which seams a kind may name

**Never name a seam from outside your own dependency set** — a checker can see that defect. The permitted set is the dependency graph read back rather than a policy somebody maintains.

| Kind | Seams its pseudologic may name |
| --- | --- |
| `TOOLCHAIN` · `CLIENT_API` | none |
| `CONTRACT` | `CONTRACT` packages only, and the graph between them has no cycle — the floor everything else stands on |
| `SUPPORT_UNIVERSAL` | `CONTRACT` packages |
| `SUPPORT_SERVER` · `SUPPORT_WEB` | the universal support family and `CONTRACT` packages |
| `MODULE_SERVER` | `CONTRACT` packages, the universal and server support families, plus the platform's shared kernel |
| `MODULE_WEB` | `CONTRACT` packages, the universal and web support families, plus the platform's UI kernel and the service's generated client |
| `APP_SERVER` · `APP_WEB` | `CONTRACT` packages and every support package of its runtime, plus the modules it composes |
| `APP_UTILITY` | `CONTRACT` packages, the universal and server support families |

**What a seam entry owes the consumer that names it**: the guarantee it makes, where it is placed, and what it takes from context. Then what it explicitly does not do, the phrase a consumer should use for it, and the test that proves it.

## Scaffolding

**`spnutils apps scaffold <target>` accepts every kind above, plus the targets that are not kinds.** `app-module` writes a module folder inside an application, which still carries its own `spn.apps.kind.json`. `repo` mints the workspace root itself.

**`apps scaffold` and `apps validate` read one profile.** Scaffold writes the tree a kind prescribes; validate reads it back through the same selector and takes none of scaffold's values. A check you add to the profile reaches both commands at once.

**A template file carries the suffix `.tmpl` and is written out without it.** A dotfile template carries the prefix `dot-` and is written out as `.`, because npm strips a literal `.gitignore` from a published tarball. Both spellings belong to this stack.

**You add a template when you add the kind it scaffolds, never before.** Coverage decides which templates a stack owns, so a stack joining with no web runtime needs none for the web kinds. **A template is proven by scaffolding a repository from it and building the result, never by inspecting the template**, because a structural check passes a template that cannot build.

## What each kind contributes to the repository's docs

**A node carries a `README.md` and no docs tree.** The repository has one, and this is what a kind writes into it.

| Kind | Constructs | Behaviours | Capabilities |
| --- | --- | --- | --- |
| `TOOLCHAIN` | one construct: the paved road | what a developer never has to decide | one mirror per published configuration group |
| `SUPPORT_*` · a `CONTRACT` with code `null` | one construct per seam — its guarantee and its refusals | rows for a developer, an operator and a partner | one mirror per source folder that earns one |
| a `CONTRACT` with a code · `MODULE_SERVER` · `MODULE_WEB` | the domain's constructs, never one per contract state | area files for that domain | mirrors under the domain's server or web half, plus `schema.sql` where it owns storage |
| `CLIENT_API` | nothing | nothing | nothing — a generated surface is documented by the service that generates it |
| `APP_SERVER` · `APP_WEB` | nothing of its own | the rows for arriving, leaving and getting lost | one mirror naming what it mounts |
| `APP_UTILITY` | one construct per command group | rows for whoever types the command | mirrors of `app/` and `entry/`; its commands' shapes are its own `CONTRACT` package's, `support-contract-utility-ts` for `spnutils` |

**A node `README.md` reads the same in every kind**: about twenty-five lines saying what this node is, with links into the seats it realizes, and none of the book's house words.

## Proof

**Run `spnutils apps validate`.** It walks every project and reports where one disagrees with what its own kind requires. It does not audit configuration files, because those are realization and the standard governs folders.
