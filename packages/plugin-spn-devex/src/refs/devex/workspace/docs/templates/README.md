<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates",
        "seen": "cb7bcff1"
      }
    ]
  }
}
-->
# The templates, as a partner has them

**Find what you are about to write, and open its template.** A template's `agentInstructions` say how the page is prepared, and what
stands below its head is what you copy. Where a sample is named, read it once before you write: it shows how full a good page is. The
blocks a page may hold are in [the blocks reference](../blocks.md).

## A page of a site

The site owns the layout: the head, the rail, the drawn sections and their order. A writer owns the words of the written part and nothing else. *Written and drawn* means the page adds what its records hold beside your words, so you never type a status, a count or a list the records already have. A sample stands beside its template.

| Site | Page | Its words | Where they live, or what it is drawn from | Template | Sample |
| --- | --- | --- | --- | --- | --- |
| `DOCS` | `HOME` · `CATEGORY_INDEX` | drawn | the site's records |  |  |
| `DOCS` | `CONCEPT` | written | `CONCEPT.md` | `docs/concept/concept-template.md` |  |
| `DOCS` | `CATEGORY` | written | the folder's `README.md` | `docs/readmes/section-readme-template.md` · `docs/readmes/area-readme-template.md` · `docs/readmes/domain-readme-template.md` · `docs/readmes/subdomain-readme-template.md` |  |
| `DOCS` | `SEAT`, `PURPOSE` | written | `docs/01-purpose/*.md` | `docs/purpose/why-template.md` · `docs/purpose/vision-template.md` · `docs/purpose/who-template.md` · `docs/purpose/what-template.md` · `docs/purpose/how-template.md` · `docs/purpose/goals-template.md` |  |
| `DOCS` | `SEAT`, `CONSTRUCT` | written | `docs/02-constructs/**/*.md` | `docs/constructs/construct-template.md` | `construct-sample.md` |
| `DOCS` | `SEAT`, `COMPASS` | written | `docs/02-constructs/compass.md`, and one for each product | `docs/compass/compass-organization-template.md` · `docs/compass/compass-product-template.md` |  |
| `DOCS` | `SEAT`, `BEHAVIORS` | written | `docs/03-behaviors/**/*.md` | `docs/behaviors/behaviors-template.md` |  |
| `DOCS` | `SEAT`, `RULES` | written | `docs/registers/rules.md` | `docs/registers/register-template.md` |  |
| `DOCS` | `SEAT`, `DECISIONS` | written | `docs/registers/decisions.md` | `docs/registers/register-template.md` |  |
| `DOCS` | `SEAT`, `GLOSSARY` | drawn | the Terms tables of the constructs |  |  |
| `GUIDE` | `HOME` · `CATEGORY_INDEX` · `CATEGORY` | drawn | the site's records |  |  |
| `GUIDE` | `TOPIC` | written | the `GUIDE_TASK` record, `body.md` | `docs/guides/guide-template.md` · `docs/guides/move-template.md` · `docs/guides/test-and-verify-template.md` | `guide-sample.md` |
| `HELP` | `HOME` · `CATEGORY_INDEX` · `CATEGORY` | drawn | the site's records |  |  |
| `HELP` | `TOPIC` | written | the `HELP_ARTICLE` record, `body.md` | `artifacts/help/article-template.md` | `article-sample.md` |
| `CHANGELOG` | `HOME` · `RELEASE_INDEX` | drawn | the site's records |  |  |
| `CHANGELOG` | `RELEASE` | written | the `CHANGELOG_RELEASE` record, `body.md` | `artifacts/changelog/release-template.md` | `release-sample.md` |
| `BLOG` | `HOME` · `CATEGORY_INDEX` · `CATEGORY` · `AUTHOR_INDEX` · `AUTHOR` | drawn | the site's records |  |  |
| `BLOG` | `POST` | written | the `BLOG_POST` record, `body.md` | `artifacts/blog/post-template.md` |  |
| `SURFACE` | `HOME` | written and drawn | the `SITE_PAGE` record, `body.md` | `artifacts/surface/home-template.md` |  |
| `SURFACE` | `LANGUAGE` | drawn | the design language's `spdl.json` |  |  |
| `SURFACE` | `TOPIC` | written | the `SITE_PAGE` record, `body.md` | `artifacts/surface/module-template.md` · `artifacts/surface/app-template.md` · `artifacts/surface/flow-template.md` |  |
| `SURFACE` | `UNIT` · `SCREEN` | drawn | the code's own units and screens |  |  |
| `INSIGHTS` | `HOME` · `DASHBOARD` · `REPORT` | drawn | the insights dataset |  |  |
| `DATA` | `HOME` · `DATASET` · `TYPE` · `RECORD` · `ASSETS` · `ASSET` | drawn | the datasets the site registers |  |  |
| `WORKSTREAMS` | `HOME` | drawn | the workstreams' records |  |  |
| `WORKSTREAMS` | `WORKSTREAM` | written and drawn | the `WORKSTREAMS_OVERVIEW` record, `body.md` | `artifacts/workstreams/overview-template.md` | `overview-sample.md` |
| `WORKSTREAMS` | `DOMAIN`, `PRODUCT` | written and drawn | the `SITE_PAGE` record of the page, `body.md` | `artifacts/workstreams/product-template.md` | `product-sample.md` |
| `WORKSTREAMS` | `DOMAIN`, `SURFACE` | written and drawn | the `SITE_PAGE` record of the page, `body.md` | `artifacts/workstreams/surface-template.md` | `surface-sample.md` |
| `WORKSTREAMS` | `DOMAIN`, `APPS` | written and drawn | the `SITE_PAGE` record of the page, `body.md` | `artifacts/workstreams/apps-template.md` | `apps-sample.md` |
| `WORKSTREAMS` | `DOMAIN`, `INFRA` | written and drawn | the `SITE_PAGE` record of the page, `body.md` | `artifacts/workstreams/infra-template.md` | `infra-sample.md` |
| `WORKSTREAMS` | `DOMAIN`, `ANALYTICS` | written and drawn | the `SITE_PAGE` record of the page, `body.md` | `artifacts/workstreams/analytics-template.md` | `analytics-sample.md` |
| `WORKSTREAMS` | `DELIVERY` | written and drawn | each release's note, the `WORKSTREAMS_RELEASE` record, `note.md` | `artifacts/workstreams/delivery-template.md` | `delivery-sample.md` |
| `WORKSTREAMS` | `ARC` | drawn | the arc's records; a workstream of the old shape only |  |  |
| `CUSTOM` | `HOME` | written | the `SITE_PAGE` record, `body.md` | `artifacts/common/custom-template.md` |  |
| `CUSTOM` | `SUPPORT` | written and drawn | the `SITE_PAGE` record, `body.md` | `artifacts/common/support-template.md` |  |
| `CUSTOM` | `NOT_FOUND` | drawn | the viewer |  |  |
| every site but `CUSTOM` | `SEARCH` · `NOT_FOUND` | drawn | the viewer |  |  |
| every site | `CUSTOM` | written | the `SITE_PAGE` record, `body.md` | `artifacts/common/custom-template.md` |  |

