// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Reports and templates
//           docs/02-constructs/01-devex/05-workspace/05-docs-pages.md
// The chapters are the source of truth; a rule change is edited there first, then here, in the same change.
//
// Measure a report again and write its numbers into its page file.
//
//     spn-devex report refresh check <page>     print each number a write would put on the page, beside the one the page holds
//     spn-devex report refresh write <page>     write them
//
// A SUBJECT WITH TWO ACTIONS, EACH TAKING ONE PAGE FILE. The page is a REPORT page of a reports site,
// `<site>/pages/reports/<type>.page.json`. Both actions measure the repository the page sits in and
// work out the same page; `write` is the one that saves it.
//
// WHERE A NUMBER LIVES. A number in a FACTS block (`x / y (z%)`, or a bare count) and in a TABLE (a
// cell, and the cell of the `foot`) is written in the page file. A measure an ANALYTICS block draws is
// written in the site's answers file, `<site>/data/analytics/<type>.answers.json`; the block is the
// arrangement and the answers file is the data. The digest is the LIST item `Digest: sha256:<hex>`
// under `### Measure again`; a page without one reads as not current, and the item is added.
// `measuredAt` and the sentence `Measured <Month D, YYYY>.` that ends `description` are the only
// other things written.
//
// It writes numbers and never a sentence, and it names each row it could not place; the capability
// chapter "Scripts in spn-devex", § A report's numbers are measured again by a command, says what it
// refreshes and what it refuses.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { type Action, REQUIRED, onePath, readWords, repositoryOf, scopeOf } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { withOffset } from "../../lib/clock.ts";
import { foundationAbsence as testsAbsence, measure as measureTests } from "../behaviours/coverage.ts";
import { foundationAbsence as coverageAbsence, levelRows, measure as measureCoverage } from "../coverage/measure.ts";

export const describe = "measure a coverage or a tests report again and write the numbers into its page file";

/** The report types one measuring command covers, and the ones several commands and a reading cover. */
const REFRESHED = ["COVERAGE", "TESTS"];
const READ_BY_HAND = ["AUDIT", "CODE", "DOCS"];

/** The statuses a tests report counts, in the order its tiles and its legend carry them. */
const STATUSES = ["SUCCESS", "FAILED", "PENDING", "PLANNED"] as const;

/** A column whose number above 0 is a gap, and the one whose number above 0 is a failure. */
const GAP_COLUMNS = new Set(["PENDING", "PLANNED", "Not written", "Not built", "Not proved"]);
const FAIL_COLUMNS = new Set(["FAILED"]);

/** The counts of one table row, by column heading. `null` is a column that does not apply to the row. */
type Counts = Record<string, number | null>;

/** One measured row of a Findings table: what the output calls it, how a page row is known to be it, and its counts. */
type MeasuredRow = { label: string; matches: (name: string, second: string) => boolean; counts: Counts };

/** Everything a measurement gives the page, in the page's own terms. */
type Numbers = {
  digest: string;
  /** `undefined` where the report type carries no `measuredAt`; `null` where no run is stamped. */
  measuredAt: string | null | undefined;
  tiles: Array<{ label: string; count: number; of: number | null }>;
  states: Array<{ label: string; count: number }>;
  tables: Array<{ heading: string; rows: MeasuredRow[]; total: Counts }>;
  /** The metrics of the site's answers file, by metric code. */
  answers: Record<string, number>;
};

/** A block of a page file, as far as this command reads it. */
type Block = Record<string, any>;

// ---------------------------------------------------------------------------- reading the page

