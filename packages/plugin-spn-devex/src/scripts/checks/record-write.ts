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
//   artifacts/**/records/**         a built bundle's copy of a dataset: it is rebuilt from the dataset, never edited
// The refusal names the command, with the dataset's code and the record type read from the path.
//
// WHAT IT LETS THROUGH. A record's Markdown body (`records/<type>/<id>/body.md`) stays hand-written and is checked by
// `spnutils data dataset check`; `dataset.json`, `definitions.json` and `assets.json` are not records; a site's
// `data/sites/**` is not this check's.
//
// A REFUSAL WITH NO FILE READ. Its fast path is one regular expression over the path, so every other write pays that and stops.
//
//   called by: events/pretooluse.ts, on a Write, Edit or MultiEdit call

import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

/** A record file of a dataset in git: `data/datasets/<code>/records/<type>.json` or `…/records/<type>/<id>.json`, at any depth. */
const IN_GIT = /(?:^|\/)data\/datasets\/([^/]+)\/(?:.*\/)?records\/(.+)\.jsonl?$/;
/** A record file a built bundle carries: `artifacts/<root>/<code>/records/…`. */
const IN_BUNDLE = /(?:^|\/)artifacts\/(?:.*\/)?([^/]+)\/records\/(.+)\.jsonl?$/;

const WRITERS = new Set(["Write", "Edit", "MultiEdit"]);

/** Whether a path is a dataset record's JSON: one pattern each, so every other path pays two tests and stops. */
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

/** The refusal for a write to a path, or null when the path is no dataset record. */
export function refusal(path: string): string | null {
  const p = path.split("\\").join("/");
  const git = IN_GIT.exec(p);
  if (git) {
    const [, code, rest] = git;
    const { definition, id } = definitionOf(rest);
    const one = id ? `${code} ${definition} ${id}` : `${code} ${definition} <id>`;
    return `Denied: ${p.slice(p.lastIndexOf("/") + 1)} is a record of the dataset ${code}, and commands are a dataset's one writer ` +
      `(RULE.SUPPORT.APPS.360). Change it with \`spnutils data record update ${one} --set <member=value>\`; ` +
      `\`data record add ${code} ${definition} --id <id>\`, \`append\`, \`activate\` and \`deactivate\` are the others. ` +
      `A record's Markdown body stays yours to write.`;
  }
  const bundle = IN_BUNDLE.exec(p);
  if (bundle) {
    const [, code, rest] = bundle;
    const { definition } = definitionOf(rest);
    return `Denied: ${p.slice(p.lastIndexOf("/") + 1)} is a built bundle's copy of the dataset ${code}, and commands are a dataset's ` +
      `one writer (RULE.SUPPORT.APPS.360). Change the record at its source with \`spnutils data record update ${code} ${definition} <id> ` +
      `--set <member=value>\` (or \`add\`, \`append\`, \`activate\`, \`deactivate\`), then rebuild the bundle.`;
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