## Every other Markdown file

Written means you write it, from its template where it has one. Made means a command writes it, so an edit by hand is lost at the next run, unless the note says the file is yours after the first.

| File | Lives | How it comes to be | Template | Sample | Note |
| --- | --- | --- | --- | --- | --- |
| a template's copy, and the two indexes | the book's `templates/` and the plugin's `refs/devex/workspace/docs/templates/` | made |  |  | a template is written in the book; `spn-devex restates files write` makes the copies and the indexes |
| a fixture of a test | `tests/**/fixtures/`, or beside the spec that reads it | written, no template |  |  | it holds what its test needs and no more |
| `CLAUDE.md`, and the rules beside it | a repository's root and `.claude/saasplane/` | made |  |  | `spnutils repo agent-sync` |
| `SECURITY.md` | a repository's root | made |  |  | `spnutils repo agent-sync` |
| third-party notices | a repository's root or a package's | made |  |  | the build that ships the code of others |
| the workspace's own README | `.spndevex/README.md` | made |  |  | `spnutils workspace init` and `workspace agent-sync` |
| a text of a record | `data/**/records/<record-type>/<id>/<field>.md` | written |  |  | the template of its page type, in the table above; a record type of your own takes the closest one, or the blocks reference alone |
| a message in a sample conversation | `data/**/records/support-message/<id>/words.md` | written, no template |  |  | it is what one person said, in their words |
| a dataset's or a site's README | `data/datasets/<code>/`, `data/sites/<code>/` | written | `docs/readmes/dataset-readme-template.md` |  |  |
| where media came from and its licence | `LICENSES.md` or `SOURCES.md` beside the files | written, no template |  |  | one section for each folder of files: the source, the day its licence was read, and what the licence asks |
| a runbook | a `runbooks/` folder of the docs tree or of a plugin | written | `runbook/runbook-template.md` |  |  |
| the concept | `CONCEPT.md` | written | `docs/concept/concept-template.md` |  | then `spnutils repo docs concept` makes the parts it draws from the Purpose pages |
| the Purpose pages | `docs/01-purpose/` | written | `docs/purpose/why-template.md` · `docs/purpose/vision-template.md` · `docs/purpose/who-template.md` · `docs/purpose/what-template.md` · `docs/purpose/how-template.md` · `docs/purpose/goals-template.md` |  |  |
| the Purpose README | `docs/01-purpose/README.md` | written | `docs/purpose/readme-template.md` · `docs/purpose/starter-template.md` |  |  |
| a folder's README in the docs tree | `docs/<seat>/**/README.md` | written | `docs/readmes/section-readme-template.md` · `docs/readmes/area-readme-template.md` · `docs/readmes/domain-readme-template.md` · `docs/readmes/subdomain-readme-template.md` |  | by the folder's depth |
| a Compass | `docs/02-constructs/compass.md`, and one for each product | written | `docs/compass/compass-organization-template.md` · `docs/compass/compass-product-template.md` |  |  |
| a construct | `docs/02-constructs/` | written | `docs/constructs/construct-template.md` · `docs/constructs/design-language-construct-template.md` · `docs/constructs/design-language-reference-template.md` | `construct-sample.md` | the last two for a design language's own pages |
| a behaviours file | `docs/03-behaviors/` | written | `docs/behaviors/behaviors-template.md` |  |  |
| a capability chapter | `docs/04-capabilities/` | written | `docs/capabilities/capability-template.md` · `docs/capabilities/standard-template.md` · `docs/capabilities/design-language-capability-template.md` | `capability-sample.md` | the second for a chapter of rules, the third for a design language's |
| a register | `docs/registers/` | written | `docs/registers/register-template.md` |  |  |
| the docs map | `docs/README.md` | written, no template |  |  | one table: each folder of the tree and the question it answers |
| a skill | `skills/<name>/SKILL.md` | written | `plugin/skill-template.md` |  |  |
| a step of a skill | `skills/<name>/steps/<step>.md` | written | `plugin/step-template.md` |  |  |
| a helper agent | `agents/<name>.md` | written | `plugin/agent-template.md` |  |  |
| a lens | `refs/**/lenses/` | written | `plugin/lens-template.md` |  |  |
| a reference of a plugin | `refs/` | written | `plugin/ref-template.md` |  |  |
| an arc's plan, a handover, an order | the arc's notes, in a workstream of the old shape | written | `workstream/plan-template.md` · `workstream/handover-template.md` · `workstream/order-template.md` |  | a handover is also the reply that ends a window, and an order of the new shape comes from `spn-devex workstream order brief` |
| an arc's record | `arcs/<arc>/` | made | `workstream/arc-record-template.md` |  | the `workstream` commands; read the template to know the files |
| a repository's, an app's or a package's README | beside its manifest | made |  |  | `spnutils apps scaffold`, `infra scaffold` or `workspace init` writes the first one from its own template, and it is yours from then on; keep its headings when you add to it |
| a package's changelog | `CHANGELOG.md` beside its manifest | written, no template |  |  | a line under *Unreleased* for each change a consumer meets: what it is, then what they do. A breaking one says so first |
| how to contribute | `CONTRIBUTING.md` | written, no template |  |  | one page for a repository, and it links the guides and repeats none of them |
| a list a package's code cites | `packages/<package>/docs/` | written, no template |  |  | its first paragraph says what a row is and when one leaves; the code that follows a row names the file |
| a page a command copies out | `assets/` of the app that ships the command | written, no template |  |  | it is written for the person who finds it where the command puts it: what the folder is, and what may be changed in it |
| sample words a showcase draws | `public/content/`, or beside the showcase's example | written, no template |  |  | it shows a block at work, in the words of the sample brand; the template of the page it stands for says how it reads |

