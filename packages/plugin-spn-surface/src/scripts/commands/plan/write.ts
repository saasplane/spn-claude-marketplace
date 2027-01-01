// RESTATES: spn-foundation docs/04-capabilities/02-support/03-surface/01-standards/03-surface-catalogue/01-common/02-site-page-kinds.md § Page templates as data
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// `spn-surface plan write <plan.json>` — a page generated from a plan that holds: its skeleton, its data wiring and its component test.
//
//     spn-surface plan write <plan.json> --page <Name> --out <folder> --tests <folder> [--templates <folder>]
//
// It writes for a React page. The skeleton places each section of the plan in order, with its part, its unit and the words of its content
// slots; you swap each section's body for the unit it names, because a unit's props are read from the unit and never from a plan. The data
// wiring is one hook with one reader for each name the sections `reads`, so the page asks for nothing the plan does not name. The test is
// read from the node the tests folder stands in (`spn.apps.kind.json`): a `MODULE_WEB` gets a unit test on Vitest, and an `APP_WEB` a
// Playwright component test. A plan with a finding writes nothing, and no file that exists is overwritten.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { specsRoot } from "../catalogue/show.ts";
import { planFindings, readTemplates, type Plan } from "./check.ts";

export const describe = "Generate a page from a plan that holds: its skeleton in the plan's order, its data wiring and its component test";
export const usage = "<plan.json> --page <Name> --out <folder> --tests <folder> [--templates <folder>]";

/** A section of a plan that holds, as the generator reads it. */
type Section = { part: string; unit: string; reads: string[]; slots: Record<string, string> };
/** The tier a node's page test stands at. */
type TestKind = "UNIT" | "COMPONENT";

const quoted = (words: string): string => `'${words.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\r?\n/g, "\\n")}'`;
const kebab = (name: string): string => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The data type a page reads, or nothing where it reads nothing. */
function hookFile(name: string, reads: string[]): string {
  return `import { useEffect, useState } from 'react';

/** What the ${name} page reads, as its page plan names it: one reader for each. */
export interface I${name}PageReaders {
${reads.map((read) => `  ${read}: () => Promise<unknown>;`).join("\n")}
}

/** What the readers answered. Type each one from its contract as you write its reader. */
export interface I${name}PageData {
${reads.map((read) => `  ${read}: unknown;`).join("\n")}
}

/** Where the page's reads stand. */
export interface I${name}PageState {
  status: 'loading' | 'ready' | 'failed';
  data: I${name}PageData | null;
}

/** Reads everything the ${name} page shows, once. */
export function use${name}PageData(readers: I${name}PageReaders): I${name}PageState {
  const [held] = useState(readers);
  const [state, setState] = useState<I${name}PageState>({ status: 'loading', data: null });
  useEffect(() => {
    let isLive = true;
    Promise.all([${reads.map((read) => `held.${read}()`).join(", ")}])
      .then(([${reads.join(", ")}]) => {
        if (isLive) setState({ status: 'ready', data: { ${reads.join(", ")} } });
      })
      .catch(() => {
        if (isLive) setState({ status: 'failed', data: null });
      });
    return () => {
      isLive = false;
    };
  }, [held]);
  return state;
}
`;
}

/** The skeleton: each section in the plan's order, with its words. */
function viewFile(name: string, view: string, kind: string, sections: Section[], hasData: boolean): string {
  const body = sections.map((section) => {
    const loaded = section.reads.length ? ` data-loaded={${section.reads.map((read) => `data.${read} !== undefined`).join(" && ")}}` : "";
    const slots = Object.entries(section.slots).map(([slot, words]) => `        <p data-slot="${slot}">{${quoted(words)}}</p>\n`).join("");
    const note = `      {/* ${section.part}: place ${section.unit} here${section.reads.length ? `, with ${section.reads.join(" and ")}` : ""}. */}\n`;
    const open = `      <section data-part="${section.part}" data-unit="${section.unit}"${loaded}`;
    return note + (slots ? `${open}>\n${slots}      </section>` : `${open} />`);
  }).join("\n");
  return `import type { ReactElement } from 'react';
${hasData ? `\nimport type { I${name}PageData } from './use${name}PageData';\n` : ""}
/** The ${kind} page ${name}, its sections in the order of its page plan. */
export function ${view}(${hasData ? `{ data }: { data: I${name}PageData }` : ""}): ReactElement {
  return (
    <div data-page="${kind}">
${body}
    </div>
  );
}
`;
}

/** The page that reads its data and hands it to its sections. */
function pageFile(name: string): string {
  return `import type { ReactElement } from 'react';

import { ${name}PageSections } from './${name}PageSections';
import { use${name}PageData, type I${name}PageReaders } from './use${name}PageData';

/** The page ${name}: its data, then its sections. Draw the loading and failed states with the design system's units. */
export function ${name}Page({ readers }: { readers: I${name}PageReaders }): ReactElement {
  const state = use${name}PageData(readers);
  if (state.data === null) return <div data-state={state.status} />;
  return <${name}PageSections data={state.data} />;
}
`;
}

