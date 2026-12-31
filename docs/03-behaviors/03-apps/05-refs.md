<!-- spn:doc
{
  "id": "behaviors-stack-refs",
  "type": "DOMAIN_BEHAVIORS",
  "title": "Behaviors — Refs",
  "lenses": ["SERVER_DEV", "ARCHITECT"],
  "status": "PLANNING",
  "description": "What this plugin's restatements promise: a rule readable with no book beside it, a folder whose shape says where to look.",
  "summary": "What this plugin's restatements promise: a rule readable with no book beside it, a folder whose shape says where to look, a stack answered under the same file names as every other, and a copy that reports itself when the book moves.",
  "keywords": ["ref", "restatement", "domain", "stamp", "generated", "rows"]
}
-->

## Overview

The table below lists the promises [Refs](../../02-constructs/03-apps/05-refs.md) makes. A row says what somebody can do and what they see when they do it.

Every row below is declared and none is claimed: a run writes the last two cells.

| Id | Who | Does | Sees | Type | Tier | Status | Updated at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MKT.REFS.09 | Partner Integrator | read a rule this plugin needs with no copy of the book beside them | Every ref is a self-contained leaf, written out rather than linked to | POSITIVE | UNIT | PLANNED | — |
| MKT.REFS.10 | Architect | find where a restatement belongs without being told | The top of the tree holds one folder per book domain, and nothing else is allowed a place | POSITIVE | UNIT | PLANNED | — |
| MKT.REFS.11 | Backend Developer | open a folder and learn its subject rather than its contents | A folder's face is about the folder, never a listing of what sits inside it | POSITIVE | UNIT | PLANNED | — |
| MKT.REFS.12 | Architect | compare two stacks question by question | Every stack answers the same questions under the same file names, so the listing is the coverage | POSITIVE | UNIT | PLANNED | — |
| MKT.REFS.13 | Architect | tell a stack this plugin describes from one it does not | A stack with no capability for a question writes the file anyway and says what to do instead | NEGATIVE | UNIT | PLANNED | — |
| MKT.REFS.14 | Editor | be told when a restatement has fallen behind the chapter it copies | Each ref carries the chapters it restates and the hash last read from each, and a run compares them | NEGATIVE | UNIT | PLANNED | — |
| MKT.REFS.15 | Partner Integrator | trust the list of packages a node may depend on after a release | That one file is written by a command and carries the citation naming it, so re-running the command checks it | POSITIVE | UNIT | PLANNED | — |
| MKT.REFS.16 | Backend Developer | look for a procedure and not find one here | A ref states what is true; what a skill performs lives under the provider for the stack | NEGATIVE | UNIT | PLANNED | — |
| MKT.REFS.28 | Backend Developer | read how a module wires into analytics before writing it | One ref holds the sources' two hooks, the pages a module ships and the warehouse seam, and the implement skill and the product plugin's analytics ref both send you to it | POSITIVE | UNIT | PLANNED | — |

## Retired ids

An id is identity and is never reused, so this chapter re-issues its promises under its own name rather than carrying the old ones.

| Retired | Re-issued under |
| --- | --- |
| ~~MKT.TSREF.01~~ ~~MKT.TSREF.02~~ ~~MKT.TSREF.03~~ | `MKT.PROVIDERS.*`, because the planning material they described is a provider's rather than a ref's |
| ~~MKT.TSREF.04~~ ~~MKT.TSREF.05~~ | `MKT.REFS.*` above |
