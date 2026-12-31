<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md",
        "seen": "5ed66ad4"
      }
    ]
  }
}
-->

# Writing a page — the runbook

**Source of truth:** the artifacts chapter (`04-capabilities/01-devex/05-workspace/04-docs/05-pages.md`), RULE.DEVEX.WORKSPACE.560. This file restates it as one runbook and adds no rule. **The book governs.** Read it when you are about to write a page, any page the developer will open: it says which template, which command, and what makes the page done.

**What a page says, to whom, and what it helps them decide is agreed before it is written** (`RULE.DEVEX.WORKSPACE.835` · MUST · skill:spn-devex/build). State the three in a few lines and let the developer agree or correct them. An ask that already says all three needs no second agreement, and neither does a fix to a page that exists.

**Every page starts from the Markdown template of its kind, never from an empty file** (`RULE.DEVEX.WORKSPACE.554` · MUST · check:doc-check). A template is one head and the clean page below it: the head's `agentInstructions` says how the page is prepared, and the body holds its headings and its `{placeholders}`. Every rule for filling it is stated once in the book and restated in the refs, and none is repeated in a template. A kind with no template of its own is a custom page of content blocks alone. A data page, such as an Insights report or dashboard, has neither template nor page to write: the agent appends records. The page kinds and their templates are listed in `refs/devex/workspace/artifacts.md`.

**A page that reaches the developer holds no placeholder and no empty section.** A `{…}` left from a template, a word of its head, a heading with nothing under it and a section whose only content is a placeholder are each a finding, and a reply that links such a page is refused.

## The six steps

