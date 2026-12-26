// RESTATES: nothing. It carries no rule: it reads the three tag shapes Support's contract defines, and the book states them.
//
// The three Markdown tag families, read the one way by every plugin: `spn:doc` (a repository's docs), `spn:plugin` (a plugin's
// own files) and `spn:region` (a marked span). The shapes are Support's contract (`SPDevExDocHead`, `SPDevExPluginHead`,
// `SPDevExRegion`); a plugin cannot import the contract, so this file reads only the keys it needs and refuses nothing else.
// The retired tags (`spn:restates`, `spn:runbook`, `spn:template`, `spn:generated`, `spn:seats`, `spn:part`) are matched only so a
// check can report one as refused.

/** The closing marker of a region. */
export const REGION_CLOSE = "<!-- /spn:region -->";

/** One region's opening marker, `GENERATED` of a kind: `<!-- spn:region {"type":"GENERATED","kind":…,"by":…} -->`. */
export function generatedOpen(kind: string, by: string, extra: Record<string, string> = {}): string {
  return `<!-- spn:region ${JSON.stringify({ type: "GENERATED", kind, by, ...extra })} -->`;
}

/** The opening marker of a GENERATED region of `kind`, on a line of its own (flags `m`); group 1 is the marker's JSON. */
export function generatedOpenPattern(kind: string): RegExp {
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- built from a script's own kind constant, escaped
  return new RegExp(`^[ \\t]*<!--\\s*spn:region\\s*(\\{[^\\n]*?"kind"\\s*:\\s*"${kind.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^\\n]*?\\})\\s*-->[ \\t]*$`, "m");
}

/** Every GENERATED region marker in a text: global, group 1 the marker's JSON. A region of another type is not matched. */
export const GENERATED_OPEN_ANY = /<!--\s*spn:region\s*(\{[^\n]*?"type"\s*:\s*"GENERATED"[^\n]*?\})\s*-->/g;

/** A retired generated-region marker, `<!-- spn:generated … -->` or its closing: found only to be refused. */
export const RETIRED_REGION = /<!--\s*\/?spn:(?:generated|seats|part)\b/;

/** The kind a region marker names, or null where the marker is no JSON or names none. */
export function regionKind(json: string): string | null {
  try { const one = JSON.parse(json) as { kind?: unknown }; return typeof one.kind === "string" ? one.kind : null; } catch { return null; }
}

/** A plugin file's `spn:plugin` head: the JSON object, or null where the file has none that reads. The head may follow a frontmatter block. */
export function pluginHead(text: string): Record<string, unknown> | null {
  const found = /<!--\s*spn:plugin\s*(\{[\s\S]*?\})\s*-->/.exec(text);
  if (found === null) return null;
  try { const head = JSON.parse(found[1]) as unknown; return head !== null && typeof head === "object" && !Array.isArray(head) ? head as Record<string, unknown> : null; } catch { return null; }
}
