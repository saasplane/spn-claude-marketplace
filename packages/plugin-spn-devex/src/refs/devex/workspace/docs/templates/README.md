<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates",
        "seen": "109f59d8"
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
| `artifacts/` | [`blog/post-template.md`](artifacts/blog/post-template.md) · [`changelog/release-sample.md`](artifacts/changelog/release-sample.md) · [`changelog/release-template.md`](artifacts/changelog/release-template.md) · [`common/custom-template.md`](artifacts/common/custom-template.md) · [`common/support-template.md`](artifacts/common/support-template.md) · [`data/records-sample.md`](artifacts/data/records-sample.md) · [`help/article-sample.md`](artifacts/help/article-sample.md) · [`help/article-template.md`](artifacts/help/article-template.md) · [`surface/app-template.md`](artifacts/surface/app-template.md) · [`surface/cases-sample.md`](artifacts/surface/cases-sample.md) · [`surface/flow-template.md`](artifacts/surface/flow-template.md) · [`surface/home-template.md`](artifacts/surface/home-template.md) · [`surface/module-template.md`](artifacts/surface/module-template.md) · [`workstreams/analytics-sample.md`](artifacts/workstreams/analytics-sample.md) · [`workstreams/analytics-template.md`](artifacts/workstreams/analytics-template.md) · [`workstreams/apps-sample.md`](artifacts/workstreams/apps-sample.md) · [`workstreams/apps-template.md`](artifacts/workstreams/apps-template.md) · [`workstreams/delivery-sample.md`](artifacts/workstreams/delivery-sample.md) · [`workstreams/delivery-template.md`](artifacts/workstreams/delivery-template.md) · [`workstreams/infra-sample.md`](artifacts/workstreams/infra-sample.md) · [`workstreams/infra-template.md`](artifacts/workstreams/infra-template.md) · [`workstreams/overview-sample.md`](artifacts/workstreams/overview-sample.md) · [`workstreams/overview-template.md`](artifacts/workstreams/overview-template.md) · [`workstreams/product-sample.md`](artifacts/workstreams/product-sample.md) · [`workstreams/product-template.md`](artifacts/workstreams/product-template.md) · [`workstreams/surface-sample.md`](artifacts/workstreams/surface-sample.md) · [`workstreams/surface-template.md`](artifacts/workstreams/surface-template.md) |
| `docs/` | [`behaviors/behaviors-template.md`](docs/behaviors/behaviors-template.md) · [`capabilities/capability-sample.md`](docs/capabilities/capability-sample.md) · [`capabilities/capability-template.md`](docs/capabilities/capability-template.md) · [`capabilities/design-language-capability-template.md`](docs/capabilities/design-language-capability-template.md) · [`capabilities/schema-template.sql`](docs/capabilities/schema-template.sql) · [`capabilities/standard-template.md`](docs/capabilities/standard-template.md) · [`compass/compass-organization-template.md`](docs/compass/compass-organization-template.md) · [`compass/compass-product-template.md`](docs/compass/compass-product-template.md) · [`concept/concept-template.md`](docs/concept/concept-template.md) · [`constructs/construct-sample.md`](docs/constructs/construct-sample.md) · [`constructs/construct-template.md`](docs/constructs/construct-template.md) · [`constructs/design-language-construct-template.md`](docs/constructs/design-language-construct-template.md) · [`constructs/design-language-reference-template.md`](docs/constructs/design-language-reference-template.md) · [`guides/guide-sample.md`](docs/guides/guide-sample.md) · [`guides/guide-template.md`](docs/guides/guide-template.md) · [`guides/move-template.md`](docs/guides/move-template.md) · [`guides/test-and-verify-template.md`](docs/guides/test-and-verify-template.md) · [`purpose/goals-template.md`](docs/purpose/goals-template.md) · [`purpose/how-template.md`](docs/purpose/how-template.md) · [`purpose/readme-template.md`](docs/purpose/readme-template.md) · [`purpose/starter-template.md`](docs/purpose/starter-template.md) · [`purpose/vision-template.md`](docs/purpose/vision-template.md) · [`purpose/what-template.md`](docs/purpose/what-template.md) · [`purpose/who-template.md`](docs/purpose/who-template.md) · [`purpose/why-template.md`](docs/purpose/why-template.md) · [`readmes/area-readme-template.md`](docs/readmes/area-readme-template.md) · [`readmes/domain-readme-template.md`](docs/readmes/domain-readme-template.md) · [`readmes/section-readme-template.md`](docs/readmes/section-readme-template.md) · [`readmes/subdomain-readme-template.md`](docs/readmes/subdomain-readme-template.md) · [`registers/register-template.md`](docs/registers/register-template.md) · [`specs/design-language-spec-sample.json`](docs/specs/design-language-spec-sample.json) · [`specs/design-language-spec-template.json`](docs/specs/design-language-spec-template.json) |
| `plugin/` | [`agent-template.md`](plugin/agent-template.md) · [`hook-template.ts`](plugin/hook-template.ts) · [`lens-template.md`](plugin/lens-template.md) · [`ref-template.md`](plugin/ref-template.md) · [`skill-template.md`](plugin/skill-template.md) |
| `runbook/` | [`runbook-template.md`](runbook/runbook-template.md) |
| `workstream/` | [`arc-record-template.md`](workstream/arc-record-template.md) · [`handover-template.md`](workstream/handover-template.md) · [`order-template.md`](workstream/order-template.md) · [`plan-template.md`](workstream/plan-template.md) |

**Never edit a file here.** It is an output. The rule lives in the book's copy, a builder changes
it there, and the export carries it.
