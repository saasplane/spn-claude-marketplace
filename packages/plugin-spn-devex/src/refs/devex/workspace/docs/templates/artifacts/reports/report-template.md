<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Reports and templates · § The templates — the pages, and the two seat files behind them
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- spn:template {
  "kinds": [
    "REPORTS_REPORT"
  ],
  "head": "REPORT",
  "rail": false,
  "sections": [
    {
      "heading": "Summary",
      "required": true,
      "blocks": [
        "PARAGRAPH",
        "ANALYTICS",
        "FACTS",
        "CALLOUT"
      ],
      "subsections": [
        {
          "heading": "Top gaps",
          "required": false,
          "blocks": [
            "LIST"
          ]
        }
      ]
    },
    {
      "heading": "Findings",
      "required": true,
      "blocks": [
        "TABLE",
        "ANALYTICS",
        "DIAGRAM",
        "PARAGRAPH"
      ],
      "subsections": [
        {
          "repeat": {
            "min": 1,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one axis of the report's type, in order: coverage - Repository, Apps, Packages (Name | Written | Built | Proved | Not written | Not built | Not proved); tests - By tier (Tier | Runs | Written | Built | SUCCESS | FAILED | PENDING | PLANNED), then Repository, Apps, Packages (Name | Written | Built | SUCCESS | FAILED | PENDING | PLANNED); audit - By area (Area | Checks | PASS | WARN | FAIL), Plugins (Plugin | Declared | Installed | Source | State), Repository, Apps, Packages (Name | Checks | PASS | WARN | FAIL); code - By layer (Layer | Checks | PASS | WARN | FAIL), By rule group (Group | ...), Repository, Apps, Packages; docs - Standards (Docs folder | Pages | PASS | WARN | FAIL), Status (Docs folder | Pages | DONE | IMPLEMENTING | PLANNING | No status), Rules (Rule | State | Pages)"
          },
          "divide": {
            "one": "one axis: one table, its caption under it, and a chart above it where one draws it",
            "split": "when a table runs past about twenty rows, or mixes two kinds of row",
            "merge": "an axis with one row joins the axis nearest it",
            "order": "the order the type's axes are listed in the Findings comment"
          },
          "depth": {
            "lines": 1
          }
        }
      ]
    },
    {
      "heading": "Records",
      "required": false,
      "blocks": [
        "PARAGRAPH",
        "LIST",
        "ACCORDION"
      ],
      "note": "Leave it out when no finding, gap or manual row is open. The build folds the run line's records under its words, one closed fold for each cause.",
      "subsections": [
        {
          "repeat": {
            "min": 0,
            "max": null
          },
          "heading": {
            "pattern": null,
            "from": "one cause of the open records"
          },
          "blocks": [
            "LIST"
          ],
          "divide": {
            "one": "one cause: a list with one item for each file, each in one plain sentence",
            "split": "when a list runs past about ten items, split by the rule that was broken",
            "merge": "a cause with one item joins the nearest cause that the same person decides",
            "order": "the cause with the most items first"
          }
        }
      ]
    },
    {
      "heading": "Measured",
      "required": true,
      "blocks": [],
      "subsections": [
        {
          "heading": "Scope",
          "required": true,
          "note": "Carries the run stamp, every field of it.",
          "blocks": [
            "LIST",
            "PARAGRAPH",
            "TABLE"
          ]
        },
        {
          "heading": "Measure again",
          "required": true,
          "blocks": [
            "LIST",
            "CODE",
            "PARAGRAPH",
            "ACCORDION"
          ]
        },
        {
          "heading": "Not looked at",
          "required": true,
          "blocks": [
            "LIST"
          ]
        }
      ]
    },
    {
      "heading": "Recommendations",
      "required": true,
      "blocks": [
        "PARAGRAPH"
      ],
      "subsections": [
        {
          "heading": "Agent closes",
          "required": false,
          "blocks": [
            "TABLE",
            "LIST",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Closes and flags",
          "required": false,
          "blocks": [
            "TABLE",
            "LIST",
            "PARAGRAPH"
          ]
        },
        {
          "heading": "Needs you",
          "required": false,
          "blocks": [
            "HEADING",
            "PARAGRAPH",
            "LIST"
          ],
          "note": "One card for each decision: a level-4 heading naming it as a question, then Why it needs you, What and Options, and the option the agent would take. The heading carries its count after the words, such as `Needs you — 4 records, in 2 decisions`, a figure of the run where it is one."
        }
      ]
    }
  ],
  "exemplars": [
    "docs/05-reports/04-repos/<repo>/coverage.md",
    "tests.md",
    "audit.md",
    "code.md",
    "docs.md (each family of a repository)"
  ]
} -->
<!-- A REPORT PAGE: one repository, one question, one moment. Read this outline, collect, then write
     docs/05-reports/03-repos/<repo>/<family>.md in the workspace repository, a REPORT page of the workspace's
     private reports site (artifacts/private/reports/). Each run of a family writes its page again, and
     `repo artifacts gen` builds it. The numbers a run measured sit in content/reports/data/.
     Placeholders: {{VERDICT}} the finding in one plain sentence, with the headline number and its unit ·
     {{SUBJECT}} what was measured and on which repository · {{AXIS}} one of the type's axes · {{CAUSE}}
     one cause of records. -->
# Report page

## Head

<!-- Keys of the head, `<!-- spn:page { "mtype": "REPORT", … } -->`. The site's page unit draws them: the trail, the
     title, and the outline beside the body. Never write any of them as a block. -->

| Field | Holds |
| --- | --- |
| `title` | {{VERDICT}} |
| `description` | {{SUBJECT}}, ending `Measured <Month D, YYYY>.` |
| `reportType` | the report's type: `COVERAGE`, `TESTS`, `AUDIT`, `CODE` or `DOCS` |
| `repo` | the repository the report reads, by its folder name |
| `name` | the report's type, such as `Tests report` |
| `measured` | the run stamp the report reads, set by the build from the run line and never typed |
| `isStale` | whether the run is stale, set by the build |
| `keywords`, `personaCodes` | empty |

## Collect

<!-- Run the type's commands from the workspace root and keep their output. A number is one a command
     printed, or one worked out in a Method step that says how; never an estimate, and never typed into the
     page. For coverage and tests, `spn-devex report refresh write --repo <repo>` appends the run line the
     page's blocks read; you write the words, naming a total as `{WRITTEN}`. Audit, code and docs are read by
     hand, and their figures go into a run line of the report's own source, a figure no row holds as a
     `{name}` in the line's facts. -->

| Type | Run | Gives |
| --- | --- | --- |
| coverage | `spn-devex coverage measure <repo> --json` | written, built and proved by level; `manual`; `digest`; `measuredAt` |
| tests | `spn-devex behaviours coverage show <repo> --json` | statuses by level; `tiers` and their runs; `manual`; `digest`; `measuredAt` |
| audit | `spnutils apps validate repo`, `spnutils apps validate`, `spnutils apps validate package <name>`; `claude plugin list --json` | each FAIL and WARN of the setup |
| code | `spnutils apps check <package>`, for every project | each departure, by layer and by rule group |
| docs | `spn-devex docs audit check <repo>/docs`, `docs parity check`, `docs topics check`, `docs status check <repo>/docs/02-constructs` | each page's RULE and SOFT findings |

## Body

<!-- The body's blocks, in order. Blocks are fixed here because a report's form is its evidence: tiles, charts and tables for numbers, lists for the work. Every part below is a HEADING block of its own level (## or ###) followed
     by its blocks. Leave out a part with nothing in it. -->

### Summary

<!-- Heading: "Summary", level 2. From: the headline numbers. Blocks: PARAGRAPH, the verdict, then at most
     one short paragraph of terms; three or four tiles, ANALYTICS where the run lines feed the measure
     and FACTS otherwise; one breakdown bar; then level 3 "Top gaps", a numbered LIST of the three largest
     gaps. Reader gets: where the repository stands,
     on the first screen, alone. -->

### Findings

<!-- Heading: "Findings", level 2, then one level-3 HEADING per axis. From: the type's output, cut by its
     axes. Blocks: one pipe table per axis, its caption a `Table: caption words` line under it; a chart above its table where one draws it.
     Divide: one axis is one table, split when a table runs past about twenty rows or mixes two kinds of row, merged into the nearest axis when it has one row, in the order listed below.
     Reader gets: where the gaps sit.
     coverage   Repository · Apps · Packages
     tests      By tier (from `tiers`) · Repository · Apps · Packages
     audit      By area · Plugins · Repository · Apps · Packages
     code       By layer · By rule group · Repository · Apps · Packages
     docs       Standards · Status · Rules
     Coverage and tests add one PARAGRAPH for the rows proved by hand (`manual`). -->

{{AXIS}}

### Records

<!-- Heading: "Records", level 2, then a PARAGRAPH or a short LIST saying what a record is. From: the run
     line's records, each FAIL, gap or `manual` row. The build folds them under these words, one closed
     ACCORDION per cause, worst first, with a second level only where a cause spans two places; you write
     none of the folds. Never a table. Reader gets: the work list. -->

{{CAUSE}}

### Measured

<!-- Heading: "Measured", level 2, then level 3 "Scope", "Measure again" and "Not looked at".
     Scope: a PARAGRAPH or a LIST of what was read, and whether the working tree was clean, with a TABLE of
     the run each level comes from where the type has levels. Scope also carries the run stamp, every field of it:
     repository, branch, main checkout or worktree, commit, release and commits ahead, clean or changed, taken
     on, taken by, the versions of spnutils and the plugins, and the commit of the company data the run was
     measured against. A run that does not feed dashboards says so here and why. Measure again: the Collect commands as CODE,
     one PARAGRAPH on the digest to compare, then the Method table (Step · Read from · Command · Result)
     folded under `How each number was produced`, with who decides and how each owner was attributed under
     it. Not looked at: a LIST of what this report did not read. Reader gets: how to trust the numbers, and
     how to get them again. -->

### Recommendations

<!-- Heading: "Recommendations", level 2, with at most one PARAGRAPH, then level 3 "Agent closes",
     "Closes and flags" and "Needs you", the last with its count, such as "Needs you — 4 records, in 2
     decisions". Agent closes and Closes and flags: a TABLE of # · Recommendation · Closes · Done when, a
     Recommendation opening with a verb, naming the command or the file, then a Why: line with the rule
     that allows it; a group with nothing in it is one PARAGRAPH saying so. Needs you: one card per
     decision, a level-4 heading naming it as a question, then level 5 "Why it needs you", "What" and
     "Options" (a numbered LIST), and a closing PARAGRAPH with the option the agent would take. Reader gets:
     what happens next, and what waits for them. -->
