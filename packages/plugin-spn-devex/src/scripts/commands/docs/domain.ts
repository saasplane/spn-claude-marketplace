// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md · 03-tree.md
// The chapters are the source of truth; a rule change is edited there first, then here.
//
// The domains of a book, and the subdomains under them, at every level.
//
//   spn-devex docs domain list [<book>]                    the category tree with each one's depth, title and construct count
//   spn-devex docs domain add <path> "<title>"             a domain or a subdomain: its folder, its README and its mirrors
//   spn-devex docs domain move <from> <to> [--renumber]    a construct folder or file, and its mirrors, with every link kept
//
// A category is a folder of the constructs seat at any depth: depth one a domain, every deeper one a subdomain, and the same
// folder chain stands in the behaviours and capabilities seats, so each verb acts on all three. Paths are written below the
// constructs seat. `list` only hints (over nine constructs may divide, one or two in a subdomain may fold); nothing is refused for it.
// Each verb stays inside `docs/` and deletes nothing; `move` uses `git mv` where the file is tracked.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { type Action, FLAG, REQUIRED, UsageFault, VALUE, readWords, repositoryOf } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { DOCS, SEAT, slashes } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { resolveWorkspace } from "./_lib.ts";

export const describe = "the domains of a book and the subdomains under them, at every level";

/** A category holding more constructs than this may be divided into subdomains; a subdomain holding at most `FOLD` may fold into its parent. */
const DIVIDE = 9;
const FOLD = 2;
const NUMBERED = /^(\d+)-(.+)$/;
/** The three seats a category is a folder of. A move and an add act on all three. */
const MIRRORS = [SEAT.constructs, SEAT.behaviors, SEAT.capabilities] as const;

// ---------------------------------------------------------------------------- the book

/** The docs folder of the book a path or the working folder names, and its repository. */
function bookOf(given: string | null): { docs: string; repo: string } {
  const start = resolve(given ?? process.cwd());
  let repo: string | null = null;
  if (existsSync(join(start, DOCS, SEAT.constructs))) repo = start;
  else if (basename(start) === DOCS && existsSync(join(start, SEAT.constructs))) repo = dirname(start);
  else repo = repositoryOf(start);
  if (!repo || !existsSync(join(repo, DOCS, SEAT.constructs)))
    throw new UsageFault(`finds no book: name a repository whose \`docs/${SEAT.constructs}\` exists, with \`--book <folder>\`.`);
  return { docs: join(repo, DOCS), repo };
}

const dirs = (folder: string): string[] =>
  existsSync(folder) ? readdirSync(folder, { withFileTypes: true }).filter((one) => one.isDirectory()).map((one) => one.name).sort() : [];
const files = (folder: string): string[] =>
  existsSync(folder) ? readdirSync(folder, { withFileTypes: true }).filter((one) => one.isFile() && one.name.endsWith(".md") && one.name !== "README.md").map((one) => one.name).sort() : [];

