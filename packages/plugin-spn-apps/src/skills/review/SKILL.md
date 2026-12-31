---
name: review
description: Review SaaS Plane TS changes against the standards. Use when the user asks for a code review, a PR review, or when the `implement` skill closes with a contract change. Modes by argument - code (the TS standards restated across naming, structure, patterns, service, database, codegen) and contract (the stack-agnostic contract compatibility and secrets gate).
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "24100fd8"
      },
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/01-lifecycle/03-build.md",
        "seen": "79fee9f9"
      }
    ]
  }
}
-->

# review — code and contract gates

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** It holds the loop this skill runs inside: how a prompt is read, where a new ask goes, what a prompt does to a running arc, and how a reply closes.

Pick the mode (`code` | `contract`); a change that touched `contract/states/**` or routes gets **both**, contract first. Review the diff, not the whole file; report findings as blocking / should-fix / nit, each with file:line and the rule it breaks. An entry that cannot be rewritten for another transport without touching a service is a defect, however thin it looks. Gates are mechanical before they are human — naming, domain fit, and judgment start where the checklist stops.

## Mode: contract

Apply `refs/support/apps/module-changes.md`, in this plugin — the change gate, as a review card. The short form:

- One Command in, one State out; commands forward-compatible + idempotent; auth context never in the body; states backward-compatible; events immutable/past-tense/append-only; enums additive.
- Commands carry the caller's inputs only — never the entity's stored `Config` carrier; variant input = `mtype`-discriminated command variants; a client stubbing `maskedX: ''` / `provider: ''` means the command shape is wrong. Constructed family literals are annotated with the **variant** type, never the base.
- **Breaking change detector**: removed/renamed/retyped field, changed meaning, tightened validation on an existing command field → blocking unless it arrives as a planned, versioned change with a migration path.
- Errors: namespaced codes from the module registry, category mapped once, public structured `data`, anti-enumeration (out-of-scope = 404, never 403).
- Secrets: nothing retrievable that is secret — masked reads, `internal` write-only halves, challenge-based OTPs (hash stored, verify-and-burn), reveal-once in dedicated states, no stored secret returnable by any API.
- Generated artifacts untouched by hand; validators regenerated (`gen validators`) in the same change as the states; cross-module reach only through the other node's contract, never its implementation and never its storage (or a request queue, for a write nobody waits on).

## Mode: code

The TypeScript standards, as this skill carries them. **Treat this restatement as the standard, whoever reads it** — it is what the review is run against. Its provenance is the foundation book's TypeScript provider set — naming, structure, code patterns, errors and logging, service patterns, and database patterns. That set also covers codegen, toolchain, config and environment, plus the kind registry. Where that book is at hand it carries the reasoning behind each rule. Where it is not, nothing here is deferred:

**Naming/structure** — role suffixes (`Service`/`Repository`/`Provider`/`Manager`/`Entity`/`Controller`/`Listener`); a `Provider` is the class behind a seam's interface, and a `Manager` runs a lifecycle or owns the providers of a seam; module codes FULLY UPPERCASE in class/type/file names (`IAMOrgService`, never `IamOrgService`). Enums are `Type`-suffixed, with keys UPPER_SNAKE matching values; discriminators are `<noun>Type`/`<noun>_type`, never bare `type`; `Id`/`Ids` not `ID`. Acronyms are CAPS in type names; multi-export files are kebab-case, class files PascalCase; tests sit under `tests/`, never `src/`. The `spn.apps.kind.json` key is present on new projects; `app/services|repositories|entities` are classes-only (helpers → `app/utils/` or `app/support/`); controllers and listeners are classes. Under `app/support/`, a class exists for a lifecycle, or for values it holds through its constructor and uses across its methods. A class with no `constructor`, no `extends` and no `implements`, that holds only functions, is a util module: it belongs in one file under the area's `utils/`, never in a class. A support util may read a file, run a command or read the environment, and it never calls a service or a manager and never builds a provider. A util in either seat may read the shared `app` object, `app.config` and a provider set up at boot such as `app.providers.logger`; a util under the published `app/utils/` still reads no file, runs no command and reaches no resource. A provider is built by a manager or by a service, where the knowledge to pick it is: a service that names a provider is not a finding, and a util that builds one is.

