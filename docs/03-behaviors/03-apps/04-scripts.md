<!-- spn:doc
{
  "id": "behaviors-stack-checks",
  "type": "DOMAIN_BEHAVIORS",
  "title": "Behaviors — Scripts",
  "lenses": ["SERVER_DEV", "QA"],
  "status": "PLANNING",
  "description": "What this plugin's own code promises: a refusal about the edit rather than about the file, a repository left alone where no provider exists.",
  "summary": "What this plugin's own code promises: a refusal about the edit rather than about the file, a repository left alone where no provider exists, a register found wherever it sits, and the join checked in both directions.",
  "keywords": ["gate", "subject", "register", "tier", "action", "rows"]
}
-->

## Overview

The table below lists the promises [Scripts](../../02-constructs/03-apps/04-scripts.md) makes. A row says what somebody can do and what they see when they do it.

Every row below is declared and none is claimed: a run writes the last two cells.

| Id | Who | Does | Sees | Type | Tier | Status | Updated at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MKT.SCRIPTS.21 | Architect | add a stack to this domain without editing a gate | The gate composes the provider path from the declaration, so a new stack is a new folder | POSITIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.22 | Backend Developer | work in a repository this plugin ships no provider for and not be refused | A declaration that resolves to no provider resolves to no subject, silently | NEGATIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.23 | Backend Developer | have a contract file read once for a write rather than once per rule | The subject builds the resulting text once, and every rule reads what it produced | POSITIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.24 | Backend Developer | see one refusal for one edit rather than several | The first refusal is the answer; notes are collected only when nothing refused | POSITIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.25 | Backend Developer | keep the rest of the chain when one rule throws | A rule that throws is skipped, and the subject still answers | NEGATIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.26 | Backend Developer | hold this plugin without the core plugin beside it on disk | The payload, the timing record and the stamp are this plugin's own copies, never imports across plugins | NEGATIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.27 | Editor | trust a drift run that reads files stamped by either plugin | Both copies of the hash agree byte for byte, and a case in the suite fails if they stop agreeing | NEGATIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.28 | Quality Engineer | move a documents tree and have every tool still find the registers | A register is recognised by its own headings, wherever in the repository it sits | POSITIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.35 | Partner Integrator | read which published packages a node may depend on without a checkout | A command writes the table, under a citation naming the command that produced it | POSITIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.52 | Quality Engineer | find a `SUCCESS` row no case cites, and a case citing an id no row declares | The join check reads every register and every case title, and names each finding in both directions | NEGATIVE | UNIT | SUCCESS | 2026-12-20T18:10:30Z · fill78 |
| MKT.SCRIPTS.60 | Backend Developer | discover every command this plugin offers without reading source | `cli.ts help --json` lists `coverage check` · `library catalogue check` · `library catalogue write`, and an unknown group or action is refused by name — proven in `tests/unit/scripts/t-cli.mjs` | POSITIVE | UNIT | PLANNED | — |
| MKT.SCRIPTS.180 | Partner Integrator | see whether the library table is behind before it is written | `library catalogue check <workspace>` says what a write would change, writes nothing and exits 1 where the table is behind. `library catalogue write <workspace>` writes it, under a marker that names that command | POSITIVE | UNIT | SUCCESS | 2026-12-20T18:10:30Z · fill78 |
| MKT.SCRIPTS.181 | Backend Developer | scan chosen folders for a coverage exclude that gives no reason | `coverage check [<path>…]` scans each path it is given, takes the repository the caller is in where it is given none, and refuses an option with exit 2 | POSITIVE | UNIT | SUCCESS | 2026-12-20T18:10:30Z · fill78 |
| MKT.SCRIPTS.838 | Backend Developer | have a changed source file or test checked by my stack before the commit | The checker runs the source and test rules of the stack the repository declares on the lines the change adds, and names each published name with no line saying what it is for, read from the package's entry; a stack with no provider has no check, which is never a pass, a provider that does not load fails aloud, and the comments and export names of a language are read in every repository (RULE.DEVEX.AGENT.261) | POSITIVE | UNIT | PLANNED | — |

## Retired ids

An id is identity and is never reused, so the chapter that took over these promises re-issues them under its own name rather than carrying the old ones.

| Retired | Re-issued under |
| --- | --- |
| ~~MKT.TSCHECK.01~~ … ~~MKT.TSCHECK.07~~ | `MKT.SCRIPTS.*` above, and `MKT.PROVIDERS.*` for the promises a rule makes |
| ~~MKT.TSTOOL.01~~ … ~~MKT.TSTOOL.07~~ | `MKT.SCRIPTS.*` above |
| ~~MKT.SCRIPTS.33~~ · ~~MKT.SCRIPTS.34~~ · ~~MKT.SCRIPTS.58~~ | none — the tool comparing published actions with rows was deleted; the forward chain from row to case to run is the proof |