/** The component test: every section of the plan in order, each with its words. */
function testFile(test: TestKind, name: string, view: string, from: string, kind: string, sections: Section[], reads: string[]): string {
  const parts = `[${sections.map((section) => quoted(section.part)).join(", ")}]`;
  const words = sections.flatMap((section) => Object.values(section.slots));
  const element = `<${view}${reads.length ? ` data={{ ${reads.map((read) => `${read}: null`).join(", ")} }}` : ""} />`;
  const title = quoted(`${kind} · ${name}Page places each section of its plan in order, with its words`);
  if (test === "UNIT") return `import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ${view} } from '${from}';

describe('${name}Page', () => {
  it(${title}, () => {
    const markup = renderToStaticMarkup(${element});
    expect([...markup.matchAll(/data-part="([^"]+)"/g)].map((found) => found[1])).toEqual(${parts});
${words.map((one) => `    expect(markup).toContain(renderToStaticMarkup(<>{${quoted(one)}}</>));`).join("\n")}
  });
});
`;
  return `import { expect, test } from '@playwright/experimental-ct-react';

import { ${view} } from '${from}';

test(${title}, async ({ mount }) => {
  const page = await mount(${element});
  const parts = await page.locator('[data-part]').evaluateAll((found) => found.map((one) => one.getAttribute('data-part')));
  expect(parts).toEqual(${parts});
${words.map((one) => `  await expect(page).toContainText(${quoted(one)});`).join("\n")}
});
`;
}

/** The test tier of the node a folder stands in: its manifest's kind, or null where no manifest of a web node is above it. */
function testKindOf(folder: string): TestKind | null {
  for (let at = folder; ; at = dirname(at)) {
    const manifest = join(at, "spn.apps.kind.json");
    if (existsSync(manifest)) {
      const kind = (JSON.parse(readFileSync(manifest, "utf8")) as { mtype?: unknown }).mtype;
      return kind === "MODULE_WEB" ? "UNIT" : kind === "APP_WEB" ? "COMPONENT" : null;
    }
    if (dirname(at) === at) return null;
  }
}

/** The files a plan that holds makes, by path. */
export function pageFiles(plan: Plan, name: string, out: string, tests: string, test: TestKind): Map<string, string> {
  const kind = String(plan.kind);
  const sections = (plan.sections ?? []).map((section) => section as Section);
  const reads = [...new Set(sections.flatMap((section) => section.reads))];
  const view = reads.length ? `${name}PageSections` : `${name}Page`;
  const files = new Map<string, string>();
  files.set(join(out, `${view}.tsx`), viewFile(name, view, kind, sections, reads.length > 0));
  if (reads.length) {
    files.set(join(out, `use${name}PageData.ts`), hookFile(name, reads));
    files.set(join(out, `${name}Page.tsx`), pageFile(name));
  }
  const from = relative(tests, join(out, view)).split(sep).join("/");
  const spec = `${kebab(name)}-page${test === "UNIT" ? "" : ".ct"}.spec.tsx`;
  files.set(join(tests, spec), testFile(test, name, view, from.startsWith(".") ? from : `./${from}`, kind, sections, reads));
  return files;
}

export function run(args: string[]): number {
  const words = readWords(args, { templates: VALUE, page: VALUE, out: VALUE, tests: VALUE });
  const [file, ...more] = words.paths;
  const [page, out, tests] = [words.value("page"), words.value("out"), words.value("tests")];
  if (!file || more.length || !page || !out || !tests) throw new UsageFault(`takes one plan and its three flags: \`spn-surface plan write ${usage}\`.`);
  const name = page.replace(/Page$/, "");
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) throw new UsageFault(`takes \`--page\` in Pascal case, such as \`Pricing\`, and read \`${page}\`.`);
  let plan: Plan;
  try { plan = JSON.parse(readFileSync(resolve(process.cwd(), file), "utf8")) as Plan; }
  catch (thrown) { throw new UsageFault(`reads \`${file}\` as no JSON: ${(thrown as Error).message}.`); }
  const advice: string[] = [];
  const findings = planFindings(plan, readTemplates(resolve(process.cwd(), words.value("templates") ?? join(specsRoot(), "templates"))), advice);
  for (const line of advice) console.log(`advice: ${line}`);
  if (findings.length) {
    for (const line of findings) console.log(line);
    console.log(`nothing written: the plan does not hold · ${findings.length} finding${findings.length === 1 ? "" : "s"} · exit 1`);
    return 1;
  }
  const folder = resolve(process.cwd(), tests);
  const test = testKindOf(folder);
  if (!test) throw new UsageFault(`finds no \`MODULE_WEB\` or \`APP_WEB\` node at or above \`${tests}\`, so the test's tier is unknown.`);
  const files = pageFiles(plan, name, resolve(process.cwd(), out), folder, test);
  const held = [...files.keys()].filter((path) => existsSync(path));
  if (held.length) throw new UsageFault(`overwrites no file, and these exist: ${held.join(", ")}.`);
  for (const [path, text] of files) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text, "utf8");
    console.log(`wrote ${relative(process.cwd(), path)}`);
  }
  return 0;
}
