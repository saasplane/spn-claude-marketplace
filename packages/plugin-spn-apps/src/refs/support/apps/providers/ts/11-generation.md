<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/11-generation.md",
        "seen": "f36248cf"
      }
    ]
  }
}
-->

# Generation — what is generated, and which command regenerates it

**Source of truth:** the foundation's `10-providers/ts/11-generation.md`. Read this as the restatement; that chapter governs.

**Read this before you write anything**, because what is generated decides what you may not edit.

**A generated file is never hand-edited. Change the source it is derived from, then re-run its generator.** This is the one rule that governs everything below, and it has no exception — a hand edit survives until the next generation and then disappears, taking whatever it was fixing with it. A manifest is a declared input, not a generated output, so it carries no `spn-` prefix and is edited by hand: `spn.devex.repo.json`, `spn.apps.kind.json`, `spn.infra.package.json` and `src/spn.infra.estate.json`.

| Generator | Re-run it when | It writes |
| --- | --- | --- |
| `spnutils apps gen validators <package>` | anything under `contract/states/` changed | the matching schemas under `contract/validators/` |
| `spnutils apps gen validators <package>` | anything under `contract/services/` changed, or a `@route` tag | each contract interface's methods as data under `contract/methods/`, each routed method with its `route: { method, path }`, and the package's `openapi/openapi.json` (committed) |
| `spnutils apps gen validators <package>` | a `@cli` tag, or a command's state or its comments, changed | `cli/commands.json` in a contract package where a method carries `@cli` (committed): each command's words, positionals in order, options, secret fields and result schema |
| `spnutils apps openapi emit <service> [--out <file>]` | a service's modules or their documents changed | the service's merged OpenAPI document from its `src/modules.ts`, with no `servers` (`openapi.json` in the service folder unless `--out` says) |
| `spnutils apps openapi diff <old> <new>` | a contract review | what breaks a consumer: a removed path, method, field or enum value, a type change, a field made required |
| `spnutils apps gen barrel <package>` | the package's public surface changed | the barrel — what the package exports |
| `spnutils apps gen labels <package>` | a `translate()` call site was added or moved | the label manifest |
| `spnutils apps gen symbols [package]` (every project when left out) | the public surface changed | the symbol index |
| `spnutils apps gen client <client> [--service <service>]` | a service's published API changed | the typed client node's `src/generated/`, from the document `openapi emit` writes; `--service` names the service over the client's manifest and folder name |
| `spnutils repo agent-sync` | the repository's own manifests changed | the agent wiring |

**`contract/methods/` follows `contract/services/` file for file**, as `validators/` follows `states/`. Each file holds one object, typed `SPServiceMethods<I<MOD><Entity>Service>`, that lists the methods of one contract interface and the two validators of each: what goes in and what comes out. The command reads each method's signature and names the validators `validators/` exports for it; a method that is not one command in and one state out is refused, naming the method. It writes inside the contract package, `src/contract/`, `openapi/openapi.json` and `cli/commands.json`, and nowhere else — **MUST**; the `remote/` folder and the managers are written by hand. The object is what both ends of a call between services read: the runtime manager hands it to the API entry, the remote manager hands it to the proxy, and the type refuses an object that misses a method or names one the interface does not have. Never hand-edit `contract/methods/**`; edit `contract/services/**` and re-run `gen validators`.

**A method carries its route and its command in its JSDoc.** A `@route METHOD /path/{field}` tag gives the method data `route: { method, path }` and the method its place in `openapi/openapi.json` (an OpenAPI 3.1.0 document of every routed method, committed, exported as the door `./openapi.json`); a method with no tag is internal. A `@cli <words…> {field}…` tag gives it `cli: { words, positionals }` and its entry in `cli/commands.json` (exported as `./commands.json`). The command refuses, naming the method: a `{field}` that is not a field of the command, `:field` written in a route tag, two methods with the same method and path, two with the same command words, a field whose kebab name collides with a global flag, a routed method that is not one command in and one state out, a rule JSON Schema cannot hold, and a `@route` tag or an `openapi/openapi.json` in a contract whose `config.code` is `null`. Never hand-edit `cli/commands.json` or `openapi/openapi.json`: edit the tag, the state or the interface and re-run `gen validators`. `spnutils apps openapi diff <old> <new>` names what breaks a consumer between two documents, `commands.json` files included.

