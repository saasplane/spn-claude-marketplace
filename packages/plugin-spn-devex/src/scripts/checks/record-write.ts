#!/usr/bin/env node
// RESTATES: spn-foundation docs/02-constructs/02-support/02-data/04-datasets.md § One writer: commands (RULE.SUPPORT.APPS.360)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// A dataset has one writer in every place, the commands, so a hand edit of a record's JSON is refused. A command keeps
// definitions, codes, links and the `createdAt` and `updatedAt` stamps consistent; a hand edit can break any of them, and the
// dataset check finds it only later, far from the edit.
//
// WHAT IT REFUSES. A `Write`, `Edit` or `MultiEdit` of a `.json` or `.jsonl` file under a dataset's `records/`:
//   data/datasets/**/records/**     a dataset kept in git: the record is changed by `spnutils data record …`
//   data/sites/**/records/**        a site, which is a dataset of the site contract: the same commands write it
//   artifacts/**/records/**         a built bundle's copy of a dataset: it is rebuilt from the dataset, never edited
// The refusal names the command, with the dataset's code and the record type read from the path. A `.jsonl` file is a
// LOG record type's part file, appended and never updated, so its refusal names `spnutils data record append`.
//
// WHAT IT LETS THROUGH. A record's Markdown body (`records/<type>/<id>/body.md`) stays hand-written and is checked by
// `spnutils data dataset check`; `dataset.json`, `definitions.json` and `assets.json` are not records.
//
// A REFUSAL WITH NO FILE READ. Its fast path is two regular expressions over the path, one for a dataset or a site in git
// and one for a built bundle, so every other write pays two tests and stops.
//
//   called by: events/pretooluse.ts, on a Write, Edit or MultiEdit call

import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";
import { POCKET } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";

/** A record file of a dataset or a site in git: `data/{datasets|sites}/<code>/records/<type>.json`, `…/<type>/<id>.json` or `…/<type>/<part>.jsonl`, at any depth. */
const IN_GIT = /(?:^|\/)data\/(?:datasets|sites)\/([^/]+)\/(?:.*\/)?records\/(.+)\.(jsonl?)$/;
/** A record file a built bundle carries: `artifacts/<root>/<code>/records/…`. */
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- built from the docs tree's own pocket name
const IN_BUNDLE = new RegExp(`(?:^|\\/)${POCKET.artifacts}\\/(?:.*\\/)?([^/]+)\\/records\\/(.+)\\.(jsonl?)$`);

const WRITERS = new Set(["Write", "Edit", "MultiEdit"]);

/** Whether a path is a dataset record's JSON: the two patterns, so every other path pays two tests and stops. */
export function applies(path: string): boolean {
  const p = path.split("\\").join("/");
  return IN_GIT.test(p) || IN_BUNDLE.test(p);
}

/** The record type's code from its file's place: `guide-task/01-x` gives `GUIDE_TASK`, `site-menu` gives `SITE_MENU`. */
export function definitionOf(rest: string): { definition: string; id: string | null } {
  const parts = rest.split("/");
  const definition = parts[0].replace(/-/g, "_").toUpperCase();
  return { definition, id: parts.length > 1 ? parts[parts.length - 1] : null };
}

/** The command that changes one record file: `append` for a LOG type's `.jsonl` part, `update` for every other record. */
function commandFor(code: string, rest: string, ext: string): string {
  const { definition, id } = definitionOf(rest);
  if (ext === "jsonl") {
    return `\`spnutils data record append ${code} ${definition} --file <json|jsonl>\`; a LOG record type is appended, never updated, ` +
      `and \`append\` refuses an id already held`;
  }
  const one = id ? `${code} ${definition} ${id}` : `${code} ${definition} <id>`;
  return `\`spnutils data record update ${one} --set <member=value>\`; \`data record add ${code} ${definition} --id <id>\`, ` +
    `\`append\`, \`activate\` and \`deactivate\` are the others`;
}

/** The refusal for a write to a path, or null when the path is no dataset record. */
export function refusal(path: string): string | null {
  const p = path.split("\\").join("/");
  const file = p.slice(p.lastIndexOf("/") + 1);
  const git = IN_GIT.exec(p);
  if (git) {
    const [, code, rest, ext] = git;
    return `Denied: ${file} is a record of the dataset ${code}, and commands are a dataset's one writer ` +
      `(RULE.SUPPORT.APPS.360). Change it with ${commandFor(code, rest, ext)}. A record's Markdown body stays yours to write.`;
  }
  const bundle = IN_BUNDLE.exec(p);
  if (bundle) {
    const [, code, rest, ext] = bundle;
    return `Denied: ${file} is a built bundle's copy of the dataset ${code}, and commands are a dataset's ` +
      `one writer (RULE.SUPPORT.APPS.360). Change the record at its source with ${commandFor(code, rest, ext)}; then rebuild the bundle.`;
  }
  return null;
}

export function checkRecordWrite(payload: Payload): Verdict {
  if (!WRITERS.has(payload.tool_name ?? "")) return null;
  const path = payload.tool_input?.file_path;
  if (!path || !applies(path)) return null;
  const why = refusal(path);
  return why ? { deny: why } : null;
}

if (runAlone("record-write.ts")) {
  try { emit(checkRecordWrite(readPayload())); } catch { /* a guard never takes the chain down */ }
  process.exit(0);
}
