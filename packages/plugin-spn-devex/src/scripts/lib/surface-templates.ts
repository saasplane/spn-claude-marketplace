// The page templates of the book, `docs/specs/surface/templates/`, read for the one table `docs face` draws from them
// (RULE.SUPPORT.SURFACE.719). The CLI reads each file against its contract state (`spnutils data validate`); this reader takes
// only the members the table shows, and names a file it cannot read, so the table and the files never drift apart.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** One template, as far as the table reads it. */
export type PageTemplate = {
  kind: string;
  pageKind: string | null;
  title: string;
  category: string | null;
  maxContentWidth: number | null;
  head: { maxHeight: Record<string, number>; role: string };
  requiredParts: string[];
  marks: Record<string, string>;
  sections: Array<{ part: string; maxScreens: number | null; maxItems: number | null }>;
  text: Record<string, { clip: string; maxChars: number | null }>;
  basis: Array<{ value: string; from: string; ref: string }>;
};

/** The templates of a folder, in file order, and what could not be read. */
export function readTemplates(folder: string): { templates: PageTemplate[]; problems: string[] } {
  if (!existsSync(folder)) return { templates: [], problems: [`no templates folder at ${folder}`] };
  const templates: PageTemplate[] = [];
  const problems: string[] = [];
  for (const name of readdirSync(folder).filter((one) => one.endsWith(".json")).sort()) {
    try {
      const held = JSON.parse(readFileSync(join(folder, name), "utf8")) as PageTemplate;
      if (typeof held.kind !== "string" || typeof held.head?.role !== "string" || !Array.isArray(held.sections)) {
        problems.push(`${name}: it is no page template (a kind, a head and sections)`);
        continue;
      }
      templates.push(held);
    } catch (error) {
      problems.push(`${name}: ${(error as Error).message}`);
    }
  }
  if (!templates.length && !problems.length) problems.push(`the templates folder ${folder} holds no template`);
  return { templates, problems };
}

/** Whether a value of the template is measured: its own basis, or the basis of the member that holds it, says MEASURED. */
const isMeasured = (template: PageTemplate, value: string): boolean =>
  template.basis.some((one) => one.from === "MEASURED" && (one.value === value || value.startsWith(`${one.value}.`)));

const widths = (heights: Record<string, number>): string =>
  Object.entries(heights).sort((a, b) => Number(b[0]) - Number(a[0])).map(([width, px]) => `${px} at ${width}`).join(", ");

/** The page templates as one table, a row for each kind, with the source the table is drawn from under it. */
export function renderTemplates(templates: PageTemplate[], specPath: string): string {
  const cell = (text: string): string => text.replace(/\|/g, "\\|");
  const rows = templates.map((t) => {
    const head = `${t.head.role}, at most ${widths(t.head.maxHeight)} px${isMeasured(t, "head.maxHeight") ? " (measured)" : ""}`;
    const box = t.maxContentWidth === null ? "—" : `${t.maxContentWidth} px`;
    const sections = t.sections
      .map((s) => `${s.part}${s.maxScreens === null ? "" : ` ${s.maxScreens}`}${s.maxItems === null ? "" : ` ≤${s.maxItems}`}`)
      .join(" · ");
    // The enums are in capitals (`REQUIRED`, `NEVER`), as every enum of the contract; the table says them as words.
    const marks = Object.entries(t.marks).map(([part, mark]) => `${part} ${mark.toLowerCase()}`).join(", ") || "—";
    const whole = Object.entries(t.text)
      .filter(([, text]) => text.clip === "NEVER")
      .map(([part, text]) => (text.maxChars === null ? part : `${part} ≤${text.maxChars}`))
      .join(", ") || "—";
    const kind = t.pageKind && t.pageKind !== t.kind ? `\`${t.kind}\` (\`${t.pageKind}\`)` : `\`${t.kind}\``;
    return `| ${kind} | ${t.category ?? "—"} | ${box} | ${cell(head)} | ${t.requiredParts.join(", ") || "—"} | ${cell(marks)} | ${cell(sections)} | ${cell(whole)} |`;
  });
  return [
    "| Template (page kind) | Category | Box | Head | Required parts | Marks | Sections, in order (screens · ≤ items) | Never cut (≤ characters) |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
    `Drawn from \`${specPath}\`, one file for each template, named for its design language's recipe and built as the page kind in brackets where the two differ; each file's \`basis\` says where every value comes from.`,
  ].join("\n");
}
