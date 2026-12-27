<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates",
        "seen": "d8325e00"
      }
    ]
  }
}
-->
# The templates, as a partner has them

**The book owns every file here and this folder is a copy.** Each carries the book's text of
`spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/` exactly, under its own `spn:plugin` head that names the book page and its hash, and when the two
disagree the book wins. `restates files write` writes them and `restates check` reports a copy
that has fallen behind, so a builder's edit reaches every partner with the next plugin release
rather than being discovered by somebody's first session going wrong.

**The stamp above names the folder, not each file** (`RULE.DEVEX.AGENT.072` · MUST · skill:spn-devex/build). One citation per template
would report every edit and miss every addition — a template nobody cited has nothing to compare
against, and *the book grew a shape a partner does not have* is what this copy exists to prevent.
A folder hash covers added, removed, renamed and edited at once.

**They are here because the plugins ship without the book beside them.** A partner installs the
marketplace and the libraries and never gets `docs/`. The moment that costs most is the first one:
a new repository whose own documentation is the thing they are about to write, with nothing on
disk to copy from.

**Copy a template rather than writing a page from memory.** Each carries the section order, the
card shape and the furniture every check reads, and a page assembled by hand is one that passes a
review and fails a gate.

| Group | Templates |
| --- | --- |
| `artifacts/` | [`blog/author-template.md`](artifacts/blog/author-template.md) · [`blog/post-template.md`](artifacts/blog/post-template.md) · [`category-template.md`](artifacts/category-template.md) · [`changelog/release-template.md`](artifacts/changelog/release-template.md) · [`common/custom-template.md`](artifacts/common/custom-template.md) · [`common/support-template.md`](artifacts/common/support-template.md) · [`help/article-template.md`](artifacts/help/article-template.md) · [`home-template.md`](artifacts/home-template.md) · [`surface/app-template.md`](artifacts/surface/app-template.md) · [`surface/flow-template.md`](artifacts/surface/flow-template.md) · [`surface/home-template.md`](artifacts/surface/home-template.md) · [`surface/language-template.md`](artifacts/surface/language-template.md) · [`surface/module-template.md`](artifacts/surface/module-template.md) · [`surface/screen-template.md`](artifacts/surface/screen-template.md) · [`surface/unit-template.md`](artifacts/surface/unit-template.md) · [`workstreams/arc-build-template.md`](artifacts/workstreams/arc-build-template.md) · [`workstreams/arc-follow-ups-template.md`](artifacts/workstreams/arc-follow-ups-template.md) · [`workstreams/arc-ideate-template.md`](artifacts/workstreams/arc-ideate-template.md) · [`workstreams/sample-template.md`](artifacts/workstreams/sample-template.md) · [`workstreams/workstream-template.md`](artifacts/workstreams/workstream-template.md) |
| `docs/` | [`behaviors/behaviors-template.md`](docs/behaviors/behaviors-template.md) · [`capabilities/capability-template.md`](docs/capabilities/capability-template.md) · [`capabilities/data-model-template.md`](docs/capabilities/data-model-template.md) · [`capabilities/design-language-capability-template.md`](docs/capabilities/design-language-capability-template.md) · [`capabilities/schema-template.sql`](docs/capabilities/schema-template.sql) · [`capabilities/standard-template.md`](docs/capabilities/standard-template.md) · [`capabilities/surface-map-template.md`](docs/capabilities/surface-map-template.md) · [`compass/compass-organization-template.md`](docs/compass/compass-organization-template.md) · [`compass/compass-product-template.md`](docs/compass/compass-product-template.md) · [`concept/concept-template.md`](docs/concept/concept-template.md) · [`constructs/construct-template.md`](docs/constructs/construct-template.md) · [`constructs/design-language-construct-template.md`](docs/constructs/design-language-construct-template.md) · [`constructs/design-language-reference-template.md`](docs/constructs/design-language-reference-template.md) · [`guides/guide-template.md`](docs/guides/guide-template.md) · [`guides/move-template.md`](docs/guides/move-template.md) · [`guides/test-and-verify-template.md`](docs/guides/test-and-verify-template.md) · [`pages/blocks-template.html`](docs/pages/blocks-template.html) · [`pages/construct-template.html`](docs/pages/construct-template.html) · [`pages/guide-template.html`](docs/pages/guide-template.html) · [`pages/index-template.html`](docs/pages/index-template.html) · [`pages/overview-template.html`](docs/pages/overview-template.html) · [`pages/page-template.html`](docs/pages/page-template.html) · [`purpose/goals-template.md`](docs/purpose/goals-template.md) · [`purpose/how-template.md`](docs/purpose/how-template.md) · [`purpose/readme-template.md`](docs/purpose/readme-template.md) · [`purpose/vision-template.md`](docs/purpose/vision-template.md) · [`purpose/who-template.md`](docs/purpose/who-template.md) · [`purpose/starter-template.md`](docs/purpose/starter-template.md) · [`purpose/what-template.md`](docs/purpose/what-template.md) · [`purpose/why-template.md`](docs/purpose/why-template.md) · [`readmes/area-readme-template.md`](docs/readmes/area-readme-template.md) · [`readmes/domain-readme-template.md`](docs/readmes/domain-readme-template.md) · [`readmes/section-readme-template.md`](docs/readmes/section-readme-template.md) · [`readmes/subdomain-readme-template.md`](docs/readmes/subdomain-readme-template.md) · [`registers/register-template.md`](docs/registers/register-template.md) · [`specs/design-language-spec-sample.json`](docs/specs/design-language-spec-sample.json) · [`specs/design-language-spec-template.json`](docs/specs/design-language-spec-template.json) |
| `plugin/` | [`agent-template.md`](plugin/agent-template.md) · [`hook-template.ts`](plugin/hook-template.ts) · [`lens-template.md`](plugin/lens-template.md) · [`ref-template.md`](plugin/ref-template.md) · [`skill-template.md`](plugin/skill-template.md) |
| `runbook/` | [`runbook-template.md`](runbook/runbook-template.md) |
| `surface/` | [`surface-page-template.html`](surface/surface-page-template.html) |
| `workstream/` | [`approach-template.html`](workstream/approach-template.html) · [`arc-record-template.md`](workstream/arc-record-template.md) · [`arc-template.html`](workstream/arc-template.html) · [`handover-template.md`](workstream/handover-template.md) · [`order-template.md`](workstream/order-template.md) · [`plan-template.md`](workstream/plan-template.md) |

**Never edit a file here.** It is an output. The rule lives in the book's copy, a builder changes
it there, and the export carries it.
