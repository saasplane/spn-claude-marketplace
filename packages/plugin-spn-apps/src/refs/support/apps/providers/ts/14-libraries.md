<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/14-libraries.md",
        "seen": "a95060e5"
      }
    ]
  }
}
-->
<!-- spn:region {"type":"GENERATED","kind":"libraries","by":"spn-apps library catalogue write"} -->
# Libraries — the published packages a node may depend on

**Source of truth:** the foundation's `10-providers/ts/14-libraries.md`. **That chapter states the rule and this ref carries the list**, which is the one entry where the book and this folder answer the same question differently. How a package travels in this stack — the scopes, the registry each one publishes to, and why a consumer pins an exact version rather than a range — is the book's. Which packages exist is nobody's to write by hand, because the set moves at every release.

**This table is generated from the support repository's own manifests**, and it moves every release. **20 package(s) are published.**

**A version here names what is published, never what is being worked on.** A release stamps the number and the first edit after it increments, so a number you cannot find published is one that has not been released yet.

| Package | Version | What it is |
| --- | --- | --- |
| `@saasplane/client-datasets-api-ts` | `0.0.0` | The dataset service's (DSETS) typed client, generated from its published document — what the dataset seam, spnutils and the console call |
| `@saasplane/client-sample-api-ts` | `0.0.0` | Typed OpenAPI client SDK for the Sample Service — generated from its live API. |
| `@saasplane/module-contract-dst-ts` | `0.0.0` | The DST module's contract — the dataset service's states, its three service interfaces, their routes and its OpenAPI document |
| `@saasplane/module-contract-order-ts` | `0.0.0` | The ORD module's contract — its states, its service interface, its routes and its OpenAPI document |
| `@saasplane/module-contract-user-ts` | `0.0.0` | The USR module's contract — its states, its service interface, its routes and its OpenAPI document |
| `@saasplane/module-server-dst-ts` | `0.0.0` | The DST module — the dataset service's migrations, its services over one database, and its routes |
| `@saasplane/module-web-dst-ts` | `0.0.0` | The DST web module: the dataset console's pages, which call the dataset service's private API through its generated client |
| `@saasplane/support-contract-ts` | `0.0.0` | The contract primitives and generated validators every SaaS Plane state is built from |
| `@saasplane/support-contract-utility-ts` | `0.0.0` | The spnutils CLI's contract — its command and result states, its service interfaces and the validators generated from them |
| `@saasplane/support-server-integrations-ts` | `0.0.0` | Domain-agnostic provider integration — the base port, the registry, message types, and the concrete vendor integrations |
| `@saasplane/support-server-service-ts` | `0.0.0` | The SPServiceApp framework for backend services — Fastify, TypeORM, Redis, Kafka and auth, under one boot manager |
| `@saasplane/support-server-ts` | `0.0.0` | Backend infrastructure providers — cache, queue, lock, log and error — for any Node.js environment |
| `@saasplane/support-ts` | `0.0.0` | Core utilities, error handling, HTTP clients and the SPApp base framework — the foundation the runtime frameworks build on |
| `@saasplane/support-web-ds-analytics-ts` | `0.0.0` | The React design system's Analytics package: a source's numbers drawn as figures, widgets, containers, blocks and a page of blocks |
| `@saasplane/support-web-ds-artifacts-ts` | `0.0.0` | The React design system's Artifacts package: a repository's own sites drawn from their files, with units for each site type |
| `@saasplane/support-web-ds-content-ts` | `0.0.0` | The React design system's Content package: a page body drawn from data, its blocks and drawers, the rail beside the text and the doors between pages |
| `@saasplane/support-web-ds-data-ts` | `0.0.0` | The React design system's Data package: the form, the list and the page of a record, and the builders of a field, a field definition, a record schema and a filter |
| `@saasplane/support-web-ds-ts` | `0.0.0` | The React design system — accessible, themeable components and the hooks that drive them |
| `@saasplane/support-web-ts` | `0.0.0` | The SPWebApp framework and the browser utilities beside it — auth, device, storage, logging |
| `@saasplane/toolchain-ts` | `0.0.0` | Shared toolchain configuration for SaaS Plane TypeScript workspaces — tsconfig bases per kind, the flat ESLint config, the Jest preset, the Rollup factory, and the kind-driven build/release lifecycle bins. |

**Depend on a published name, never on a path into a sibling checkout.** A path resolves only for somebody holding both repositories, and a partner holds one.

## The shared contract types are searched before a field is written

**`support-contract-ts` holds the contract types every module shares, in `src/contract/states/common` and `src/contract/states/models` (address, country, currency, language, money, person, reach and others), and both folders are searched before a field is written.** A field of the same meaning as one of them takes its type, as the module chapter's section *Fields: how a state names and types them* (`module/README.md`) rules, and a second type for an address or a currency is not made.

<!-- /spn:region -->
