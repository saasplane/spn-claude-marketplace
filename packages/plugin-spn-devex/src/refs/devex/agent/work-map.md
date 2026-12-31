<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/03-agent/01-agent/01-agent.md",
        "section": "Standards on demand",
        "seen": "660bae82"
      }
    ]
  }
}
-->

# The work map

One row for each kind of work: which skill covers it, which references to read first, where in the repositories the answer to *what already exists* is, and what past corrections taught the row. A skill that already covers a task keeps it, and the row only points. The *Unfolds into* column states, from the top down, what an idea of that kind unfolds into; each level is named by the chapter in brackets, which the row opens and never restates. Where a chapter states the shape of a kind, follow it whole and say which chapter you followed. Where none does, organize by one default: structure before content, one home for each thing, dependencies one way, names that carry meaning; divide by what the thing holds many of, hold one kind of thing at each level, and go one level deeper only when a group holds more than can be read as one or gains a second reason to change. Propose a new kind's shape for the book rather than inventing it twice. A reference is named by plugin and path (`apps providers/ts/02-naming.md`, `devex workspace/docs/doc-sets.md`) and resolved when it is needed.

**The work map restates the agent chapter's section "Standards on demand".** The hook reads it when a skill opens, a file of a known kind is written, or a commit or pull request starts, and tells the row once for each kind of work in a window. It never refuses. `spn-devex precedent find "<subject>" --work <kind> --code` searches what is already decided, written or built. When the developer corrects a proposal for something the book, the code or a saved review already answered, `spn-devex workstream correction write` logs it and names the row to amend, and the row's Learned column gets one line.

**Each kind of work states what an idea unfolds into, from the top down, and where each level is named** (rule RULE.DEVEX.AGENT.190 · MUST · skill:spn-devex/ideate). The work map's row for a kind carries an *Unfolds into* column. A level names the chapter whose rule names it and never restates that rule, so the agent opens the chapter instead of guessing a shape.

| Kind of work | An idea unfolds into | Where each level is named |
| --- | --- | --- |
| workspace | organization → product (a construct in the Products domain) → domain, in the product's lead repository → person → promise | the docs tree (`04-capabilities/01-devex/05-workspace/04-docs/03-tree.md#products-as-constructs`) |
| repository | workspace → repository kind → node → project | the repositories construct (`02-constructs/01-devex/05-workspace/03-repos.md`) |
| docs | repository → seat → domain → construct → section → block | the docs tree (`04-capabilities/01-devex/05-workspace/04-docs/03-tree.md`) and the blocks chapter (`04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md`) |
| code | repository → project → module → layer → file → symbol | the app shape (`04-capabilities/02-support/04-apps/01-shape/03-architecture.md`) |
| tests | behaviour → tier → case titled with its id | the tests chapter (`04-capabilities/02-support/04-apps/06-tests/README.md`) |
| estate | organization → platform → environment → row | the estate shape (`04-capabilities/02-support/05-infra/01-shape/README.md`) |
| Figma | library → page → component set → variant → property | the design library (`04-capabilities/02-support/03-surface/05-delivery/01-library/README.md`) |
| artifact site | docs → site → page kind → section → block | the docs site map (`04-capabilities/01-devex/05-workspace/04-docs/05-pages.md#docs-site-map`) |

**The file-kind index extends this map.** `refs/file-kinds.json` is written from the book's file-kinds chapter and each kind names the row above it belongs to (`work`); a write of a kind is told that kind's card once for a window, and `spn-devex rules show --path <file>` prints the whole entry. A kind's place is a real path in the workspace, derived from each repository's `spn.devex.repo.json` world and each node's `spn.apps.kind.json` kind (`rules place <kind>`). The map keeps the skill, the first reads and the lessons.

**A card, a suggestion or a proposal in chat carries one short block.** The card row says it once: each option's code, a few lines for each option, and a Today block only where real code exists and an option changes it, at most about 15 lines in all, only what differs, elided with `...`, with real names and a name not yet defined marked as proposed. Plugin mechanics show as a journey and an outcome, never as code. A diagram follows the figure row.

**A public page states the site's hierarchy and the use case before it proposes an address.** The job-portal, careers-site, ecommerce, marketplace, content-site and directory rows each point at their section of the public chapter in the web app seat.

