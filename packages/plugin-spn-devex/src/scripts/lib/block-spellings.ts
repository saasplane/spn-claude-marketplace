// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md § One dialect, and one reader that holds it · § Each block, once · § Figures, and when a section earns one
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// The write-time reading of a page's spellings (RULE.DEVEX.WORKSPACE.626, 627, 628 and 629). The book, a site's source and a
// workstream page are one Markdown dialect, and the chapter's table is its whole list. A fence or a container that is not one of
// those spellings is a finding, so a page never reaches gen with a spelling the reader would refuse.
//
//   a mermaid fence                                     refused (RULE), naming `dg` and its seven kinds
//   a `dg` fence whose kind the drawer does not draw    a finding (RULE)
//   a code fence's `view=` that is not model, service, seam or keys, two views in one fence, or a view over an empty body
//                                                       a finding (RULE, RULE.DEVEX.WORKSPACE.638)
//   a container never closed, or closed twice           a finding (RULE)
//   a retired spelling: `catalog`, `next`, `:::records` (now `:::items`), a tilde `tabs`, `group` or `fold`, an uppercase `:::KIND {json}`
//                                                       a SOFT finding that names its replacement
//   a container, a leaf directive or a view the chapter does not list
//                                                       a SOFT finding
//   a `::dataset` leaf with no source, an unknown key or a view outside table, rows, grid and facts, or a `:::dataset` container
//                                                       a SOFT finding (RULE.DEVEX.WORKSPACE.733)
//   a callout whose name is not one of the five         a SOFT finding that names the one name for its tone
//                                                       (`> [!NOTE] Title words` keeps its title; a `Table: caption` line under a pipe table is its caption)
//
// Fenced code is read only at its own level: a fence or a container that stands inside a longer fence is the fence's text.

import type { Finding } from "./block-fit.ts";

/** The drawer's kinds, and the one name a figure takes when no kind can say it. */
export const FIGURE_KINDS = ["map", "chain", "flowchart", "sequence", "skeleton", "entities", "system"] as const;

/** The containers a page writes, a colon line of three or more. */
export const CONTAINERS = ["items", "panel", "card", "tabs", "tab", "columns", "col", "group", "actions", "gallery", "feature"] as const;
/** The leaf directives, a line of two colons. */
export const LEAVES = ["video", "audio", "file", "preview", "markdown", "dataset"] as const;
/** `items` takes one of these views, a `panel` one of these frames. */
export const VIEWS = ["rows", "grid", "table", "facts", "pager"] as const;
/** A `::dataset` leaf draws a record type's records in one of these views, and takes these keys (RULE.DEVEX.WORKSPACE.733). */
export const DATASET_VIEWS = ["table", "rows", "grid", "facts"] as const;
export const DATASET_KEYS = ["source", "view", "columns", "sort", "limit", "filter"] as const;
export const FRAMES = ["plain", "card", "widget"] as const;
/** The views a code fence takes (RULE.DEVEX.WORKSPACE.638). */
export const FENCE_VIEWS = ["model", "service", "seam", "keys"] as const;

/** One name for each tone the design system has. */
export const CALLOUTS = ["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"] as const;
/** A retired callout name, and the one that replaces it. */
const CALLOUT_REPLACED: Record<string, string> = { INFO: "NOTE", MUST: "IMPORTANT", DANGER: "CAUTION", ERROR: "CAUTION", SUCCESS: "TIP", WARN: "WARNING" };

/** What a retired fence is written as now. */
const RETIRED_FENCES: Record<string, string> = {
  catalog: "`:::items{view=grid}` (or `view=rows`, `view=table`) over bullets, a fact a sub-bullet",
  next: "`:::items{view=pager}` over `- [Previous: Title](a.md)` and `- [Next: Title](b.md)`",
  table: "a pipe table, or `:::items{view=facts}` for labelled facts",
  stats: "`:::items{view=facts}` over `- Key: value` bullets",
};
const RETIRED_TILDE: Record<string, string> = {
  tabs: "`::::tabs{look=pill}` over `:::tab[Label]`",
  group: "`:::panel[Name]{description=\"…\"}` over one `items` or `tabs`",
  fold: "`<details><summary>…</summary>` over the Markdown",
};