1. **Pick.** The kind of page decides the template. [The map of every kind](templates/README.md) has a row for each page type of each site and for every other Markdown file, with its template, its sample, or the command that makes it. The table below adds the command that makes each page.

   | The page is | Its template | Made by | Lives |
   | --- | --- | --- | --- |
   | a workstream's approach page, in the old shape (a workstream of the new shape has none: its first page is the Overview, then a page for each domain it uses, then Delivery, each from the workstream rows below) | none: the tool writes it from its own skeleton | `workstream open`, not a `page new` kind | the workstream's folder, `approach.html` |
   | an arc's page, in the old shape | none: the `arc` skeleton in the tool's code | `docs page add arc`, or the arc's own write | `notes/<arc>/preview.html` |
   | the index of an old `docs/artifacts/` folder, or of an arc's samples in the old shape | none: drawn from the pages on disk | `docs index write` | that folder's `index.html`, or `samples/index.html` |
   | a surface page, for review | none: a `page` | `docs page add page`; in a workstream of records it is a sample record, `workstream sample add` | the workstream's records; in the old shape, `notes/<arc>/samples/` |
   | a page of a Surface site | `refs/devex/workspace/docs/templates/artifacts/surface/`: `home-template.md`, `module-template.md`, `app-template.md`, `flow-template.md` | `spnutils data site page add <site> --kind <page type>` (the Surface page types are HOME, LANGUAGE, TOPIC, UNIT, SCREEN and SEARCH, beside the shared CUSTOM; a module, an app and a flow are TOPIC pages; LANGUAGE, UNIT, SCREEN and SEARCH pages are generated and have no template) | `data/sites/surface/records/site-page/<id>/body.md`, the slug being the page's path: `home`, `language/…`, `modules/<code>/…`, `apps/<package>/…` |
   | a construct, overview, guide or Concept page | its own template | `spnutils data site refresh <code>`, which draws it from its seat file or its record | the site's dataset, `data/sites/<code>/` |
   | `CONCEPT.md` | `refs/devex/workspace/docs/templates/docs/concept/concept-template.md` | copy the template to the repository root; the `ideate` skill's Outline says what Domains holds for the node's kind | the repository root |
   | a Purpose section's README, or a domain's | `refs/devex/workspace/docs/templates/docs/readmes/section-readme-template.md`, `area-readme-template.md`, by the category's depth | copy the template | `docs/01-purpose/README.md`, or the domain's `README.md` |
   | a domain README | `refs/devex/workspace/docs/templates/docs/readmes/domain-readme-template.md` | copy the template; one section for each chapter | `docs/<seat>/<NN-domain>/README.md` |
   | a subdomain README | `refs/devex/workspace/docs/templates/docs/readmes/subdomain-readme-template.md` | copy the template; a `##` for each reading path, a `###` for each chapter | `docs/<seat>/<NN-domain>/<NN-part>/README.md` |
   | a construct seat | `refs/devex/workspace/docs/templates/docs/constructs/construct-template.md` | copy the template | `docs/02-constructs/<domain>/<NN-name>.md` |
   | a behaviors file | `refs/devex/workspace/docs/templates/docs/behaviors/behaviors-template.md` | copy the template | `docs/03-behaviors/<domain>/<NN-name>.md` |
   | a capability chapter | `refs/devex/workspace/docs/templates/docs/capabilities/capability-template.md` | copy the template | `docs/04-capabilities/<domain>/<package>/<NN-construct>.md` |
   | a guide, a move guide, a test-and-verify guide | `refs/devex/workspace/docs/templates/docs/guides/guide-template.md`, `move-template.md`, `test-and-verify-template.md` | `spnutils data record add <dataset> guide-task`, the guides items dataset's `GUIDE_TASK` record | `data/datasets/<code>/records/guide-task/<id>/body.md`, or `docs/05-guides/` |
   | a decisions register | `refs/devex/workspace/docs/templates/docs/registers/register-template.md` | copy the template; `spn-devex docs id take` numbers a row | `docs/registers/decisions.md` |
   | a blog post | `refs/devex/workspace/docs/templates/artifacts/blog/post-template.md` | `spnutils data record add <dataset> blog-post`, the blog items dataset's `BLOG_POST` record | `data/datasets/<code>/records/blog-post/<id>/body.md` |
   | a changelog entry | `refs/devex/workspace/docs/templates/artifacts/changelog/release-template.md` | `spnutils data record add <dataset> changelog-release`, the changelog items dataset's `CHANGELOG_RELEASE` record | `data/datasets/<code>/records/changelog-release/<id>/body.md` |
   | a help article | `refs/devex/workspace/docs/templates/artifacts/help/article-template.md` | `spnutils data record add <dataset> help-article`, the help items dataset's `HELP_ARTICLE` record | `data/datasets/<code>/records/help-article/<id>/body.md` |
   | a Compass page, the organization's or a product's | `refs/devex/workspace/docs/templates/docs/compass/compass-organization-template.md` or `compass-product-template.md` | copy the template; each section stands in one place | the seat `docs/02-constructs/compass.md`, or a child of the product's page |
   | a home, a category or an author page of a site | none: it is drawn from the site's records | `spnutils data record add <dataset> <record type>` for the record | the site's or the items' dataset |
   | a report, a dashboard or a run page of the Insights site | none: it is a **data page**, drawn from the records of the insights dataset, so there is nothing to write (`RULE.DEVEX.WORKSPACE.719` · MUST · skill:spn-devex/build) and nothing for it to start from (`RULE.DEVEX.WORKSPACE.720` · MUST · skill:spn-devex/build). The agent appends the records and the optional note, and the `report` skill says which | `spnutils data record add <dataset> <definition>`; the viewer draws the page from the records | the insights dataset in `data/datasets/` |
   | a workstream's Overview | `refs/devex/workspace/docs/templates/artifacts/workstreams/overview-template.md`: Why (the problem), What (the outcome, domain by domain), How (the parts, then `### What changes where`, one folder tree of repositories and their main folders) and Risks; the rest is drawn. A folder tree is a `tree` fence, never `text`, which the write refuses | `spn-devex workstream overview write`; a hand edit is refused (`RULE.DEVEX.WORKSPACE.732` · MUST · skill:spn-devex/build) | the Overview record of `<org>-workstreams` |
   | a domain page of a workstream | `refs/devex/workspace/docs/templates/artifacts/workstreams/product-template.md`, `surface-template.md`, `apps-template.md`, `infra-template.md` or `analytics-template.md`: Today, Proposed and Where it lands | `spn-devex workstream page add` and `page write` | the page's record |
   | a custom page of a workstream | `refs/devex/workspace/docs/templates/artifacts/common/custom-template.md` | the same two commands | the page's record |
   | a release's note, on Delivery | `refs/devex/workspace/docs/templates/artifacts/workstreams/delivery-template.md` | `spn-devex workstream release write` | the release's record |
   | an arc's plan, in the old shape | `refs/devex/workspace/docs/templates/workstream/plan-template.md` | copy the template at the go, keeping only the sections the arc needs | `notes/<arc>/plan.md` |
   | a handover | `refs/devex/workspace/docs/templates/workstream/handover-template.md` | copy the template into the reply and the arc's log | the arc's log, and the reply |
   | an order, in the old shape | `refs/devex/workspace/docs/templates/workstream/order-template.md` | `spn-devex workstream go write`, which writes the front matter | `notes/<arc>/orders/<part>.md` |
   | an order, in the new shape (front matter: change, order, repository, branch, model, claim, steps WRITE · GENERATE · REVIEW · TEST · PROVE · LAND, blockedBy; sections: the repository and change table, **Patch entries** keyed by kind, **The rule**, **Steps**, **Claim and review**) | the same template | `spn-devex workstream order brief <order>` writes the brief from the order's record, and `order report write` folds the report back | the order's `brief.md` and `report.md`, by reference from its record |
   | a workstreams home, and Delivery's own sections | none: drawn from the records | nothing writes it | the site |
   | an arc record | `refs/devex/workspace/docs/templates/workstream/arc-record-template.md` | the `workstream` commands write it; read the template to know the files | `arcs/<arc>/` and `notes/<arc>/` |
   | anything else | none: the `page` skeleton in the tool's code | `docs page add page` | where its subject is |