**Code patterns** — named exports only; one root barrel (generated via `gen barrel`), no sub-barrels, never re-export another package's symbols. No object shorthand (`key: value` explicit); returns built as typed `const result: T = {…}` then returned — never inline literals from `return`. Every contract method takes exactly one `<Method>Command` — a second argument or a bare primitive means the method belongs in the impl, not on the contract. Keep contract fields `| null` never optional, and CDT types only. A contract is JSON on the wire. So a member is a CDT type, a contract enum, a reference to another contract interface, or an array of one of those. It is never a language primitive — `gen validators` refuses to generate otherwise. Keep contract constants in `contract/constants.ts` at the contract root — never in `contract/states/*`, never imported by a validator, and a states file never imports back from it. The contract carries NO logic: no functions in states or constants — resolvers, predicates and derivations are the app layer's. And no vestigial aliases: `type X = Y` naming the whole of another type says nothing. Utility names follow `verb{Module}{Action}`; imports run in four groups; await or return every promise; never-returning throw helpers stay `function` declarations.

**Errors/logging** — throw over log; helpers over hand-built errors; no raw status numbers; no secrets/internal names in `data`. Logger provider (four levels; error object 3rd arg, data 4th), `console.log` bootstrap-only.

**Service layer** — the one-screen rule summary: one terminal cached bulk reader per (entity, level); `_prepare*` pure, reached only via cached readers. Mutations return via `get<X>ById`, never `_prepare(saved)`; create takes no purge, update an exact-key purge; search hydrates repo ids in order. `@SPAuthorize` sits on every contract method at the right tier, and pre-auth methods stay bare; a gate's permission says which person may act and its enablement says what the caller's organization is offered, and an enablement never gates a read; decorator order is Authorize → Reauth → Cache → Transactional. A cross-module write nobody waits on goes via a request queue with requestKey, and one that needs an answer goes through the owning contract service; audit lands after the fresh read; active toggle not delete; null-skip updates; wholesale junction replacement. Repos take tenant scope first, throw on missing ids, never call services; secrets are masked at the mapper; 404 anti-enumeration.

**Database** — org_id leads indexes; ulid CHAR(26) service-assigned; column order (audit tail last); `active` flag, no `deleted_at`. Migrations pure, epoch-ms versioned, DDL/seed split; jsonb required-field additions handled across every literal/builder/fixture.

**Data** — a change that declares a State or a table is read against what Support and the platform already hold (`refs/support/data/`, `refs/platform/modules/records.md`). Each of these is a finding, with the rule's id and the file:line:
- **A module that declares its own tags, comments, attachments or custom-field tables** — should-fix, and blocking where the record type already opts into Records' capabilities in the registry (`RULE.PLATFORM.MODULES.034` · MUST · skill:spn-apps/implement); Records builds each of them once.
- **A module that keeps its own field-type list** — should-fix; a new type is added to the one closed list `SPDataFieldType` and never beside it (`RULE.SUPPORT.DATA.004` · MUST · skill:spn-apps/implement).
- **A handler that carries a capability list** — should-fix; registering a record handler makes its type served and searchable, and writing `getEventFields` makes it send change events.
- **A delete of a record, a definition, a field, a dataset or an asset** — blocking; each goes inactive and back, and a search answers active records by default (`RULE.SUPPORT.APPS.318` · MUST · skill:spn-apps/implement) and (`RULE.SUPPORT.DATA.007` · MUST · skill:spn-apps/implement).
- **A State that holds custom values inside it, or a record type placed SYSTEM or CUSTOM against the rule** — should-fix (`RULE.SUPPORT.DATA.006` · MUST · skill:spn-apps/implement) and (`RULE.PLATFORM.MODULES.035` · MUST · skill:spn-devex/ideate).

**Surface** — a change to a page's code, a `.tsx` file of a web module, is read against the Surface rules through the spn-surface plugin's entry ref, `refs/support/surface/README.md`, by its route 4, *Review or verify a page*: the page beside its design tree, its pattern, its panels and its task states, and each closed prop it writes against its unit's choice table. A value the case leaves to the place or the level written by hand, a value the index marks never, and a second `SOLID` button in one view are each a finding, with the rule's id.