/** The text a reader sees in a cell: its words without the code marks. */
const shown = (text: string): string => text.replace(/`/g, "").replace(/\s+/g, " ").trim();

/** A count as a report writes it: `1,084`. */
const written = (count: number): string => count.toLocaleString("en-US");

/** The blocks of a heading's section: from the block after it to the next heading of its level or above. */
function sectionBlocks(blocks: Block[], title: string, level: number): Block[] {
  const at = blocks.findIndex((block) => block.mtype === "HEADING" && block.level === level && shown(block.text) === title);
  if (at < 0) return [];
  const out: Block[] = [];
  for (const block of blocks.slice(at + 1)) {
    if (block.mtype === "HEADING" && block.level <= level) break;
    out.push(block);
  }
  return out;
}

// ---------------------------------------------------------------------------- the measurements

const sum = (values: number[]): number => values.reduce((all, one) => all + one, 0);

/** A tests report's numbers, from `behaviours coverage show` and the join the coverage report counts projects by. */
function testsNumbers(root: string): Numbers {
  const result = measureTests(root) as Record<string, any>;
  type Tally = { written: number; built: number; status: Record<string, number> };
  const countsOf = (one: Tally): Counts =>
    ({ Written: one.written, Built: one.built, ...Object.fromEntries(STATUSES.map((status) => [status, one.status[status] ?? 0])) });
  const added = (all: Tally[]): Tally => ({
    written: sum(all.map((one) => one.written)), built: sum(all.map((one) => one.built)),
    status: Object.fromEntries(STATUSES.map((status) => [status, sum(all.map((one) => one.status[status] ?? 0))])),
  });
  const everything = added([...result.domains, result.wholeRepository]);

  // By tier: each tier the repository owes or names, and the rows whose Tier cell names none.
  const tiered = added(result.tiers);
  const tierRows: MeasuredRow[] = result.tiers.map((measured: any) => ({
    label: `${measured.tier[0]}${measured.tier.slice(1).toLowerCase()}`,
    matches: (name: string) => name.toUpperCase() === measured.tier,
    counts: { Runs: measured.runs.length, ...countsOf(measured) },
  }));
  const untiered: Tally = {
    written: everything.written - tiered.written, built: everything.built - tiered.built,
    status: Object.fromEntries(STATUSES.map((status) => [status, everything.status[status] - tiered.status[status]])),
  };
  if (untiered.written > 0) {
    tierRows.push({ label: "No test level", matches: (name: string) => /^no test level/i.test(name), counts: { Runs: 0, ...countsOf(untiered) } });
  }
  const runs = new Set<string>(result.tiers.flatMap((tier: any) => tier.runs.map((run: any) => run.run)));

  // Apps and Packages: a project counts the rows of the constructs it has a chapter for.
  const levels = levelRows(root, result.rows as Array<{ file: string; status: string | null }>).map((level) => ({
    path: level.path,
    row: {
      label: level.name,
      matches: (name: string) => name === level.name,
      counts: {
        Written: level.rows.length, Built: level.built.length,
        ...Object.fromEntries(STATUSES.map((status) => [status, level.rows.filter((row) => row.status === status).length])),
      } as Counts,
    },
  }));
  const levelTable = (heading: string, folder: string) => {
    const rows = levels.filter((level) => level.path.startsWith(`${folder}/`)).map((level) => level.row);
    return { heading: heading, rows: rows, total: totalOf(rows) };
  };

  return {
    digest: result.digest,
    measuredAt: result.measuredAt,
    tiles: STATUSES.map((status) => ({ label: status, count: everything.status[status], of: everything.written })),
    states: STATUSES.map((status) => ({ label: status, count: everything.status[status] })),
    answers: {},
    tables: [
      { heading: "By tier", rows: tierRows, total: { Runs: runs.size, ...countsOf(everything) } },
      { heading: "Repository", rows: repositoryRows(result, countsOf), total: countsOf(everything) },
      levelTable("Apps", "apps"),
      levelTable("Packages", "packages"),
    ],
  };
}

/** A coverage report's numbers, from `coverage measure`. */
function coverageNumbers(root: string): Numbers {
  const result = measureCoverage(root) as Record<string, any>;
  type Side = { written: { rows: number }; built: { rows: number }; proved: { rows: number } };
  const sides = (one: Side): Counts => ({
    Written: one.written.rows, Built: one.built.rows, Proved: one.proved.rows,
    "Not built": one.written.rows - one.built.rows, "Not proved": one.written.rows - one.proved.rows,
  });
  const all = result.repositoryLevel;
  const levelRow = (level: any): MeasuredRow =>
    ({ label: level.name, matches: (name: string) => name === level.name, counts: { ...sides(level), "Not written": level.builtNotStated.count } });
  const levelTable = (heading: string, levels: any[]) => {
    const rows = levels.map(levelRow);
    return { heading: heading, rows: rows, total: totalOf(rows) };
  };
  return {
    digest: result.digest,
    measuredAt: undefined,
    tiles: [
      { label: "Written", count: all.written.rows, of: null },
      { label: "Built", count: all.built.rows, of: all.written.rows },
      { label: "Proved", count: all.proved.rows, of: all.written.rows },
      { label: "Not written", count: all.builtNotStated.count, of: null },
    ],
    states: [{ label: "Proved", count: all.proved.rows }, { label: "Not proved", count: all.written.rows - all.proved.rows }],
    answers: {
      written: all.written.rows, built: all.built.rows, proved: all.proved.rows, builtNotStated: all.builtNotStated.count,
      notBuilt: all.written.rows - all.built.rows, notProved: all.written.rows - all.proved.rows,
    },
    tables: [
      // Not written counts seats in `src/`, which a domain does not have, so its cell is a dash on the page.
      { heading: "Repository", rows: repositoryRows(result, (one: Side) => ({ ...sides(one), "Not written": null })),
        total: { ...sides(all), "Not written": all.builtNotStated.count } },
      levelTable("Apps", result.apps),
      levelTable("Packages", result.packages),
    ],
  };
}

/** The Repository table's rows: one for each domain, found by its folder or its name, then the whole-repository row. */
function repositoryRows(result: Record<string, any>, countsOf: (one: any) => Counts): MeasuredRow[] {
  return [
    ...result.domains.map((domain: any) => ({
      label: domain.domain,
      matches: (name: string, second: string) => second.replace(/\/$/, "") === domain.domain || name === domain.name,
      counts: countsOf(domain),
    })),
    {
      label: "the behaviours about the whole repository",
      matches: (name: string, second: string) => /README\.md$/.test(second) || /whole repository/i.test(name),
      counts: countsOf(result.wholeRepository),
    },
  ];
}

/** A table's total row: each column summed over its rows, a column no row counts left out. */
function totalOf(rows: MeasuredRow[]): Counts {
  const total: Counts = {};
  for (const row of rows) {
    for (const [column, count] of Object.entries(row.counts)) {
      if (count !== null) total[column] = (total[column] ?? 0) + count;
    }
  }
  return total;
}
// ---------------------------------------------------------------------------- writing the page

/** One number a pass puts on the page: where it sits, what the page holds there, and what the measurement gives. */
type Change = { where: string; holds: string; writes: string };

/** What one pass over the page wrote, each number it placed, and what it could not place. */
type Written = { placed: number; unplaced: string[]; changes: Change[] };

/** A share as a tile writes it: whole, never `100%` short of the whole and never `0%` above nothing. */
const shareOf = (count: number, of: number): string => {
  if (of === 0 || count === 0) return "0%";
  if (count === of) return "100%";
  const share = (count / of) * 100;
  return share < 1 ? "<1%" : `${Math.min(99, Math.round(share))}%`;
};

/** The metric of the answers file that carries each tile's count. */
const TILE_METRICS: Record<string, string> = { Written: "written", Built: "built", Proved: "proved", "Not written": "builtNotStated" };

/**
 * The FACTS blocks: a fact whose words hold `x / y (z%)` is a tile, and one that holds a bare count
 * is a state of the breakdown. A tile takes its count, its total and its share; a state its count.
 */
function writeFacts(blocks: Block[], numbers: Numbers): Written & { seen: Set<string> } {
  const unplaced: string[] = [];
  const changes: Change[] = [];
  const seen = new Set<string>();
  let placed = 0;
  for (const block of blocks) {
    if (block.mtype !== "FACTS") continue;
    for (const fact of block.facts as Block[]) {
      const label = shown(String(fact.label ?? ""));
      const asTile = /\//.test(String(fact.text));
      const tile = numbers.tiles.find((one) => one.label === label);
      const state = numbers.states.find((one) => one.label === label);
      const measured = asTile ? tile : (state ?? tile);
      if (measured === undefined) {
        unplaced.push(`the ${asTile ? "tile" : "count"} \`${label}\` is on the page, and the measurement returns no such count`);
        continue;
      }
      const count = measured.count;
      const of: number | null = "of" in measured ? (measured.of as number | null) : null;
      const text = asTile && of !== null ? `${written(count)} / ${written(of)} (${shareOf(count, of)})` : written(count);
      const where = `${asTile ? "tile" : "breakdown"} ${label}`;
      changes.push({ where: where, holds: String(fact.text), writes: text });
      seen.add(where);
      fact.text = text;
      placed += 1;
    }
  }
  return { placed: placed, unplaced: unplaced, changes: changes, seen: seen };
}