| Work | Seen when | Skill | Read first | Look in | Unfolds into | Learned |
| --- | --- | --- | --- | --- | --- | --- |
| server-contract | skill:spn-apps:implement · write:**/contract/states/**/*.ts · layer:server-contract | spn-apps:implement | apps providers/ts/02-naming.md · module/README.md · providers/ts/05-code.md | support-contract-ts src/contract/states/global for shared types first; a sibling module's contract/states for the same noun | repository → project → module → layer → file → symbol | a boolean reads yes or no, isActive, never a status enum for on and off; an address is SPAddress or SPAddressRegion; a fee that is a percent or an amount is a base plus mtype |
| server-app | write:**/app/services/*.ts · write:**/app/repositories/*.ts · layer:server-app | spn-apps:implement | apps providers/ts/06-service.md · providers/ts/07-data.md | a sibling module's app/services and repositories | repository → project → module → layer → file → symbol | — |
| server-entry | write:**/entry/api/*.ts · write:**/entry/queue/*.ts · layer:server-entry | spn-apps:implement | apps module/README.md · providers/ts/09-errors.md | a sibling module's entry/api and entry/queue | repository → project → module → layer → file → symbol | — |
| queue-events | write:**/entry/queue/** · write:**/migrations/*queue-topics.ts | spn-apps:implement | apps module/README.md § entry (the queue listener) · resources.md § topics | a sibling module's entry/queue and its queue-topics migration; queues.ts in the platform's server domain package for the shared names | repository → project → module → layer → file → symbol | — |
| server-data | write:**/migrations/*.ts · write:**/config/*.ts · layer:server-data | spn-apps:implement | apps providers/ts/07-data.md · providers/ts/10-configuration.md | the IAM and MDM migrations and states/migration.ts | repository → project → module → layer → file → symbol | — |
| web-module | write:**/entry/ui/**/*.tsx · layer:web-module | spn-apps:implement | apps providers/ts/08-web.md · module/README.md | a sibling web module's entry/ui | repository → project → module → layer → file → symbol | — |
| page-design | skill:spn-surface:design · layer:surface | spn-surface:design | surface support/surface/README.md · architecture-names.md · standards-patterns.md | the design system's symbol index for props | — | — |
| surface-library | — | spn-surface:design | surface delivery-library.md · delivery-showcase.md | the Figma library files | library → page → component set → variant → property | — |
| estate | layer:estate | spn-infra:implement | infra blueprints.md · packages.md · modules.md | the spn-infra and spn-support-infra manifests | organization → platform → environment → row | — |
| tests | — | spn-devex:test | apps tests.md · providers/ts/13-tests.md | the sibling module's test tree | behaviour → tier → case titled with its id | — |
| preview | skill:spn-devex:ideate · write:**/notes/N*/arc.html · write:**/notes/N*/preview.html · write:**/notes/N*/plan.md · command:spn-devex workstream overview write · command:spn-devex workstream page add · command:spn-devex workstream page write | spn-devex:ideate | devex workspace/docs/doc-sets.md · workspace/docs/blocks.md · workspace/docs/figures.md | the pinned code of every construct drawn | — | a part carries no For, Layer or Reads line; a chat proposal follows the preview's layers; a change agreed on an arc reaches the preview before any handover |
| workspace | — | spn-devex:ideate | devex workspace/docs/doc-sets.md · workspace/workspace.md | the organization's workspace repository: its `01-purpose/`, `personas.md` and `02-constructs/` | organization → product (a construct in the Products domain) → domain, in the product's lead repository → person → promise (the docs tree, § Products as constructs) | — |
| repository | — | spn-devex:build | devex workspace/repos.md | the repository kinds the workspace already holds, and their `spn.devex.repo.json` | workspace → repository kind → node → project (the repositories construct) | — |
| artifact-site | — | spn-devex:ideate | devex workspace/docs/doc-sets.md · workspace/docs/blocks.md · workspace/artifacts.md | a site of the same kind that already exists, and its menu | docs → site → page kind → section → block (the docs site map, drawn from the seats by one map) | — |
| figure | — | artifact-diagramming | devex workspace/docs/figures.md | a page of the same kind that already carries one | — | — |
| card | — | spn-devex:ideate | devex workspace/docs/decision-cards.md · agent/lenses.md | every workstream's answered cards and the decisions register | — | a card or a suggestion about code shows each option as a few lines of code, only what differs |
| doc-page | — | — | devex workspace/docs/doc-sets.md · workspace/docs/blocks.md · workspace/docs/figures.md · workspace/artifacts.md (a page of an artifact site) | the sibling pages of the same set | repository → seat → domain → construct → section → block | — |
| book-change | — | spn-devex:build | devex workspace/workstream.md | the chapter and the ref that restates it | — | — |
| commit-pr | command:git commit · command:spnutils repo pr open | spn-devex:build | devex function/build.md · devex agent/review-gates.md | git log of the repository for its message form | — | the commit message is the patch's purpose: say what the patch is for in its first line; then start the change reviewer in the background |
| release | skill:spn-apps:release | spn-apps:release | devex function/deliver.md | the repository's last release commit | — | — |
| workstream | — | spn-devex:execute | devex workspace/workstream.md · workspace/docs/templates/workstream/order-template.md | the workstream's own closed questions | — | — |
| plugin-change | write:**/packages/plugin-*/src/** | — | devex agent/plugins.md · agent/skills.md | the plugin's own tests and the sibling seat | — | — |
| public-page | — | spn-surface:design | apps app.md · module/README.md | the public site app's own routes and the nearest built public page | — | state the site's hierarchy and the use case before the address |
| job-portal | — | spn-surface:design | apps app.md · module/README.md | the hiring module's public reads and the portal's routes | — | state the site's hierarchy and the use case before the address |
| careers-site | — | spn-surface:design | apps app.md · module/README.md | the careers app's routes and the company's own host | — | state the site's hierarchy and the use case before the address |
| ecommerce | — | spn-surface:design | apps app.md · module/README.md | the nearest listing and product reads | — | — |
| marketplace | — | spn-surface:design | apps app.md · module/README.md | the nearest listing and seller reads | — | — |
| content-site | — | spn-surface:design | apps app.md · module/README.md | the nearest content or help pages | — | — |
| directory | — | spn-surface:design | apps app.md · module/README.md | the nearest listing and region pages | — | — |