2. **Start.** `spn-devex docs page write <seat>` for a page that comes from a seat. `spn-devex docs page add <arc|page> <path> [--name <name>] [--workstream <NNN-subject>] [--arc <arc>]` for a hand page (the two kinds `page new` knows; the book keeps no HTML template for either): it writes the kind's skeleton, fills the workspace's name, the numbered names, the breadcrumb's links, the stylesheet and script links at the newest cut with their hashes, today's date and the arc's and workstream's links, refuses a path that exists, and prints each placeholder still left with the line of the template's comment that explains it. 

   **Where the kind has a Markdown template, read its head's `agentInstructions` first, whole.** Do what it says before writing. Then copy the file from its first line below the head: a page of a site and a text of a record carry no head, and a docs file gets one of its own.

   Where the page comes from the tool's own skeleton, read the page `page new` wrote: the comment at its top says what each placeholder is, and the skeleton holds one heading, one standfirst and one section, which you grow to the sections the page needs. Then open the kind's finished sample, `<kind>-sample.md` beside the template, and read how deep its sections go and which blocks carry them. Where a kind has no sample, open one real page of the same kind. A sample is opened only when its kind is written, and its words are never copied: a line kept from one is a finding.

   **List what is known before you write** (`RULE.DEVEX.WORKSPACE.837` · MUST · skill:spn-devex/build). It holds for a page, a dataset and the cases of a showcase unit alike. Read the developer's words and decisions, each answered question, the contract's fields and states, the code, the construct that owns the subject, the pages beside this one and the dataset, and write one short line for each thing found. Each item ends in the work, or is left out with a reason in a few words. What is not known is asked or marked open, never invented. An answered question's result is written into the Overview and each page it touches, as a plain statement of what will be, and its record names those pages (`writtenInIds`). The list is a working note, never on the page, and it goes to the reader who checks the work. It asks for coverage, never length: no page, dataset or unit has a least number of lines, words, records or cases.