/** The mark a cell carries for a gap or a failure: one BADGE fact, in the warning or the error colour. */
const MARKS = { Gap: "WARNING", Failure: "ERROR" } as const;
const markOf = (label: keyof typeof MARKS): Block => ({
  mtype: "BADGE", labelDisplay: "TOOLTIP", label: label, text: label, startIcon: null, endIcon: null,
  color: MARKS[label], customColor: null, variant: null, shape: null, count: null, countLook: null,
});

/** One row with its count cells rewritten. A cell that holds a dash, and a column the counts do not name, stay as they are. */
function writeRow(row: Block[], columns: string[], counts: Counts, where: string): { cells: number; changes: Change[] } {
  let cells = 0;
  const changes: Change[] = [];
  row.forEach((cell, at) => {
    const column = columns[at];
    const count = column === undefined ? undefined : counts[column];
    if (at === 0 || count === undefined || count === null || /^(?:—|–|-)$/.test(String(cell.text).trim())) return;
    cells += 1;
    changes.push({ where: `${where} · ${column}`, holds: String(cell.text), writes: written(count) });
    cell.text = written(count);
    // A gap above 0 and a failure above 0 are marked; a count that fell back to 0 loses its mark.
    cell.facts = ((cell.facts ?? []) as Block[]).filter((fact) => !(fact.mtype === "BADGE" && (fact.label === "Gap" || fact.label === "Failure")));
    if (FAIL_COLUMNS.has(column) && count > 0) cell.facts.push(markOf("Failure"));
    else if (GAP_COLUMNS.has(column) && count > 0) cell.facts.push(markOf("Gap"));
  });
  return { cells: cells, changes: changes };
}

