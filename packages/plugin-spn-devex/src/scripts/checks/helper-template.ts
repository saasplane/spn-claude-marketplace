#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/runbooks/helper-order.md (RULE.DEVEX.WORKSPACE.554). The runbook is the
// source of truth; a rule change is edited there first, then here.
//
// Refuses the write of an order's brief (`notes/<arc>/orders/<part>.md`) that names no template: the order template it starts from, and the
// page template for any page the helper writes. A helper that never opened its template writes the page without it.
//
//   called by: events/pretooluse.ts, on a Write

import { PLUGIN_TEMPLATES } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { ARC_ID } from "../lib/workstream-schema.ts";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

const ARC_PART = ARC_ID.source.slice(1, -1);
const BRIEF = new RegExp(`/notes/(?:${ARC_PART})/orders/[^/]+\\.md$`);
/** A template named: a file ending `-template.md` or `-template.html`, or a `template:` line. */
const NAMES_TEMPLATE = /-template\.(?:md|html)\b|^\s*template\s*:\s*\S/im;

/** Whether a path is an order's brief, and not its report. */
export function applies(path: string): boolean {
  return BRIEF.test(path) && !path.endsWith(".report.md");
}

export function checkHelperTemplate(payload: Payload): Verdict {
  if (payload.tool_name !== "Write") return null;
  const input = (payload.tool_input ?? {}) as { file_path?: string; content?: string };
  if (!input.file_path || !applies(input.file_path) || typeof input.content !== "string") return null;
  if (NAMES_TEMPLATE.test(input.content)) return null;
  return { deny:
    "Denied: this order's brief names no template (RULE.DEVEX.WORKSPACE.554). Start it from the order template, " +
    `\`${PLUGIN_TEMPLATES}/workstream/order-template.md\`, and name the page template for every page the helper writes.` };
}

if (runAlone("helper-template.ts")) {
  try { emit(checkHelperTemplate(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