3. **Fill.** The masthead's three levels first (Title, Description, Summary), which you write yourself and keep current as the page grows (`RULE.DEVEX.WORKSPACE.205` · MUST · check:doc-check). Then each section: its block by rule 549 (`blocks.md`: any block, picked by what the reader does at that place), its figure by rule 548, its words by the voice. A page for the people who build carries both, in this order: the plain words, then the contract, the screen or the figure a decision needs. Plain words never mean leaving the shape out. Every placeholder is filled and every section holds something, or the section is removed where the kind allows it. A section is never left with its heading and a placeholder.

4. **Check.** `spn-devex docs page check <file>`: no placeholder, no empty section, no finding. Act on every hint too; a hint is the block or figure the page should have used. Where `docs page write` named an overview it leaves owed, rewrite that overview's sections from the construct page as it now reads, then `spn-devex docs page stamp <overview>`, in the same work and unasked (`RULE.DEVEX.WORKSPACE.581` · MUST · check:doc-check).

5. **Look.** `spn-devex docs page look <file>`, in light and in dark, at the Mac widths of the Docs look. A page you have not looked at is a page you have not seen.

6. **Hand on.** Hand the developer a site's page by its address on the local site, and a file by its whole `file:///` address. In the old shape, link an arc's page from the approach page's Plan row and its samples from the arc's page; a samples folder holds HTML pages only.

## A docs site is drawn, never written

A repository's docs site is drawn from its `docs/` by one map, so you write the seat file and never the site page. `doc-sets.md` § *The docs site* holds the map from each seat file to its page and its menu, and § *The sites by kind* says which sites each kind of repository builds. A repository holds a site only where its kind takes that site, at `data/sites/<code>/`, and a page's source is a seat file, a record or a record's Markdown body (`RULE.DEVEX.WORKSPACE.221` · MUST · check:corpus). A page of a public site links to no seat file and no private page (`RULE.DEVEX.WORKSPACE.555` · MUST · check:doc-check). A Surface site's pages are written by the agent and kept true, never built by a generator; its page types are HOME, LANGUAGE, TOPIC, UNIT, SCREEN and SEARCH, a LANGUAGE page is drawn from the language file, UNIT and SCREEN pages from the code, and none of the three is typed, and a unit, a screen or a design not built yet is drawn by `::surface-unit`, `::surface-screen` or `::surface-tree` on the repository's dataset (`RULE.DEVEX.WORKSPACE.652` · MUST · skill:spn-devex/build), (`RULE.DEVEX.WORKSPACE.688` · MUST · skill:spn-surface/design), (`RULE.DEVEX.WORKSPACE.690` · MUST · skill:spn-surface/design). A workstream's page is Markdown in three zones, and its heading is a noun of one or two words, never a sentence (`RULE.DEVEX.WORKSPACE.694` · MUST · check:doc-check) and (`RULE.DEVEX.WORKSPACE.695` · MUST · check:artifact-workstream-outline.spec.ts). A workspace's docs site also holds a Compass, a page of the kind `COMPASS` whose file holds only its head and whose rows the site's build fills from what the estate and the repositories declare (`RULE.DEVEX.WORKSPACE.683` · MUST · skill:spn-devex/build) and (`RULE.DEVEX.WORKSPACE.685` · MUST · skill:spn-devex/build). An overview is written for somebody new, and it explains each house word where the page first uses it.

**A domain's mark is yours to pick, once** (`RULE.DEVEX.WORKSPACE.817` · MUST · skill:spn-devex/build). A top domain's `README.md` names an `icon` and a `hue` in its head, and the site draws the domain's card with them. Read the marks its sibling domains already take, then pick: the icon shows the domain's subject, the hue and icon differ from every sibling's, and red, orange and gold are kept for a domain about risk or failure. A mark already picked is never changed to make room for a new one.

## While the tools change

When the work changes the tools themselves, a command, a check or the stylesheet, run them from the branch's source (`node packages/plugin-spn-devex/src/scripts/cli.ts …`), check each step on the arc's samples, and build, cut (only if a stylesheet changed) and run the touched tests once at the end (RULE.DEVEX.WORKSPACE.559).