/** One Findings table, found by its heading: each row the measurement returns is written, and each row on one side alone is named. */
function writeTable(blocks: Block[], table: Numbers["tables"][number]): Written {
  // A table the page leaves out is missing only where the measurement has a row for it: a
  // repository with no package carries a sentence under Packages, and no table.
  const absent: Written = { placed: 0, unplaced: table.rows.length === 0 ? [] : [`the page has no \`${table.heading}\` table`], changes: [] };
  const found = sectionBlocks(blocks, table.heading, 3).find((block) => block.mtype === "TABLE");
  if (found === undefined) return absent;

  const columns = (found.columns as Block[]).map((column) => shown(String(column.title)));
  const unplaced: string[] = [];
  const changes: Change[] = [];
  const seen = new Set<MeasuredRow>();
  let placed = 0;
  for (const row of found.rows as Block[][]) {
    const name = shown(String(row[0]?.text ?? ""));
    const second = shown(String(row[0]?.description ?? ""));
    const measured = table.rows.find((one) => !seen.has(one) && one.matches(name, second));
    if (measured === undefined) {
      unplaced.push(`${table.heading}: the row \`${name}\` is on the page, and the measurement returns no such row`);
      continue;
    }
    seen.add(measured);
    const wrote = writeRow(row, columns, measured.counts, `${table.heading} · ${name}`);
    placed += wrote.cells;
    changes.push(...wrote.changes);
  }
  // The total is the table's foot, and each of its rows takes the table's total.
  for (const row of (found.foot ?? []) as Block[][]) {
    const wrote = writeRow(row, columns, table.total, `${table.heading} · ${shown(String(row[0]?.text ?? ""))}`);
    placed += wrote.cells;
    changes.push(...wrote.changes);
  }
  for (const row of table.rows) {
    if (seen.has(row)) continue;
    const counts = Object.entries(row.counts).filter(([, count]) => count !== null).map(([column, count]) => `${column} ${written(count as number)}`).join(" · ");
    unplaced.push(`${table.heading}: the page has no row for ${/\s/.test(row.label) ? row.label : `\`${row.label}\``} — ${counts}`);
  }
  return { placed: placed, unplaced: unplaced, changes: changes };
}

/** The site's answers file: each scalar metric the measurement gives is written, and each one it does not give is named. */
function writeAnswers(file: Block, values: Record<string, number>): Written & { codes: Set<string> } {
  const unplaced: string[] = [];
  const changes: Change[] = [];
  const codes = new Set<string>();
  const charts = new Set<string>();
  let placed = 0;
  for (const entry of (file.answers ?? []) as Block[]) {
    for (const metric of (entry.answer?.metrics ?? []) as Block[]) {
      const code = String(metric.metricCode ?? metric.code);
      const held = metric.values?.values as number[] | undefined;
      if (held === undefined || held.length !== 1) { charts.add(code); continue; }
      if (!(code in values)) { unplaced.push(`the answers file holds \`${code}\`, and the measurement returns no such count`); continue; }
      changes.push({ where: `answers ${code}`, holds: written(held[0]), writes: written(values[code]) });
      metric.values.values = [values[code]];
      codes.add(code);
      placed += 1;
    }
  }
  if (charts.size > 0) unplaced.push(`the answers file draws ${[...charts].map((code) => `\`${code}\``).join(", ")} as a chart or a list, which this command leaves as written`);
  return { placed: placed, unplaced: unplaced, changes: changes, codes: codes };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** A date as the sentence that ends a description writes it: `December 9, 2026`. */
function longDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

const DIGEST_ITEM = /^Digest: (sha256:[0-9a-f]{16})$/;

/** The list under `### Measure again`, and the item of it that holds the digest. */
function digestOf(blocks: Block[]): { list: Block | null; item: Block | null; value: string | null } {
  const list = sectionBlocks(blocks, "Measure again", 3).find((block) => block.mtype === "LIST") ?? null;
  const item = list === null ? null : ((list.items as Block[]).find((one) => DIGEST_ITEM.test(String(one.text))) ?? null);
  return { list: list, item: item, value: item === null ? null : DIGEST_ITEM.exec(String(item.text))![1] };
}

