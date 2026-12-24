#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Each page kind, and the template it starts from
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// A write of a source page is read against its template and told what it lacks, as SOFT advice. It never refuses.

import { existsSync, readFileSync } from "node:fs";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";
import { pageSeat, pageTemplateFindings } from "../lib/page-template.ts";

export function applies(path: string): boolean { return pageSeat(path) !== null; }

/** The whole page after the call: a Write's content, or the file on disk with an Edit's replacement made. */
function after(payload: Payload): string | null {
  const input = payload.tool_input ?? {};
  if (typeof input.content === "string") return input.content;
  if (input.new_string === undefined || input.old_string === undefined || !input.file_path || !existsSync(input.file_path)) return null;
  const disk = readFileSync(input.file_path, "utf8");
  return input.replace_all ? disk.split(input.old_string).join(input.new_string) : disk.replace(input.old_string, () => input.new_string ?? "");
}

export function checkPageTemplate(payload: Payload): Verdict {
  const tool = payload.tool_name ?? "";
  if (tool !== "Write" && tool !== "Edit") return null;
  const path = payload.tool_input?.file_path ?? "";
  if (!applies(path)) return null;
  const text = after(payload);
  if (text === null) return null;
  const found = pageTemplateFindings(path, text);
  if (!found.length) return null;
  return { note: `This page departs from its template (start a record's page with \`spnutils data record add <dataset> <record type>\`, or a site's with \`spnutils data site page add <site> --kind <page type>\`):\n${found.map(([sev, msg]) => `  - [${sev}] ${msg}`).join("\n")}` };
}

if (runAlone("page-template.ts")) {
  try { emit(checkPageTemplate(readPayload())); } catch { /* a check never takes the chain down */ }
  process.exit(0);
}