`apps validate` refuses a stale or missing `openapi/openapi.json` or `cli/commands.json`. The design system's `src/_shadcn/components/ui/**` is the shadcn CLI's output and is never hand-edited either; change the token aliases to change its look.

**Run `gen validators` and `gen barrel` before you commit**, not at the end of the day. A stale validator does not fail quietly — it takes the service down at boot, and the failure names a schema rather than the edit that caused it.

**`gen validators` records each state's base, so the published specification keeps the read ladder** (`RULE.SUPPORT.APPS.219` · MUST · skill:spn-apps/implement). A schema built with `.merge()` no longer says what it was merged from, so without one more fact the specification could only write every level flat. The generator writes `export const RoleInfoSchemaBase = RoleMetaSchema;` beside the schema.

- **A state that extends exactly one interface gets `<State>SchemaBase`, set to its base's schema.** A variant of a polymorphic family names its morph base: `<Variant>SchemaBase = <Base>MorphBaseSchema`. A state with no `extends`, or with more than one, gets none.
- **The name does not end in `Schema`**, so the schema registry passes over it and the specification never makes it a component.
- **The service hands the bases to the specification beside the schemas.** The specification writes each level as `allOf` of its base's reference and its own fields, leaves every component open and closes each level where it is used.
- **The client receives levels as extensions.** The generated types read `RoleInfo = RoleMeta & {…}`, with the same fields as before. A variant composes on a morph base that holds fields, and stays flat where the base holds none besides `mtype`. The order is the one every contract change takes: run `gen validators`, then regenerate the client from the emitted document.

**Declaration order matters inside a state file.** A contract union is a base carrying the discriminant plus variants that extend it, never a union alias, and the file that declares the base is read before the files that extend it.

**The stack is never typed on an `apps` command.** The node's own manifest declares it, and a flag that repeats a declaration is a second source for it.

**The API client is the one generation somebody types**, because it is the one generation that crosses from a service to its consumer. `spnutils apps gen client <client>` (or `pnpm gen` in the client) runs `spnutils apps openapi emit` for the client's service into the client package's `openapi.json` and generates from that file, so no service runs and no address is read; it is the same code on both paths. Each client names the service it is the client of in the node's own `openapi-ts.config.ts`; the command names no service, port or variable of its own, so a client with no configuration is refused. The client's release carries a copy of the document it was generated from, and a breaking change is read from two documents with `spnutils apps openapi diff`. Everything else is derived from files already on disk.

**The client is published as one subpath for each module** (`RULE.SUPPORT.APPS.314` · MUST · skill:spn-apps/implement). `@saasplane/client-<x>-api-ts/<code>` (the module's code in lower case: `iam`, `mdm`) exports that module's operations as **plain functions**, named exactly as the contract's method, so `import { searchRoles } from '@saasplane/client-platform-api-ts/iam'` and `import * as iam from '…/iam'` both stay tree-shaken. There are no generated classes. Types and enums stay on the package root.

- The document does not change. The operation id stays `<code>_<method>`; `apps gen client` reads the module from the operation's tag, strips the `<code>_` prefix, and splits the generator's `sdk.gen.ts` into `src/generated/<code>.gen.ts`, one file for each module. A route with no tag is filed under `framework`.
- Two operations of one module with one method name are refused, naming both.
- The document names each schema the contract exports (`export const <Name>Schema`, in a contract's validators and in the shared contract's) under `components/schemas/<Name>` and refers to it, so the generated `types.gen.ts` exports `Order`, `OrderStatus` and the rest by those names, and no client package holds a hand-written file. Both emit paths do it with one registry (`prepareSchemaNames` and `prepareNamedJSONSchema` in `support-ts`): the contract package's `openapi.json` and the service's merged document.
- The package's `exports` names each door (source in `exports`, the built files in `distExports`, `typesVersions` for a `node` resolver), and the build makes every door in one bundle so the fetch `client` is one instance. `modules.json` beside the manifest maps each function to its module.
- The package root holds types, enums and the client's options, and no function: there is no alias file and no flat function name, so a module's entry is the only path to its operations. `client-per-module.cjs` (the Support repo → `apps/utility-ts/scripts/`) moves a repository's imports to the entries.
