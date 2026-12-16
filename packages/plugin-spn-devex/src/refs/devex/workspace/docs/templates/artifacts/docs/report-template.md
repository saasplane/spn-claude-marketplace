<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Reports and templates · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A REPORT PAGE: one repository, one question, one moment. Read this outline, collect, then write
     docs/05-reports/04-repos/<repo>/<family>.md in the workspace repository, a REPORT page of the workspace's
     private reports site (artifacts/private/reports/). Each run of a family writes its page again, and
     `repo artifacts gen` builds it. The numbers a run measured sit in content/reports/data/.
     Placeholders: {{VERDICT}} the finding in one plain sentence, with the headline number and its unit ·
     {{SUBJECT}} what was measured and on which repository · {{AXIS}} one of the type's axes · {{CAUSE}}
     one cause of records. -->
# Report page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "TOPIC", … } -->`. The site's page unit draws them: the trail, the
     title, and the outline beside the body. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{VERDICT}} |
| `description` | {{SUBJECT}}, ending `Measured <Month D, YYYY>.` |
| `name` | the report's type, such as `Tests report` |
| `keywords`, `personaCodes` | empty |

## Collect

<!-- Run the type's commands from the workspace root and keep their output. A number on the page is one a
     command printed, or one worked out in a Method step that says how; never an estimate. For coverage and
     tests, `spn-devex report refresh write <page>` then puts every number in the page file and the chart
     data in data/analytics/<type>.answers.json; you write the words. Audit, code and docs are read by hand. -->

| Type | Run | Gives |
| --- | --- | --- |
| coverage | `spn-devex coverage measure <repo> --json` | written, built and proved by level; `manual`; `digest`; `measuredAt` |
| tests | `spn-devex behaviours coverage show <repo> --json` | statuses by level; `tiers` and their runs; `manual`; `digest`; `measuredAt` |
| audit | `spnutils apps validate repo`, `spnutils apps validate`, `spnutils apps validate package <name>`; `claude plugin list --json` | each FAIL and WARN of the setup |
| code | `spnutils apps check <package>`, for every project | each departure, by layer and by rule group |
| docs | `spn-devex docs audit check <repo>/docs`, `docs parity check`, `docs topics check`, `docs status check <repo>/docs/02-constructs` | each page's RULE and SOFT findings |

## Body

<!-- The body's blocks, in order. Every part below is a HEADING block of its own level (## or ###) followed
     by its blocks. Leave out a part with nothing in it. -->

### Summary

<!-- Heading: "Summary", level 2. From: the headline numbers. Blocks: PARAGRAPH, the verdict, then at most
     one short paragraph of terms; three or four tiles, ANALYTICS where an answers file feeds the measure
     and FACTS otherwise; a callout (`> [!NOTE] Three largest gaps`) of the three largest gaps. Reader gets: where the repository stands,
     on the first screen, alone. -->

### Findings

<!-- Heading: "Findings", level 2, then one level-3 HEADING per axis. From: the type's output, cut by its
     axes. Blocks: one pipe table per axis, its caption a `Table: caption words` line under it; a chart above its table where one draws it.
     Reader gets: where the gaps sit.
     coverage   Repository · Apps · Packages
     tests      By tier (from `tiers`) · Repository · Apps · Packages
     audit      By area · Plugins · Repository · Apps · Packages
     code       By layer · By rule group · Repository · Apps · Packages
     docs       Standards · Status · Rules
     Coverage and tests add one PARAGRAPH for the rows proved by hand (`manual`). -->

{{AXIS}}

### Records

<!-- Heading: "Records", level 2, then one level-3 HEADING per cause. From: each FAIL, gap or `manual`
     row. Blocks: a LIST under each cause, one item per file: where it is, one plain sentence, its id, and
     who decides. Never a table. Reader gets: the work list. -->

{{CAUSE}}

### Measured

<!-- Heading: "Measured", level 2, then level 3 "Scope", "Measure again" and "Not looked at", each a LIST.
     Scope: what was read, and whether the working tree was clean. Measure again: the Collect commands you
     ran, then `Digest: sha256:<hex>`, or one item saying why there is none. Not looked at: what this
     report did not read. Reader gets: how to trust the numbers, and how to get them again. -->

### Recommendations

<!-- Heading: "Recommendations", level 2, then level 3 "Agent closes", "Closes and flags" and "Needs you",
     the last with its count, such as "Needs you — 4 records, in 2 decisions". Blocks: a LIST under each;
     an item opens with a verb, names the command or the file, and says which rule allows it. Under Needs
     you, one item per decision: the question, then its options as a nested numbered LIST. Reader gets:
     what happens next, and what waits for them. -->