**Codegen/config** — no hand edits to `contract/validators/**`, barrels, `src/generated/**`, label manifests. `gen validators`/`gen barrel` run **in the same step as the edit**, for every package touched — not batched before a commit, because a stale validator is what the API enforces at runtime and takes the server down at boot, naming the schema rather than the edit that outdated it. Pass the FOLDER name, never the scoped one, which crashes on `reading 'path'`. A `gen validators` REFUSAL is a contract defect to fix at the source, never worked around. It reports either *kindly use CDT Types* or *a contract state expresses absence as `| null`, never `?`*; `gen symbols` emits the published surface for every installable kind; env via `getEnv*` under the `{CODE}_*` grammar, never raw `process.env`, no hardcoded prefixes, no secrets in committed env files.

## Docs coupling (both modes)

A change to a module's contract surface, schema, permissions, errors, or env with **no delta in its doc set** is a **should-fix**. That doc set is `docs/04-capabilities/README.md` or its `data-model.md`, `docs/03-behaviors/README.md`, and `docs/artifacts/resources/schema.sql`. The doc set changes in the same PR as the API it describes. New `I*Service` methods or exported components without a one-line intent comment: should-fix (`RULE.SUPPORT.APPS.006` · MUST · skill:spn-apps/implement). A behavior row flipped to ✅ without a citable test: blocking (statuses never claim what the code doesn't back).

## Lenses

Contract mode is a change to the published surface, a judgment gate: run the `partner` lens through the `spn-panel` subagent with the spn-devex plugin's `refs/devex/agent/lenses/partner.md` over the contract diff. Code mode convenes no lens; wear `trust` yourself when the change touches authorization, audit, or secrets.

## Verdict

Close with: pass / pass-with-should-fixes / blocked, the list per severity, and — for contract mode — an explicit "additive: yes/no" line. Never wave a breaking change through as a should-fix.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A filter code has one owner along the chain of page, container and widget, a container's or a widget's own filters apply to it alone, a figure follows the codes above it by name, a WIDGET holds no box, a CONTAINER holds no container, and a tab holds no TABS** (`RULE.SUPPORT.ANALYTICS.005` · MUST · skill:spn-apps/review)
- **A field classed PII, PHI or RESTRICTED never rides an event, the owner decides each field's class, and the acting person, who sits on the event's `actor`, never reaches its fields** (`RULE.SUPPORT.ANALYTICS.009` · MUST · skill:spn-apps/review)
- **The record event is a signal for readers that compute and is never read as an audit trail or as a record's timeline** (`RULE.SUPPORT.ANALYTICS.010` · MUST · skill:spn-apps/review)
- **Analytics holds no field classed PII, PHI or RESTRICTED and no record of the person who acted, and it can erase a record's facts and latest state when the record's owner deletes it** (`RULE.SUPPORT.ANALYTICS.012` · MUST · skill:spn-apps/review)
- **A product event from a browser or client goes to a vendor through the provider seam only with consent** (`RULE.SUPPORT.ANALYTICS.013` · MUST · skill:spn-apps/review)
- **An option's `data` is filled by its owner from the owner's own state when a value is read, is never stored in the value's copy, and is never written by an export, which writes the words only** (`RULE.SUPPORT.ANALYTICS.017` · MUST · skill:spn-apps/review)
- **A count of now is answered by the owning module's own faceted search under the list's own gate, and facts are written from events and never read from a live table** (`RULE.SUPPORT.ANALYTICS.018` · MUST · skill:spn-apps/review)
- **A source's handler takes no caller parameter: the caller comes from the execution context, and the gate is the owning service method's own authorization** (`RULE.SUPPORT.ANALYTICS.019` · MUST · skill:spn-apps/review)
- **Above an organization an answer holds aggregates only, never a record, and no cell is shown from fewer than 5 records: the rows behind it are counted and not the metric's value, the source applies the rule when it answers, and the browser never does** (`RULE.SUPPORT.ANALYTICS.030` · MUST · skill:spn-apps/review)