/** A path typed below the constructs seat, or with its `docs/02-constructs/` front, as the segments below the seat. A path outside `docs/` is refused. */
function segmentsOf(typed: string): string[] {
  const text = slashes(typed).replace(/^\.\//, "").replace(/\/+$/, "");
  if (text.startsWith("/") || /(^|\/)\.\.(\/|$)/.test(text))
    throw new UsageFault(`takes a path below \`docs/${SEAT.constructs}\`, and \`${typed}\` reaches outside \`docs/\`.`);
  const prefix = `${DOCS}/${SEAT.constructs}/`;
  const below = text.startsWith(prefix) ? text.slice(prefix.length) : text;
  const parts = below.split("/").filter(Boolean);
  if (!parts.length) throw new UsageFault("needs a path below the constructs seat.");
  return parts;
}

/** The folder a segment names inside a folder: the folder of exactly that name, or the one whose name without its number is that word. */
function folderNamed(parent: string, segment: string): string | null {
  const held = dirs(parent);
  if (held.includes(segment)) return segment;
  const byWord = held.filter((name) => NUMBERED.exec(name)?.[2] === segment);
  return byWord.length === 1 ? byWord[0] : null;
}

const two = (n: number): string => String(n).padStart(2, "0");

/** The head a new README opens with, and the slot its body leaves for the author. */
function readmeFor(title: string, id: string, subdomain: boolean): string {
  const head = { id, title, lenses: ["LEAD"], status: "PLANNING", description: `${title}.`, summary: `${title}.` };
  const part = subdomain ? "the part of a domain" : "the domain";
  return `<!-- spn:doc\n${JSON.stringify(head, null, 2)}\n-->\n\n## Overview\n\n{{The intro and the promise: what ${part} is for, in the reader's words, and what you can do once you have read the path.}}\n`;
}

// ---------------------------------------------------------------------------- list

type Category = { path: string; depth: number; title: string; constructs: number; hint: string | null };

function titleOf(readme: string): string {
  if (!existsSync(readme)) return "(no README)";
  const head = /<!--\s*spn:doc\s*([\s\S]*?)-->/.exec(readFileSync(readme, "utf8"));
  try { return String((JSON.parse(head?.[1] ?? "{}") as { title?: string }).title ?? "(no title)"); } catch { return "(head unreadable)"; }
}

/** Every category of the constructs seat, parents before the folders under them. */
function categories(docs: string): Category[] {
  const seat = join(docs, SEAT.constructs);
  const out: Category[] = [];
  const walk = (folder: string, trail: string[]): void => {
    for (const name of dirs(folder)) {
      const here = join(folder, name);
      const depth = trail.length + 1;
      const constructs = files(here).length;
      const hint = constructs > DIVIDE ? `consider dividing into subdomains (${constructs} constructs, more than ${DIVIDE})`
        : depth > 1 && constructs >= 1 && constructs <= FOLD ? `consider folding into its parent (${constructs} construct${constructs === 1 ? "" : "s"})` : null;
      out.push({ path: [...trail, name].join("/"), depth, title: titleOf(join(here, "README.md")), constructs, hint });
      walk(here, [...trail, name]);
    }
  };
  walk(seat, []);
  return out;
}

function list(args: string[]): number {
  const words = readWords(args, { json: FLAG });
  if (words.paths.length > 1) throw new UsageFault("takes one book.");
  const { docs } = bookOf(words.paths[0] ?? null);
  const found = categories(docs);
  if (words.given("json")) { console.log(JSON.stringify(found, null, 2)); return 0; }
  for (const one of found) {
    const kind = one.depth === 1 ? "DOMAIN" : "SUBDOMAIN";
    console.log(`${"  ".repeat(one.depth - 1)}${basename(one.path)}  ${kind} depth ${one.depth} · ${one.constructs} construct${one.constructs === 1 ? "" : "s"} · ${one.title}${one.hint ? `\n${"  ".repeat(one.depth - 1)}  ! ${one.hint}` : ""}`);
  }
  console.log(found.length ? `\n${found.length} categories` : "\nno category: the constructs seat holds no folder");
  return 0;
}

// ---------------------------------------------------------------------------- add

function add(args: string[]): number {
  const words = readWords(args, { book: VALUE, "dry-run": FLAG });
  const [typed, title, ...more] = words.paths;
  if (!typed || !title || more.length) throw new UsageFault("takes a path and a title: `domain add <path> \"<title>\"`.");
  const { docs, repo } = bookOf(words.value("book"));
  const dry = words.given("dry-run");
  const parts = segmentsOf(typed);
  const seat = join(docs, SEAT.constructs);
  // THE PARENT MUST BE A CATEGORY: each folder above the new one exists in the constructs seat.
  let parent = seat;
  const chain: string[] = [];
  for (const segment of parts.slice(0, -1)) {
    const found = folderNamed(parent, segment);
    if (found === null) { console.log(`Refused: \`${parts.slice(0, -1).join("/")}\` is no category of the constructs seat (\`${segment}\` is not a folder there). Add the parent first. Nothing was written.`); return 1; }
    parent = join(parent, found);
    chain.push(found);
  }
  const last = parts[parts.length - 1];
  const given = NUMBERED.exec(last);
  const siblings = dirs(parent);
  const taken = siblings.map((name) => Number(NUMBERED.exec(name)?.[1] ?? 0));
  const slug = given ? given[2] : last;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) { console.log(`Refused: \`${slug}\` is not a folder word (lower case words joined by dashes). Nothing was written.`); return 1; }
  if (siblings.some((name) => (NUMBERED.exec(name)?.[2] ?? name) === slug)) { console.log(`Refused: a category named \`${slug}\` is already there. Nothing was written.`); return 1; }
  const number = given ? Number(given[1]) : Math.max(0, ...taken) + 1;
  if (taken.includes(number)) { console.log(`Refused: the number ${two(number)} is taken among its siblings. Nothing was written.`); return 1; }
  const name = `${two(number)}-${slug}`;
  const chainTo = [...chain, name];
  const subdomain = chainTo.length > 1;
  const made: string[] = [];
  const write = (seatName: string): void => {
    const folder = join(docs, seatName, ...chainTo);
    if (!dry) mkdirSync(folder, { recursive: true });
    made.push(relative(repo, folder));
  };
  // The constructs folder, then the mirrors wherever the parent has one (a top domain's parent is the seat).
  write(SEAT.constructs);
  for (const mirror of [SEAT.behaviors, SEAT.capabilities]) {
    const above = join(docs, mirror, ...chain);
    if (existsSync(above)) write(mirror);
  }
  const readme = join(docs, SEAT.constructs, ...chainTo, "README.md");
  const id = `${basename(repo).replace(/^spn-/, "")}-constructs-${chainTo.join("-")}`;
  if (!dry) writeFileSync(readme, readmeFor(title, id, subdomain));
  made.push(relative(repo, readme));
  console.log(`${dry ? "would make" : "made"} ${subdomain ? "subdomain" : "domain"} ${chainTo.join("/")} · ${title}`);
  for (const one of made) console.log(`  ${one}`);
  console.log(`fill the README's Overview slot, then \`docs page write\` on its constructs as they arrive`);
  return 0;
}