## A record written by a command

A command writes the record, so there is no page to copy. Its template shows every member and what to ask before writing it.

| You write | Template |
| --- | --- |
| the organization record | `artifacts/data/organization-record-template.md` |

## Samples with no template

Records and showcase cases are data, so they have no page to copy. Each has a finished sample that shows how full a set should be.

| You write | Sample |
| --- | --- |
| the records of one type | `artifacts/data/records-sample.md` |
| the showcase cases of one unit | `artifacts/surface/cases-sample.md` |

## About this copy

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
| `artifacts/` | [`blog/post-template.md`](artifacts/blog/post-template.md) · [`changelog/release-sample.md`](artifacts/changelog/release-sample.md) · [`changelog/release-template.md`](artifacts/changelog/release-template.md) · [`common/custom-template.md`](artifacts/common/custom-template.md) · [`common/support-template.md`](artifacts/common/support-template.md) · [`data/organization-record-template.md`](artifacts/data/organization-record-template.md) · [`data/records-sample.md`](artifacts/data/records-sample.md) · [`help/article-sample.md`](artifacts/help/article-sample.md) · [`help/article-template.md`](artifacts/help/article-template.md) · [`surface/app-template.md`](artifacts/surface/app-template.md) · [`surface/cases-sample.md`](artifacts/surface/cases-sample.md) · [`surface/flow-template.md`](artifacts/surface/flow-template.md) · [`surface/home-template.md`](artifacts/surface/home-template.md) · [`surface/module-template.md`](artifacts/surface/module-template.md) · [`workstreams/analytics-sample.md`](artifacts/workstreams/analytics-sample.md) · [`workstreams/analytics-template.md`](artifacts/workstreams/analytics-template.md) · [`workstreams/apps-sample.md`](artifacts/workstreams/apps-sample.md) · [`workstreams/apps-template.md`](artifacts/workstreams/apps-template.md) · [`workstreams/delivery-sample.md`](artifacts/workstreams/delivery-sample.md) · [`workstreams/delivery-template.md`](artifacts/workstreams/delivery-template.md) · [`workstreams/infra-sample.md`](artifacts/workstreams/infra-sample.md) · [`workstreams/infra-template.md`](artifacts/workstreams/infra-template.md) · [`workstreams/overview-sample.md`](artifacts/workstreams/overview-sample.md) · [`workstreams/overview-template.md`](artifacts/workstreams/overview-template.md) · [`workstreams/product-sample.md`](artifacts/workstreams/product-sample.md) · [`workstreams/product-template.md`](artifacts/workstreams/product-template.md) · [`workstreams/surface-sample.md`](artifacts/workstreams/surface-sample.md) · [`workstreams/surface-template.md`](artifacts/workstreams/surface-template.md) |
| `docs/` | [`behaviors/behaviors-template.md`](docs/behaviors/behaviors-template.md) · [`capabilities/capability-sample.md`](docs/capabilities/capability-sample.md) · [`capabilities/capability-template.md`](docs/capabilities/capability-template.md) · [`capabilities/design-language-capability-template.md`](docs/capabilities/design-language-capability-template.md) · [`capabilities/schema-template.sql`](docs/capabilities/schema-template.sql) · [`capabilities/standard-template.md`](docs/capabilities/standard-template.md) · [`compass/compass-organization-template.md`](docs/compass/compass-organization-template.md) · [`compass/compass-product-template.md`](docs/compass/compass-product-template.md) · [`concept/concept-template.md`](docs/concept/concept-template.md) · [`constructs/construct-sample.md`](docs/constructs/construct-sample.md) · [`constructs/construct-template.md`](docs/constructs/construct-template.md) · [`constructs/design-language-construct-template.md`](docs/constructs/design-language-construct-template.md) · [`constructs/design-language-reference-template.md`](docs/constructs/design-language-reference-template.md) · [`guides/guide-sample.md`](docs/guides/guide-sample.md) · [`guides/guide-template.md`](docs/guides/guide-template.md) · [`guides/move-template.md`](docs/guides/move-template.md) · [`guides/test-and-verify-template.md`](docs/guides/test-and-verify-template.md) · [`purpose/goals-template.md`](docs/purpose/goals-template.md) · [`purpose/how-template.md`](docs/purpose/how-template.md) · [`purpose/readme-template.md`](docs/purpose/readme-template.md) · [`purpose/starter-template.md`](docs/purpose/starter-template.md) · [`purpose/vision-template.md`](docs/purpose/vision-template.md) · [`purpose/what-template.md`](docs/purpose/what-template.md) · [`purpose/who-template.md`](docs/purpose/who-template.md) · [`purpose/why-template.md`](docs/purpose/why-template.md) · [`readmes/area-readme-template.md`](docs/readmes/area-readme-template.md) · [`readmes/dataset-readme-template.md`](docs/readmes/dataset-readme-template.md) · [`readmes/domain-readme-template.md`](docs/readmes/domain-readme-template.md) · [`readmes/section-readme-template.md`](docs/readmes/section-readme-template.md) · [`readmes/subdomain-readme-template.md`](docs/readmes/subdomain-readme-template.md) · [`registers/register-template.md`](docs/registers/register-template.md) · [`specs/design-language-spec-sample.json`](docs/specs/design-language-spec-sample.json) · [`specs/design-language-spec-template.json`](docs/specs/design-language-spec-template.json) |
| `plugin/` | [`agent-template.md`](plugin/agent-template.md) · [`hook-template.ts`](plugin/hook-template.ts) · [`lens-template.md`](plugin/lens-template.md) · [`ref-template.md`](plugin/ref-template.md) · [`skill-template.md`](plugin/skill-template.md) · [`step-template.md`](plugin/step-template.md) |
| `runbook/` | [`runbook-template.md`](runbook/runbook-template.md) |
| `workstream/` | [`arc-record-template.md`](workstream/arc-record-template.md) · [`handover-template.md`](workstream/handover-template.md) · [`order-template.md`](workstream/order-template.md) · [`plan-template.md`](workstream/plan-template.md) |

**Never edit a file here.** It is an output. The rule lives in the book's copy, a builder changes
it there, and the export carries it.