/** The findings of one `::dataset` leaf: its keys, its view, a source it must name, and no body on the line after it that reads as one. */
function datasetFindings(line: number, rest: string, next: string | undefined): Finding[] {
  const out: Finding[] = [];
  const options = /\{(.*)\}\s*$/.exec(rest)?.[1] ?? "";
  const keys = [...options.matchAll(/(?:^|\s)([A-Za-z]+)=/g)].map((found) => found[1]);
  if (!keys.includes("source")) out.push(["SOFT", `line ${line}: a \`::dataset\` leaf names its \`source="dataset:<repo>/<dataset>/<TYPE>"\` (RULE.DEVEX.WORKSPACE.733)`]);
  for (const key of keys) if (!(DATASET_KEYS as readonly string[]).includes(key))
    out.push(["SOFT", `line ${line}: \`${key}=\` is no key of a \`::dataset\` leaf — the keys are ${DATASET_KEYS.join(", ")} (RULE.DEVEX.WORKSPACE.733)`]);
  const view = /\bview=([\w-]+)/.exec(options)?.[1];
  if (view && !(DATASET_VIEWS as readonly string[]).includes(view))
    out.push(["SOFT", `line ${line}: \`view=${view}\` is no view of a dataset leaf — the views are ${DATASET_VIEWS.join(", ")} (RULE.DEVEX.WORKSPACE.733)`]);
  if (next !== undefined && /^\s*:{2}\s*$/.test(next)) out.push(["SOFT", `line ${line}: a \`::dataset\` leaf has no body, and a closing line after it closes nothing (RULE.DEVEX.WORKSPACE.733)`]);
  return out;
}

/** A view word the grammar dropped, and the view that says it now. */
const DROPPED_VIEWS: Record<string, string> = { contract: "model", tables: "model", env: "keys", provider: "seam" };
/** A key the grammar dropped: a fence names its view and its source file. */
const DROPPED_KEYS = ["schema", "symbol", "package"] as const;

/** Whether a code body declares a name: an interface, a type, an enum, a class or a constant, or a table. */
const declares = (body: string, name: string): boolean =>
  new RegExp(`\\b(?:interface|type|enum|class|const|function)\\s+${name}\\b|\\bCREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?["\`]?${name}\\b`, "i").test(body);

/**
 * The findings a code fence's words earn beyond the view itself (RULE.DEVEX.WORKSPACE.638): a `root=` the body does not declare, a model
 * that declares nothing, an `opens=` that is not `code`, a `tab=` with no `group=`, a key the grammar dropped, and a view put on the
 * wrong kind of declaration. `symbol=` and `package=` are retired by the book: a fence names its view and its source file.
 */
function fenceWordFindings(where: string, info: string, tag: string, views: string[], body: string, closed: boolean): Finding[] {
  const out: Finding[] = [];
  const word = (name: string): string | undefined => new RegExp(`(?:^|\\s)${name}=("[^"]*"|\\S*)`).exec(info)?.[1]?.replace(/^"|"$/g, "");
  for (const key of DROPPED_KEYS) if (word(key) !== undefined)
    out.push(["RULE", `${where}: \`${key}=\` is no word of a code fence any more — a fence names its view and its source file with \`file=\` (RULE.DEVEX.WORKSPACE.638)`]);
  const opens = word("opens");
  if (opens !== undefined && opens !== "code") out.push(["RULE", `${where}: \`opens=${opens}\` — the only value is \`opens=code\`, the face the fence shows first (RULE.DEVEX.WORKSPACE.638)`]);
  if (word("tab") !== undefined && word("group") === undefined) out.push(["RULE", `${where}: \`tab=\` names a tab of a group, and this fence has no \`group=\` (RULE.DEVEX.WORKSPACE.638)`]);
  if (views.length !== 1 || !closed || /^\s*$/.test(body)) return out;
  const view = views[0];
  const root = word("root");
  if (root !== undefined && !declares(body, root)) out.push(["RULE", `${where}: \`root=${root}\` names a declaration the body does not hold — write the declaration from \`file=\`, or the name it has (RULE.DEVEX.WORKSPACE.638)`]);
  if (view === "model" && (tag === "ts" || tag === "sql") && !/\b(?:interface|type|enum|class)\s+\w+|\bCREATE\s+TABLE\b/i.test(body))
    out.push(["RULE", `${where}: a \`view=model\` fence declares no state, command, event, enum or table in its body (RULE.DEVEX.WORKSPACE.638)`]);
  const interfaces = [...body.matchAll(/\binterface\s+(\w+)/g)].map((found) => found[1]);
  if (view === "seam" && (interfaces.some((name) => name.endsWith("Service")) || /@gate\b/.test(body)))
    out.push(["RULE", `${where}: a contract service is \`view=service\`; a seam is a Support provider, \`I<X>Provider\` (RULE.DEVEX.WORKSPACE.638)`]);
  if (view === "service" && interfaces.some((name) => name.endsWith("Provider")))
    out.push(["RULE", `${where}: a Support provider is \`view=seam\`; a contract service is \`I<Mod><Entity>Service\` (RULE.DEVEX.WORKSPACE.638)`]);
  if (view === "model" && root !== undefined && root.endsWith("Service")) out.push(["RULE", `${where}: \`root=${root}\` is a service — write \`view=service\` (RULE.DEVEX.WORKSPACE.638)`]);
  return out;
}