// ---------------------------------------------------------------------------- the command

/** Prints why a page is not refreshed, and answers the exit code for a refusal. */
const refused = (reason: string): number => { console.error(reason); return 1; };

const readJSON = (path: string): Block | null => { try { return JSON.parse(readFileSync(path, "utf8")) as Block; } catch { return null; } };

/** Both actions measure again and work out the page a write would save; `write` is the one that saves it. */
function run(args: string[], write: boolean): number {
  const words = readWords(args);
  const path = onePath(scopeOf(words.paths, REQUIRED));
  const named = words.paths[0];
  if (!existsSync(path)) return refused(`${named}: no such page`);

  const page = readJSON(path);
  if (page === null || page.mtype !== "REPORT" || typeof page.body !== "object" || !Array.isArray(page.body?.blocks))
    return refused(`${named}: not a report page — it must be a page file of the type \`REPORT\` with a body of blocks`);
  const blocks = page.body.blocks as Block[];
  const type = String(page.reportType ?? "");
  if (READ_BY_HAND.includes(type)) {
    const name = type.toLowerCase();
    return refused(`${named}: ${name === "audit" ? "an" : "a"} \`${name}\` report is not refreshed by a command. It is measured by several commands and a reading, ` +
      `so the \`report\` skill writes it again. This command refreshes a \`coverage\` report and a \`tests\` report.`);
  }
  if (!REFRESHED.includes(type))
    return refused(`${named}: the page's \`reportType\` reads \`${type}\`, and this command refreshes ${REFRESHED.map((one) => `\`${one}\``).join(" and ")}`);

  const root = repositoryOf(path);
  if (root === null) return refused(`${named}: no \`sprepo.json\` at or above the page, so there is no repository to measure`);
  const absence = (type === "TESTS" ? testsAbsence(root) : coverageAbsence(root)) as { absence?: string } | null;
  if (absence !== null) return refused(`${named}: ${absence.absence}`);

  const held = digestOf(blocks);
  if (held.list === null)
    return refused(`${named}: the page has no list under \`### Measure again\`, so the digest has nowhere to go. Write that list from the \`report\` skill first.`);

  const numbers = type === "TESTS" ? testsNumbers(root) : coverageNumbers(root);
  const where = relative(process.cwd(), path) || named;
  if (held.value === numbers.digest) {
    console.log(`current  ${where} — its digest ${numbers.digest} is the measurement's, so ${write ? "nothing is written" : "a write would change nothing"}`);
    return 0;
  }

  // The numbers, one kind of place at a time.
  const unplaced: string[] = [];
  const facts = writeFacts(blocks, numbers);
  unplaced.push(...facts.unplaced);
  const changes: Change[] = [...facts.changes];
  let cells = 0;
  let tables = 0;
  for (const table of numbers.tables) {
    const wrote = writeTable(blocks, table);
    cells += wrote.placed;
    if (wrote.placed > 0) tables += 1;
    unplaced.push(...wrote.unplaced);
    changes.push(...wrote.changes);
  }

  // The measure an ANALYTICS block draws is in the site's answers file, which is data apart from the page.
  const answersPath = join(dirname(dirname(dirname(path))), "data", "analytics", `${type.toLowerCase()}.answers.json`);
  const drawn = blocks.some((block) => block.mtype === "ANALYTICS");
  let answers: Block | null = null;
  let answered: ReturnType<typeof writeAnswers> | null = null;
  if (drawn) {
    answers = readJSON(answersPath);
    if (answers === null) unplaced.push(`the page draws a measure from \`${relative(process.cwd(), answersPath)}\`, and that file could not be read`);
    else { answered = writeAnswers(answers, numbers.answers); unplaced.push(...answered.unplaced); changes.push(...answered.changes); }
  }
  const placedTiles = new Set<string>(facts.seen);
  for (const [label, code] of Object.entries(TILE_METRICS)) if (answered?.codes.has(code)) placedTiles.add(`tile ${label}`);
  for (const tile of numbers.tiles) {
    if (!placedTiles.has(`tile ${tile.label}`) && !placedTiles.has(`breakdown ${tile.label}`))
      unplaced.push(`the page has no tile \`${tile.label}\` — ${written(tile.count)}${tile.of === null ? "" : ` of ${written(tile.of)}`}`);
  }
  if (type === "TESTS") {
    for (const state of numbers.states)
      if (!placedTiles.has(`breakdown ${state.label}`)) unplaced.push(`the page has no count for the state \`${state.label}\` — ${written(state.count)}`);
  }

  // The digest, `measuredAt` and the sentence that ends the description.
  const today = withOffset(new Date()).slice(0, 10);
  const oldMeasuredAt = typeof page.measuredAt === "string" ? page.measuredAt : null;
  const measuredAt = numbers.measuredAt === undefined ? today : numbers.measuredAt === null ? null : numbers.measuredAt.slice(0, 10);
  if (numbers.measuredAt === null) unplaced.push("no run is stamped, so `measuredAt` is null — Measured says so in its Scope sentence");

  if (!write) {
    // Each number a write would put on the page, beside the number the page holds there.
    const differ = changes.filter((one) => one.holds !== one.writes).length;
    console.log(`would write  ${where} — the ${type.toLowerCase()} report of ${basename(root)}, measured again and not written`);
    for (const one of changes) console.log(`  ${one.where}: ${one.writes}${one.holds === one.writes ? ", as the page holds" : ` — the page holds ${one.holds}`}`);
    console.log(`  digest: ${numbers.digest} — the page holds ${held.value ?? "none"}`);
    console.log(`  measuredAt: ${measuredAt ?? "null, because no run is stamped"} — the page holds ${oldMeasuredAt ?? "none"}`);
    console.log(`  ${changes.length} number(s), and ${differ} of them differ from the page`);
    for (const line of unplaced) console.log(`  ! ${line}`);
    return 0;
  }

  const text = `Digest: ${numbers.digest}`;
  if (held.item !== null) held.item.text = text;
  else (held.list.items as Block[]).splice((held.list.items as Block[]).length > 0 ? 1 : 0, 0, { text: text, textParts: null, title: null, marker: null, blocks: [] });
  page.measuredAt = measuredAt;
  const sentence = `Measured ${longDate(measuredAt ?? today)}.`;
  const description = String(page.description ?? "");
  page.description = /\s*Measured [A-Za-z]+ \d{1,2}, \d{4}\.\s*$/.test(description)
    ? description.replace(/\s*Measured [A-Za-z]+ \d{1,2}, \d{4}\.\s*$/, ` ${sentence}`).trimStart()
    : `${description.trimEnd()} ${sentence}`.trimStart();

  writeFileSync(path, `${JSON.stringify(page, null, 2)}\n`, "utf8");
  if (answers !== null && answered !== null && answered.placed > 0) writeFileSync(answersPath, `${JSON.stringify(answers, null, 2)}\n`, "utf8");
  console.log(`wrote    ${where} — the ${type.toLowerCase()} report of ${basename(root)}, measured again`);
  console.log(`  ${facts.placed} fact(s) · ${answered?.placed ?? 0} answer(s) · ${cells} cell(s) in ${tables} table(s) · digest ${numbers.digest}`);
  console.log(`  measuredAt ${measuredAt ?? "null: no run is stamped"}`);
  for (const line of unplaced) console.log(`  ! ${line}`);
  console.log("  left to the agent: the verdict, the terms line, the breakdown's title, Top gaps, Records and Recommendations, " +
    "each read against the new numbers.");
  return 0;
}

export const actions: Record<string, Action> = {
  check: {
    describe: "measure a coverage or a tests report again and print each number a write would put on its page file, beside the one the page holds",
    usage: "<page>",
    run: (args) => run(args, false),
  },
  write: {
    describe: "measure a coverage or a tests report again and write the numbers into its page file",
    usage: "<page>",
    run: (args) => run(args, true),
  },
};