// ---------------------------------------------------------------------------- move

/** One rename of the plan, as paths relative to `docs/` with forward slashes. */
type Rename = { from: string; to: string };

const walkFiles = (folder: string, pick: (file: string) => boolean): string[] =>
  !existsSync(folder) ? [] : readdirSync(folder, { withFileTypes: true }).flatMap((one) => {
    const full = join(folder, one.name);
    if (one.isDirectory()) return one.name === "node_modules" || one.name === ".git" ? [] : walkFiles(full, pick);
    return pick(full) ? [full] : [];
  });

/** The renumbering of one folder's numbered entries: contiguous from 01 in the order they stand, with the entries `leaving` out and `arriving` in. */
function renumbered(folder: string, leaving: string[], arriving: string[]): Array<[string, string]> {
  const entries = [...dirs(folder), ...files(folder)].filter((name) => !leaving.includes(name) && NUMBERED.test(name));
  const read = (name: string, arrives: boolean) => ({ name, key: Number(NUMBERED.exec(name)![1]), tail: NUMBERED.exec(name)![2], arrives });
  // An entry that arrives takes the number it was given, and an entry already standing there moves down one.
  const all = [...entries.map((name) => read(name, false)), ...arriving.map((name) => read(name, true))]
    .sort((a, b) => a.key - b.key || Number(b.arrives) - Number(a.arrives) || a.tail.localeCompare(b.tail));
  return all.map((one, at) => [one.name, `${two(at + 1)}-${one.tail}`] as [string, string]).filter(([a, b]) => a !== b);
}

