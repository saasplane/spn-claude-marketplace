<!-- spn:plugin
{
  "type": "STEP",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-apps/03-module/01-server/03-entry/01-api.md",
        "seen": "f00713d2"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-apps/03-module/01-server/03-entry/02-queue.md",
        "seen": "43cfedae"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-apps/03-module/01-server/03-entry/03-cli.md",
        "seen": "3130ea93"
      }
    ],
    "decisions": [],
    "files": null
  }
}
-->

# Step: entry — thin adapters, one grammar

Entries parse transport input into a Command, execute the contract service method, render the State. **Zero business logic** — an entry that cannot be rewritten for a new transport without touching a service is a defect. Follow the route grammar below as the standard; its provenance is the foundation book's information-architecture chapter. Controllers and queue listeners are **classes**, thin and delegating — never free functions.

## Controllers

- Write one controller per entity (`entry/api/controllers/<MOD><Entity>Controller.ts`), one method per exposed service method, **same name**, every handler a one-liner: `return <mod>Module.services.contract.<x>Service.<method>(command);`. Controllers reach services through the module singleton's **contract** registry — never by importing the impl class. Auth, validation, transactions, caching all live below.
- A controller is hand-written, one for each state family, and it declares no method and no path. Decorate each handler `@SPAPIRoute(I<Mod><X>ServiceMethods.<method>)`, with the method data the generator wrote from the contract package; the route and the command schema come from there, and the method and path are written once, as the `@route` tag on the service interface's method (see the contract step). Serving choices go in the last argument, `@SPAPIRoute(methodData, options?)`: `{ ttl?, rateLimit?, captcha? }`, which never enter the contract.
- **The plain form** is `@SPAPIRoute(method, path, options?)`, for a route that is not one command in and one state out (provider-posted SSO assertions, webhook callbacks). It bypasses command validation, must do its own verification, and is listed in the OpenAPI document by method and path with no schema; it is not checked against the method data.
- `spnutils apps validate` refuses, naming the method: a routed method (one with a `@route` tag) with no controller, a method taken by two controllers, and `@SPAPIRoute` with method data on a method that has no `@route` tag. A method with no tag is internal and is reached through the remote route only.

## CLI controllers

A `run mode` that executes commands rather than serving traffic still goes through the same seam. A CLI controller is a class in `entry/cli/`, thin and delegating, exactly like an HTTP controller.

- One method per command, decorated `@SPCLICommand(name, commandSchema, resultSchema)`. The schemas are the contract's own. The CLI validates its input and shapes its output with the same Zod the API uses. So a command and its HTTP sibling cannot diverge.
- **Every guarantee still sits on the service.** Authorization, transactions, audit and cache gate the contract method, not the controller. That is what makes an operator at a terminal pass the identical checks as a browser request.
- Commands are **one level deep under their group**. A new concern gets a new group, never a deeper nesting.
- Output obeys the two-channel rule: the result goes to stdout alone, so a pipe stays clean; progress, warnings and ✓ markers go to stderr.

## Route grammar (mechanical — no debates per endpoint)

```
/{module}/{entity}[/{sub-entity}][/{suffix}]     module-prefixed, singular kebab-case nouns
```

- **GET is every read** (command query-encoded, plus a cache-busting `timestamp`); **POST is every write AND every search** (command = JSON body). No PUT/PATCH/DELETE. A path parameter is a `{field}` of the route tag and a field of the command (the path only repeats it); `:id` is never written. No `/api/v{n}` prefix — versioning is a contract concern.
- Never plural nouns: cardinality is `/all` (whole collection in scope), `/bulk` (by ids), or a list inside the command.
- A route never names who calls it: no `/platform/` or audience segment. The gate behind the route decides who may call, and a parent acting on its child calls the child's routes, the platform included.
- Create is `POST /<mod>/<x>` (the base path, never `/create`). Mutations: `/<x>/update`, `/<x>/active` (soft toggle), `/<x>/delete` (hard). Junction sets: `/<x>/<rel>` assign, `/<x>/<rel>/delete` remove.
- Read levels share the entity path with a suffix: `/<x>` · `/<x>/bulk` · `/<x>/meta[/bulk]` · `/<x>/info[/bulk]` · `/<x>/all` · `/<x>/details` · `POST /<x>/search` · `POST /<x>/info/search`. Key lookups: `/<x>/by-code`, `/by-token`, `/by-host`; bulk `/<x>/bulk/by-codes`.
- Authz altitude on the surface: details + State search → `<MOD>_<FAMILY>_VIEW`; create/update/active/junctions → `_MANAGE`; hard delete → `_ADMIN`; other reads authenticated. **Generate only what the entity needs** — a method joins the surface when a frontend or another service uses it.

## GET/POST binding

Command binding follows the verb: **GET binds from the querystring, POST from the body.** An array field on a GET command has two wire forms — always test both `?ids=a` and `?ids=a&ids=b`.

## Queue listeners

- `entry/queue/listeners/<MOD><Event>Listener.ts`, handler `handle<Event>`, delegating to the service's queue handler — no logic in the listener.
- Actor-carrying events rehydrate the originating actor via the authenticated listener base, so authz, context, and `created_by` stamping behave like the online request. System topics use the plain listener base and establish their own context.
- Register in `getQueueListeners` with a stable `subscriberId` (consumer-group name) — renaming it re-delivers the retained backlog. Topics are pre-created by `*-queue-topics` migrations; an undeclared topic is a boot/write-time error.

## After wiring

If routes or contract changed and a frontend consumes them, regenerate the API client before the ui step: `spnutils apps codegen api-client <client>` (or `pnpm codegen api-client` in the client) runs `spnutils apps openapi emit` for the client's service from its `src/modules.ts` and generates from that document, so no service runs and no URL is read. Run `spnutils apps openapi diff <old> <new>` at the contract review gate to name what breaks a consumer. The target belongs to the CLIENT project, not the service: a wrapper on the service that delegates here is a second name for it.