const FENCE_OPEN = /^(\s*)(`{3,}|~{3,})\s*(.*)$/;
const COLONS = /^(:{2,})\s*(.*)$/;

const REMEDY_MERMAID = `a mermaid fence is refused: draw the figure as a \`dg\` fence of one kind (${FIGURE_KINDS.join(", ")}), or place an authored SVG (RULE.DEVEX.WORKSPACE.628)`;

/** The spellings of a markdown text, front matter and comments kept out. `strict` adds the chapter-list findings, and without it only a mermaid fence is read. */
export function spellingFindings(text: string, strict = true): Finding[] {
  const out: Finding[] = [];
  const lines = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, (front) => front.replace(/[^\n]/g, "")).replace(/<!--[\s\S]*?-->/g, (match) => match.replace(/[^\n]/g, " ")).split("\n");
  const stack: number[] = [];
  for (let at = 0; at < lines.length; at += 1) {
    const line = lines[at];
    const fence = FENCE_OPEN.exec(line);
    if (fence) {
      const mark = fence[2];
      const info = fence[3].trim();
      const tag = (info.split(/\s+/)[0] ?? "").toLowerCase();
      const start = at;
      const body: string[] = [];
      let closed = false;
      while (at + 1 < lines.length) {
        at += 1;
        const held = lines[at].trim();
        if (held.startsWith(mark[0].repeat(mark.length)) && /^(`+|~+)$/.test(held) && held.length >= mark.length) { closed = true; break; }
        body.push(lines[at]);
      }
      const where = `line ${start + 1}`;
      if (tag === "mermaid") { out.push(["RULE", `${where}: ${REMEDY_MERMAID}`]); continue; }
      if (!strict) continue;
      if (!closed) out.push(["RULE", `${where}: a ${mark[0] === "~" ? "tilde" : "code"} fence is never closed`]);
      if (mark[0] === "`") {
        if (tag in RETIRED_FENCES && !/^\s*$/.test(body.join("")) ) out.push(["SOFT", `${where}: the \`${tag}\` fence is a retired spelling (RULE.DEVEX.WORKSPACE.627): write ${RETIRED_FENCES[tag]}`]);
        const views = [...info.matchAll(/(?:^|\s)view=([\w-]*)/g)].map((found) => found[1]);
        if (views.length > 1) out.push(["RULE", `${where}: a code fence takes one view, and this names ${views.length} (${views.join(", ")}) — a fence never mixes views (RULE.DEVEX.WORKSPACE.638)`]);
        else if (views.length === 1 && !(FENCE_VIEWS as readonly string[]).includes(views[0]))
          out.push(["RULE", `${where}: \`view=${views[0]}\` is no view of a code fence — the views are ${FENCE_VIEWS.join(", ")}${DROPPED_VIEWS[views[0]] ? `; write \`view=${DROPPED_VIEWS[views[0]]}\`` : ""} (RULE.DEVEX.WORKSPACE.638)`]);
        if (views.length === 1 && closed && /^\s*$/.test(body.join("")))
          out.push(["RULE", `${where}: a code fence with a view holds its code in its body, and this body is empty — write the code from \`file=\` into it (RULE.DEVEX.WORKSPACE.638)`]);
        out.push(...fenceWordFindings(where, info, tag, views, body.join("\n"), closed));
        if (tag === "dg") {
          let kind: unknown;
          try { kind = (JSON.parse(body.join("\n")) as { kind?: unknown }).kind; }
          catch { out.push(["RULE", `${where}: a \`dg\` fence holds strict JSON, and this does not read`]); continue; }
          if (typeof kind !== "string" || !(FIGURE_KINDS as readonly string[]).includes(kind))
            out.push(["RULE", `${where}: a \`dg\` figure of kind ${JSON.stringify(kind)} — the drawer's kinds are ${FIGURE_KINDS.join(", ")}; a figure none of them draws is an authored SVG (RULE.DEVEX.WORKSPACE.629)`]);
        }
      } else if (tag in RETIRED_TILDE) {
        out.push(["SOFT", `${where}: the tilde \`${tag}\` fence is a retired spelling (RULE.DEVEX.WORKSPACE.627): write ${RETIRED_TILDE[tag]}`]);
      }
      continue;
    }
    if (!strict) continue;
    const callout = /^\s*>\s*\[!([A-Za-z]+)\](?:\s.*)?$/.exec(line);
    if (callout) {
      const name = callout[1].toUpperCase();
      if (!(CALLOUTS as readonly string[]).includes(name)) {
        const instead = CALLOUT_REPLACED[name];
        out.push(["SOFT", `line ${at + 1}: \`[!${callout[1]}]\` is no callout name${instead ? `: ${name} is written \`[!${instead}]\`` : ""} — the names are ${CALLOUTS.join(", ")}, one for each tone (RULE.DEVEX.WORKSPACE.627)`]);
      }
      continue;
    }
    const colons = COLONS.exec(line.trim());
    if (!colons || !/^\s*:/.test(line)) continue;
    const count = colons[1].length;
    const rest = colons[2];
    if (rest === "") {
      // A closing line: it closes the nearest container opened with as many colons.
      const open = stack.lastIndexOf(count);
      if (open < 0) out.push(["RULE", `line ${at + 1}: a line of ${count} colons closes no container opened with ${count} colons`]);
      else stack.length = open;
      continue;
    }
    const name = /^([A-Za-z][\w-]*)/.exec(rest)?.[1] ?? "";
    if (count === 2) {
      if (!(LEAVES as readonly string[]).includes(name)) out.push(["SOFT", `line ${at + 1}: \`::${name}\` is no leaf directive — the leaves are ${LEAVES.join(", ")} (RULE.DEVEX.WORKSPACE.627)`]);
      else if (name === "dataset") out.push(...datasetFindings(at + 1, rest, lines[at + 1]));
      continue;
    }
    if (/^[A-Z][A-Z_]*$/.test(name)) {
      out.push(["SOFT", `line ${at + 1}: \`:::${name} {json}\` is a retired spelling (RULE.DEVEX.WORKSPACE.627): write the block in its own spelling, from the chapter's table of each block`]);
      stack.push(count);
      continue;
    }
    // "Record" means only a data record (a record of a dataset); a block of named things is `items`.
    if (name === "records") {
      out.push(["SOFT", `line ${at + 1}: \`:::records\` is a retired spelling (RULE.DEVEX.WORKSPACE.627): write \`:::items\`, unchanged inside, and a set of records of a dataset as a \`::dataset\` leaf (RULE.DEVEX.WORKSPACE.733)`]);
      stack.push(count);
      continue;
    }
    if (name === "dataset") {
      out.push(["SOFT", `line ${at + 1}: a dataset block has no body: write the leaf \`::dataset{source="dataset:<repo>/<dataset>/<TYPE>" view=table}\` on one line (RULE.DEVEX.WORKSPACE.733)`]);
      stack.push(count);
      continue;
    }
    if (!(CONTAINERS as readonly string[]).includes(name)) out.push(["SOFT", `line ${at + 1}: \`:::${name}\` is no container the chapter lists — the containers are ${CONTAINERS.join(", ")} (RULE.DEVEX.WORKSPACE.627)`]);
    const view = /\bview=([\w-]+)/.exec(rest)?.[1];
    if (name === "items" && view && !(VIEWS as readonly string[]).includes(view)) out.push(["SOFT", `line ${at + 1}: \`view=${view}\` is no view of items — the views are ${VIEWS.join(", ")}`]);
    const frame = /\bframe=([\w-]+)/.exec(rest)?.[1];
    if (name === "panel" && frame && !(FRAMES as readonly string[]).includes(frame)) out.push(["SOFT", `line ${at + 1}: \`frame=${frame}\` is no frame of a panel — the frames are ${FRAMES.join(", ")}`]);
    stack.push(count);
  }
  if (strict && stack.length) out.push(["RULE", `a container opened with ${stack[stack.length - 1]} colons is never closed`]);
  return out;
}