function move(args: string[]): number {
  const words = readWords(args, { book: VALUE, renumber: FLAG, "dry-run": FLAG, plugins: VALUE });
  const [fromTyped, toTyped, ...more] = words.paths;
  if (!fromTyped || !toTyped || more.length) throw new UsageFault("takes two paths: `domain move <from> <to> [--renumber]`.");
  const { docs, repo } = bookOf(words.value("book"));
  const dry = words.given("dry-run");
  const from = segmentsOf(fromTyped);
  const to = segmentsOf(toTyped);
  const seat = join(docs, SEAT.constructs);
  const refuse = (why: string): number => { console.log(`Refused: ${why}. Nothing was changed.`); return 1; };
  if (!existsSync(join(seat, ...from))) return refuse(`\`${from.join("/")}\` is not in the constructs seat`);
  if (existsSync(join(seat, ...to))) return refuse(`\`${to.join("/")}\` is already there`);
  const parentTo = join(seat, ...to.slice(0, -1));
  if (to.length > 1 && !(existsSync(parentTo) && statSync(parentTo).isDirectory())) return refuse(`\`${to.slice(0, -1).join("/")}\` is no category to move into`);
  if (join(seat, ...to).startsWith(join(seat, ...from) + sep)) return refuse("a folder cannot move into itself");
  const isFolder = statSync(join(seat, ...from)).isDirectory();
  // A file moves into a category; a folder moves to a place a category may stand.
  if (!isFolder && !to[to.length - 1].endsWith(".md")) return refuse("a construct file keeps its `.md` name");

  // THE PLAN: the move itself, then the renumbering of the folder it leaves and the folder it enters.
  const renames: Rename[] = [{ from: from.join("/"), to: to.join("/") }];
  if (words.given("renumber")) {
    const parentFrom = from.slice(0, -1);
    const parentToSegments = to.slice(0, -1);
    const sameParent = parentFrom.join("/") === parentToSegments.join("/");
    const leaving = [from[from.length - 1]];
    const arriving = [to[to.length - 1]];
    const sourcePlan = sameParent ? renumbered(join(seat, ...parentFrom), leaving, arriving) : renumbered(join(seat, ...parentFrom), leaving, []);
    for (const [a, b] of sourcePlan) renames.push({ from: [...parentFrom, a].join("/"), to: [...parentFrom, b].join("/") });
    if (!sameParent) for (const [a, b] of renumbered(join(seat, ...parentToSegments), [], arriving)) {
      if (a === arriving[0]) { renames[0].to = [...parentToSegments, b].join("/"); continue; }
      renames.push({ from: [...parentToSegments, a].join("/"), to: [...parentToSegments, b].join("/") });
    }
    // The moved entry itself takes the number the renumbering gives it in its new folder.
    if (sameParent) {
      const mine = sourcePlan.find(([a]) => a === arriving[0]);
      if (mine) renames[0].to = [...parentToSegments, mine[1]].join("/");
      const dropped = renames.findIndex((one, at) => at > 0 && one.from === renames[0].to);
      if (dropped > 0) renames.splice(dropped, 1);
    }
  }

  // EVERY RENAME APPLIES TO EACH SEAT THAT HOLDS THE PATH: a construct file is `<name>.md` in the behaviours seat as well, and a folder is one chain.
  type Step = { seat: string; from: string; to: string };
  const steps: Step[] = [];
  for (const one of renames)
    for (const mirror of MIRRORS)
      if (existsSync(join(docs, mirror, ...one.from.split("/")))) steps.push({ seat: mirror, from: `${mirror}/${one.from}`, to: `${mirror}/${one.to}` });
  // A construct FILE `<n>-<name>.md` has its chapters in the folder `<n>-<name>/` of the capabilities seat (and of the behaviours seat, where a behaviour is split), and that folder moves with it.
  for (const one of renames) {
    if (!one.from.endsWith(".md") || !one.to.endsWith(".md")) continue;
    const folderFrom = one.from.slice(0, -3);
    for (const mirror of [SEAT.behaviors, SEAT.capabilities]) {
      const there = join(docs, mirror, ...folderFrom.split("/"));
      if (existsSync(there) && statSync(there).isDirectory())
        steps.push({ seat: mirror, from: `${mirror}/${folderFrom}`, to: `${mirror}/${one.to.slice(0, -3)}` });
    }
  }
  // A target of the plan that already stands in a mirror and is not itself moved away is a clash.
  for (const step of steps) {
    const target = join(docs, step.to);
    if (existsSync(target) && !steps.some((other) => other.from === step.to)) return refuse(`\`${step.to}\` is already there`);
  }

  // THE MAP OF A PATH: the longest renamed prefix wins. Built from the plan before anything moves, so links resolve against the old tree.
  const mapPath = (docRelative: string): string => {
    let best: Step | null = null;
    for (const step of steps)
      if ((docRelative === step.from || docRelative.startsWith(`${step.from}/`)) && (!best || step.from.length > best.from.length)) best = step;
    return best ? `${best.to}${docRelative.slice(best.from.length)}` : docRelative;
  };

  // THE LINKS of every Markdown file of the book, read against the old tree and written against the new one.
  const linkPattern = /(\]\()([^)\s]+?)((?:#[^)\s]*)?\))/g;
  const edits: Array<{ file: string; text: string; links: number }> = [];
  const moved: string[] = [];
  for (const file of walkFiles(docs, (path) => path.endsWith(".md"))) {
    const oldRel = slashes(relative(docs, file));
    const newRel = mapPath(oldRel);
    let links = 0;
    const text = readFileSync(file, "utf8").replace(linkPattern, (whole, open: string, target: string, tail: string) => {
      if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) return whole;
      const resolved = slashes(relative(docs, resolve(dirname(file), target)));
      if (resolved.startsWith("..")) return whole;
      const there = mapPath(resolved);
      if (there === resolved && newRel === oldRel) return whole;
      let next = slashes(relative(dirname(join(docs, newRel)), join(docs, there)));
      if (!next.startsWith(".")) next = target.startsWith("./") ? `./${next}` : next;
      if (next === target) return whole;
      links += 1;
      return `${open}${next}${tail}`;
    });
    if (links) edits.push({ file, text, links });
    if (newRel !== oldRel && oldRel.startsWith(`${SEAT.constructs}/`) && oldRel.endsWith(".md") && basename(oldRel) !== "README.md") moved.push(newRel);
  }

  // THE BOOK PATHS IN THE PLUGINS' REFERENCES: `<book repo>/docs/<seat>/<path>` wherever a plugin names it.
  const marketplace = words.value("plugins") ?? (existsSync(join(resolveWorkspace(), "spn-claude-marketplace")) ? join(resolveWorkspace(), "spn-claude-marketplace") : null);
  const repoNames = [...new Set([basename(repo), basename(repo).replace(/-global$/, "")])];
  const plugin: Array<{ file: string; text: string; count: number }> = [];
  if (marketplace && existsSync(join(marketplace, "packages"))) {
    const roots = dirs(join(marketplace, "packages")).flatMap((name) => ["refs", "skills", "agents"].map((one) => join(marketplace, "packages", name, "src", one)));
    for (const file of roots.flatMap((root) => walkFiles(root, (path) => /\.(md|json)$/.test(path)))) {
      let count = 0;
      let text = readFileSync(file, "utf8");
      for (const step of steps) for (const name of repoNames) {
        const from = `${name}/${DOCS}/${step.from}`;
        const pattern = new RegExp(`${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9_-])`, "g");
        text = text.replace(pattern, () => { count += 1; return `${name}/${DOCS}/${step.to}`; });
      }
      if (count) plugin.push({ file, text, count });
    }
  }

  // THE RENAMES, in two phases so a swap of two numbers never lands on a name still held.
  console.log(`${dry ? "would move" : "moved"} ${steps.length} path${steps.length === 1 ? "" : "s"}`);
  for (const step of steps) console.log(`  ${DOCS}/${step.from} → ${DOCS}/${step.to}`);
  if (!dry) {
    const temp = (step: Step, at: number): string => `${step.from}.spn-move-${at}`;
    const mv = (a: string, b: string): void => {
      mkdirSync(dirname(join(docs, b)), { recursive: true });
      try { execFileSync("git", ["-C", repo, "mv", `${DOCS}/${a}`, `${DOCS}/${b}`], { stdio: "pipe" }); }
      catch { renameSync(join(docs, a), join(docs, b)); }
    };
    // Deepest paths first, so a folder is renamed after what it holds has moved out.
    const order = [...steps].sort((a, b) => b.from.split("/").length - a.from.split("/").length);
    // A step inside a folder that also moves is carried by that folder's own step.
    const lone = order.filter((step) => !order.some((other) => other !== step && step.from.startsWith(`${other.from}/`)));
    lone.forEach((step, at) => mv(step.from, temp(step, at)));
    lone.forEach((step, at) => mv(temp(step, at), step.to));
    for (const edit of edits) writeFileSync(join(docs, mapPath(slashes(relative(docs, edit.file)))), edit.text);
    for (const edit of plugin) writeFileSync(edit.file, edit.text);
  }
  const linkCount = edits.reduce((sum, edit) => sum + edit.links, 0);
  console.log(`${dry ? "would rewrite" : "rewrote"} ${linkCount} link${linkCount === 1 ? "" : "s"} in ${edits.length} book file${edits.length === 1 ? "" : "s"}`);
  for (const edit of edits) console.log(`  ${DOCS}/${slashes(relative(docs, edit.file))} · ${edit.links}`);
  const pluginCount = plugin.reduce((sum, edit) => sum + edit.count, 0);
  console.log(`${dry ? "would rewrite" : "rewrote"} ${pluginCount} book path${pluginCount === 1 ? "" : "s"} in ${plugin.length} plugin reference${plugin.length === 1 ? "" : "s"}${marketplace ? "" : " (no marketplace beside the book, so none read)"}`);
  for (const edit of plugin) console.log(`  ${marketplace ? relative(marketplace, edit.file) : edit.file} · ${edit.count}`);
  const pages = [...new Set(moved)].sort();
  if (pages.length) {
    console.log("to regenerate, each construct page at its new path:");
    for (const page of pages) console.log(`  spn-devex docs page write ${DOCS}/${page}`);
  }
  return 0;
}

export const actions: Record<string, Action> = {
  list: {
    describe: "the category tree of the constructs seat: each folder's depth (domain, then subdomains at any level), its README's title and its construct count, with a hint where one may be divided or folded",
    usage: "[<book>] [--json]",
    run: list,
  },
  add: {
    describe: "make a domain or a subdomain: its folder at the next free number among its siblings, its README from the template, and the same folders in the behaviours and capabilities seats; refuses a parent that is no category",
    usage: "<path> \"<title>\" [--book <folder>] [--dry-run]",
    run: add,
  },
  move: {
    describe: "move a construct folder or file with its behaviours and capabilities, renumbering siblings with --renumber, rewrite every link in the book and every book path in the plugins' references, and name the pages to produce again",
    usage: "<from> <to> [--renumber] [--dry-run] [--book <folder>] [--plugins <marketplace>]",
    run: move,
  },
};

void REQUIRED;
