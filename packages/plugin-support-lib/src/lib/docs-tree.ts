// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/03-tree.md § The four seats · § The pockets · § `templates/` folder
//           docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § What a site holds · § Approach document
// The chapters are the source of truth; a rule change is edited there first, then here.
//
// The docs layout, stated once: every plugin script builds and recognizes a docs path through this
// module, which spn-devex, spn-surface, spn-apps and spn-infra each import by relative path. support-lib's unit
// suite refuses a literal layout folder in any other script of any plugin.
//
// Two layouts meet here:
//
//   <repo>/docs/                                     a repository's docs tree
//     01-purpose/ … 04-capabilities/                 the four seats, numbered in reading order
//     registers/decisions.md                         the pocket holding the repository's own rules
//     artifacts/                                     THE OLD LAYOUT. A site draws a page from its source, so no docs tree keeps one now; the
//                                                    paths below are read so the pages still standing pass until 042 closes
//       public/index.html · private/index.html       the two index pages, one over each half
//       public/docs/concept-overview.html            the Concept page, and each overview that belongs to no one domain
//       public/docs/<domain>/<name>-overview.html    a domain's overviews, in the folder named as its seat folder
//       public/docs/<domain>/constructs/<x>-construct.html  the domain's construct pages
//       public/guides/ · public/surface/             the guide pages, and each design language's samples home
//       private/reports/                             the reports somebody asked for
//     A pocket not moved yet keeps docs/, guides/ and reports/ directly in it beside one index.html (`artifactsLayout`).
//   <workspace>/.spndevex/workstreams/<state>/<NNN-subject>/
//                                                    a workstream, its approach page and its arcs
//
// Paths are compared with forward slashes.

import { existsSync } from "node:fs";
import { join, sep } from "node:path";

/** The workspace's working-state folder, at the workspace root. */
export const DEVEX = ".spndevex";
/** What the machinery records about itself, inside `.spndevex/`: the telemetry and the Stop hook's session notes. */
export const DEVEX_DEBUG = ".debug";

/**
 * Whether a `.spndevex/` holding these entries is a workspace's. One holding nothing but `.debug/` is not:
 * a hook wrote its own notes where no workspace was, and taking it for one roots every session below it
 * there, so a partner's repository is told it is day 0.
 */
export function isWorkspaceDevex(entries: string[]): boolean {
  return !(entries.length === 1 && entries[0] === DEVEX_DEBUG);
}

// ---------------------------------------------------------------------------- the docs tree

/** The folder a repository's docs tree sits in, at the repository root. */
export const DOCS = "docs";

/** The four seats, by the question each answers, in reading order (03-tree.md § The four seats). */
export const SEAT = {
  purpose: "01-purpose",
  constructs: "02-constructs",
  behaviors: "03-behaviors",
  capabilities: "04-capabilities",
} as const;
export type Seat = keyof typeof SEAT;
/** The seat folders in reading order. */
export const SEATS: readonly string[] = Object.values(SEAT);

/**
 * The six pages of the purpose seat, in reading order. The file names are fixed and each page's title is its one word; each opens on
 * `## Overview` before its first topic.
 */
export const PURPOSE_PAGES = [
  { file: "01-why.md", title: "Why", prompt: "What is wrong today: who has the problem, how it shows, and what it costs." },
  { file: "02-vision.md", title: "Vision", prompt: "What is true once the problem is solved, and the outcomes a person would notice." },
  { file: "03-who.md", title: "Who", prompt: "Who it is for and who builds it: its customers and builders, and the one table of its actors, by kind and group." },
  { file: "04-what.md", title: "What", prompt: "What it is: the solution idea, the choices that make it different, and what it refuses to be." },
  { file: "05-how.md", title: "How", prompt: "How we think, how we decide where no rule covers the case, and how we work." },
  { file: "06-goals.md", title: "Goals", prompt: "How we will know: each outcome and how it is measured." },
] as const;

/**
 * The columns of the people table, drawn on the Who page `03-who.md` (RULE.DEVEX.WORKSPACE.746): the Kind is one of these five, and the
 * Group is the repository's own family. `CUSTOMER` and `BUILDER` name the two sides of Who; `ROLE`, `PERSON` and `SYSTEM` are the actors,
 * and only an actor is ever a behaviour row's `Who`.
 */
export const PEOPLE_KINDS = ["CUSTOMER", "BUILDER", "ROLE", "PERSON", "SYSTEM"] as const;
/** The two sides of Who, which a `Who` cell never names. */
export const PEOPLE_SIDES: readonly string[] = ["CUSTOMER", "BUILDER"];

/** The seed row of each Kind, so a first table shows what each is. */
const PEOPLE_SEED: Record<(typeof PEOPLE_KINDS)[number], [who: string, group: string]> = {
  CUSTOMER: ["Whoever uses what it makes", "Customers"],
  BUILDER: ["Whoever makes it", "Builders"],
  ROLE: ["A role the model defines", "Who acts in it"],
  PERSON: ["A person with no role yet", "Who acts in it"],
  SYSTEM: ["A caller, service, job or pipeline", "Systems"],
};

/**
 * The six purpose pages a scaffold writes, as `[file name, content]`. Each opens on `## Overview` with a one-line prompt;
 * `03-who.md` carries the Kind, Who and Group header with one seed row of each Kind; `05-how.md` opens on the line naming
 * the SaaS Plane Way it inherits. A scaffold never overwrites a page that is there, so callers write only the names missing.
 */
export function purposePages(): Array<[file: string, content: string]> {
  return PURPOSE_PAGES.map((page): [string, string] => {
    const lines = [`# ${page.title}`, "", "## Overview", "", page.prompt, ""];
    if (page.file === "05-how.md")
      lines.push("This repository inherits the SaaS Plane Way and adds to it or narrows it, and never contradicts it.", "");
    if (page.file === "03-who.md")
      lines.push("| Kind | Who | Group |", "| --- | --- | --- |", ...PEOPLE_KINDS.map((kind) => `| ${kind} | ${PEOPLE_SEED[kind][0]} | ${PEOPLE_SEED[kind][1]} |`), "");
    return [page.file, lines.join("\n")];
  });
}

/** The registers pocket, unnumbered because a pocket is consulted rather than read (03-tree.md § The pockets), and the old layout's `artifacts/`, read and never started. */
export const POCKET = { registers: "registers", artifacts: "artifacts" } as const;
export type Pocket = keyof typeof POCKET;

/**
 * The folder set of the old layout's `artifacts/`, which is fixed. The
 * index of artifacts sits beside the three, directly in the pocket.
 */
export const ARTIFACT = { docs: "docs", guides: "guides", reports: "reports", surface: "surface" } as const;
export const ARTIFACT_FOLDERS: readonly string[] = Object.values(ARTIFACT);

/**
 * The two halves of the old layout's `artifacts/`: `public/` holds `docs/`, `guides/` and `surface/`, and
 * `private/` holds `reports/`. A repository that still holds the earlier layout keeps `docs/`, `guides/` and `reports/` directly in the
 * pocket until the rewrite pass moves its pages.
 */
export const VISIBILITY = { public: "public", private: "private" } as const;
export type Visibility = keyof typeof VISIBILITY;
/** Which half of the pocket each folder belongs to. */
export const VISIBILITY_OF: Record<string, Visibility> = { docs: "public", guides: "public", surface: "public", reports: "private" };
/** The folder of a domain that holds its construct pages, beside the domain's overviews. */
export const CONSTRUCT_PAGES = "constructs";

/** The one folder a seat may hold that is not documents (03-tree.md § `templates/` folder). */
export const TEMPLATES = "templates";

/** A folder's face, the file every seat, level and node carries. */
export const FACE = "README.md";
/** The decision log in the registers pocket. */
export const DECISIONS = "decisions.md";
/** What a construct page's file name ends in, beside the seat file's stem. */
export const CONSTRUCT_PAGE_SUFFIX = "-construct.html";
/** What an overview's file name ends in. */
export const OVERVIEW_PAGE_SUFFIX = "-overview.html";
/** What a guide page's file name ends in. */
export const GUIDE_PAGE_SUFFIX = "-guide.html";
/** The index of artifacts: one per repository, directly in the pocket. */
export const ARTIFACT_INDEX = "index.html";
/** The Concept page: one per repository, the entry point of the overviews, directly in the pocket's `docs` folder. */
export const HUB = "concept-overview.html";

/** Forward slashes, whatever the platform wrote. */
export const slashes = (path: string): string => path.split(sep).join("/").replace(/\\/g, "/");

/** A repository's docs tree. */
export function docsOf(repo: string): string { return join(repo, DOCS); }

/** One seat's folder inside a docs tree. */
export function seatDir(docs: string, seat: Seat): string { return join(docs, SEAT[seat]); }
export function constructsDir(docs: string): string { return seatDir(docs, "constructs"); }
export function behaviorsDir(docs: string): string { return seatDir(docs, "behaviors"); }
export function capabilitiesDir(docs: string): string { return seatDir(docs, "capabilities"); }

/** One pocket's folder inside a docs tree. */
export function pocketDir(docs: string, pocket: Pocket): string { return join(docs, POCKET[pocket]); }
export function registersDir(docs: string): string { return pocketDir(docs, "registers"); }
/** The decision log, `<docs>/registers/decisions.md`. */
export function decisionsRegister(docs: string): string { return join(registersDir(docs), DECISIONS); }
export function artifactsDir(docs: string): string { return pocketDir(docs, "artifacts"); }
/** What the earlier layout keeps directly in the pocket: `docs/`, `guides/` and `reports/`, beside one index. */
export const EARLIER_FOLDERS: readonly string[] = [ARTIFACT.docs, ARTIFACT.guides, ARTIFACT.reports];
/**
 * Which layout a docs tree's pocket has, decided once here for every writer, check and hook. A pocket that holds `public/docs/` is
 * `split`. One that holds `docs/`, `guides/`, `reports/` or an index directly in it, and no `public/docs/`, keeps the earlier layout
 * (`today`), even where `public/surface/` already stands beside them: a half-moved pocket is read where its pages still are. A pocket
 * that does not exist yet, or holds neither, is `split`, so a first page is written in the book's layout.
 */
export function artifactsLayout(docs: string): "split" | "today" {
  const pocket = artifactsDir(docs);
  if (!existsSync(pocket)) return "split";
  if (existsSync(join(pocket, VISIBILITY.public, ARTIFACT.docs))) return "split";
  return [...EARLIER_FOLDERS, ARTIFACT_INDEX].some((name) => existsSync(join(pocket, name))) ? "today" : "split";
}
/**
 * The folder one artifact folder sits in: `<pocket>/public/docs` in the split layout, `<pocket>/docs` in the earlier one. `surface/`
 * was never part of the earlier layout, so it sits in `public/` in either.
 */
export function artifactFolderDir(docs: string, folder: string): string {
  const earlier = artifactsLayout(docs) === "today" && EARLIER_FOLDERS.includes(folder);
  return join(artifactsDir(docs), ...(earlier ? [folder] : [VISIBILITY_OF[folder] ?? VISIBILITY.public, folder]));
}
/** The pocket's `docs` folder: the Concept page, and one folder for each domain or subdomain. */
export function artifactDocsDir(docs: string): string { return artifactFolderDir(docs, ARTIFACT.docs); }
/** Where a domain's construct pages sit, from the domain's folder in the pocket. */
export function domainConstructsDir(domainFolder: string): string { return join(domainFolder, CONSTRUCT_PAGES); }
export function reportsDir(docs: string): string { return artifactFolderDir(docs, ARTIFACT.reports); }
/** Where guide pages sit: the pocket folder that holds each guide produced as a page. */
export function guidePagesDir(docs: string): string { return artifactFolderDir(docs, ARTIFACT.guides); }
/** Where a design language's samples homes sit: one folder for each language. */
export function surfacePagesDir(docs: string): string { return artifactFolderDir(docs, ARTIFACT.surface); }
/** The index of artifacts of a docs tree: the pocket's own in the earlier layout, and the public one in the split layout. */
export function artifactIndex(docs: string): string {
  return artifactsLayout(docs) === "split" ? join(artifactsDir(docs), VISIBILITY.public, ARTIFACT_INDEX) : join(artifactsDir(docs), ARTIFACT_INDEX);
}
/** The index of the private half of the pocket, which holds the reports. */
export function privateIndex(docs: string): string { return join(artifactsDir(docs), VISIBILITY.private, ARTIFACT_INDEX); }
/** The Concept page page of a docs tree. */
export function hubPage(docs: string): string { return join(artifactDocsDir(docs), HUB); }
/**
 * The folder a file sits in directly under a docs tree's artifacts pocket — `reports` for
 * `<repo>/docs/artifacts/private/reports/2026/a.html` — or `null` where the file is not inside a folder of
 * that pocket. A check compares it with `ARTIFACT_FOLDERS`, because the pocket's folder set is fixed.
 */
export function artifactFolderOf(path: string): string | null {
  const parts = slashes(path).split("/");
  for (let at = 0; at + 3 < parts.length; at += 1)
    if (parts[at] === DOCS && parts[at + 1] === POCKET.artifacts) {
      const hidden = parts[at + 2] in VISIBILITY ? 1 : 0;
      return at + 3 + hidden < parts.length ? parts[at + 2 + hidden] || null : null;
    }
  return null;
}

/** Which half of the pocket a path sits in, `public` or `private`, or null where it sits in the earlier layout or outside the pocket. */
export function visibilityOf(path: string): Visibility | null {
  const parts = slashes(path).split("/");
  for (let at = 0; at + 3 < parts.length; at += 1)
    if (parts[at] === DOCS && parts[at + 1] === POCKET.artifacts) return parts[at + 2] in VISIBILITY ? (parts[at + 2] as Visibility) : null;
  return null;
}

/**
 * The path of a file under the pocket's `docs` folder, one part for each folder and the file's name
 * last — `["01-x", "constructs", "a-construct.html"]` — or `null` where the file is not under it.
 */
export function artifactDocsPathOf(path: string): string[] | null {
  const parts = slashes(path).split("/");
  for (let at = 0; at + 3 < parts.length; at += 1)
    if (parts[at] === DOCS && parts[at + 1] === POCKET.artifacts) {
      const hidden = parts[at + 2] in VISIBILITY ? 1 : 0;
      if (parts[at + 2 + hidden] === ARTIFACT.docs) return parts.slice(at + 3 + hidden);
    }
  return null;
}

const segment = (name: string): string => `/${name}/`;

/** Whether a path has the named folder as one of its segments. */
export function hasSegment(path: string, name: string): boolean {
  return slashes(path).includes(segment(name));
}

/** Whether a path sits inside the given seat. */
export function inSeat(path: string, seat: Seat): boolean { return hasSegment(path, SEAT[seat]); }
/** Whether a path sits inside the artifacts pocket. */
export function inArtifacts(path: string): boolean { return hasSegment(path, POCKET.artifacts); }
/** Whether a path sits under a `templates/` folder, which the document checks skip by folder. */
export function inTemplates(path: string): boolean { return hasSegment(path, TEMPLATES); }

/**
 * A path split where the seat folder sits: the docs tree above it, and the path inside it. Null when
 * the path is not inside the seat. `first` reads the first such segment, `last` the last one.
 */
export function splitAtSeat(path: string, seat: Seat, from: "first" | "last" = "first"): { docs: string; rel: string } | null {
  const norm = slashes(path);
  const mark = segment(SEAT[seat]);
  const at = from === "first" ? norm.indexOf(mark) : norm.lastIndexOf(mark);
  if (at < 0) return null;
  return { docs: norm.slice(0, at), rel: norm.slice(at + mark.length) };
}

/** The same relative path in another seat — a construct's behaviours file, say. Null outside `from`. */
export function mirrorPath(path: string, from: Seat, to: Seat): string | null {
  const split = splitAtSeat(path, from);
  return split ? `${split.docs}${segment(SEAT[to])}${split.rel}` : null;
}

/** A construct seat file: a `.md` in the constructs seat that is not a face. */
export function isSeatFile(path: string): boolean {
  const norm = slashes(path);
  return inSeat(norm, "constructs") && norm.endsWith(".md") && !norm.endsWith(`/${FACE}`);
}

/**
 * A page the Docs site builds: the tree's own `README.md`, or a `.md` in the purpose, constructs or behaviours seat. Such a page opens
 * on its first `##`: its title, description, readers and status are its head block, so its body holds no `# Title` and no `For:` or
 * `Status:` line (05-pages.md § Masthead and opening). The capabilities seat and the pockets keep the `#` title and the tag
 * line, because the Docs site never builds them.
 */
export function isDocsSitePage(path: string): boolean {
  const norm = slashes(path);
  if (!norm.endsWith(".md")) return false;
  const root = docsRootOf(norm);
  if (!root || !norm.startsWith(`${root}/`)) return false;
  const rel = norm.slice(root.length + 1);
  if (rel === "README.md") return true;
  const seat = rel.split("/")[0];
  return seat === SEAT.purpose || seat === SEAT.constructs || seat === SEAT.behaviors;
}

/**
 * The folder of a domain in the pocket, from its seat folder: `<docs>/02-constructs/01-x/02-y` gives
 * `<docs>/artifacts/public/docs/01-x/02-y`. The constructs seat itself gives the pocket's `docs` folder.
 * Null where the folder is not in the constructs seat.
 */
export function domainDirOf(seatFolder: string): string | null {
  const split = splitAtSeat(`${slashes(seatFolder).replace(/\/+$/, "")}/`, "constructs");
  if (!split) return null;
  return [slashes(artifactDocsDir(split.docs)), ...split.rel.split("/").filter(Boolean)].join("/");
}

/**
 * The construct page a seat file was produced as in the old layout:
 * `<docs>/02-constructs/01-x/a.md` gives `<docs>/artifacts/public/docs/01-x/constructs/a-construct.html`.
 */
export function producedPageOf(seatFile: string): string {
  const norm = slashes(seatFile);
  const page = norm.replace(/\.md$/, CONSTRUCT_PAGE_SUFFIX);
  const domain = domainDirOf(norm.slice(0, norm.lastIndexOf("/")));
  return domain === null ? page : `${domainConstructsDir(domain)}/${page.slice(page.lastIndexOf("/") + 1)}`;
}

/**
 * A construct page: an `…-construct.html` in a folder named `constructs`, under the pocket's `docs`
 * folder.
 */
export function isProducedPage(path: string): boolean {
  const inside = artifactDocsPathOf(path);
  return inside !== null && inside.at(-2) === CONSTRUCT_PAGES && slashes(path).endsWith(CONSTRUCT_PAGE_SUFFIX);
}

/**
 * The seat file a construct page is produced from, found by path alone. A path that is no construct
 * page is given back as it is.
 */
export function seatOf(producedPage: string): string {
  const norm = slashes(producedPage);
  const inside = artifactDocsPathOf(norm);
  if (inside === null || !isProducedPage(norm)) return norm;
  const visible = visibilityOf(norm);
  const docs = norm.slice(0, norm.length - [POCKET.artifacts, ...(visible ? [visible] : []), ARTIFACT.docs, ...inside].join("/").length - 1);
  const name = inside.at(-1)!.slice(0, -CONSTRUCT_PAGE_SUFFIX.length);
  return [docs, SEAT.constructs, ...inside.slice(0, -2), `${name}.md`].join("/");
}

/**
 * An overview page: an `…-overview.html` under the pocket's `docs` folder, in no folder named
 * `constructs`. The Concept page is one.
 */
export function isOverview(path: string): boolean {
  const inside = artifactDocsPathOf(path);
  return inside !== null && !inside.slice(0, -1).includes(CONSTRUCT_PAGES) && slashes(path).endsWith(OVERVIEW_PAGE_SUFFIX);
}

/**
 * Where a page belongs when its file name says it is an overview or a construct page and it sits
 * somewhere else in the artifacts pocket. The answer is the path a message names, from the
 * repository's root, with `<domain>` standing for a folder the path alone cannot give. Null for a page
 * that sits in its place, and for a file of any other kind.
 */
export function pagePlaceOf(path: string): string | null {
  const norm = slashes(path);
  const folder = artifactFolderOf(norm);
  if (folder === null) return null;
  const pocketDocs = [DOCS, POCKET.artifacts, ...(visibilityOf(norm) ? [VISIBILITY.public] : []), ARTIFACT.docs].join("/");
  const name = norm.slice(norm.lastIndexOf("/") + 1);
  if (name.endsWith(OVERVIEW_PAGE_SUFFIX)) {
    if (isOverview(norm)) return null;
    return name === HUB ? `${pocketDocs}/${name}` : `${pocketDocs}/${name} beside the Concept page, or ${pocketDocs}/<domain>/${name}`;
  }
  if (!name.endsWith(CONSTRUCT_PAGE_SUFFIX) || isProducedPage(norm)) return null;
  // The folders between the pocket's folder and the page name the domain in two places: directly in the
  // pocket under a folder named `constructs`, and beside a domain's overviews.
  const visible = visibilityOf(norm);
  const below = norm.slice(norm.lastIndexOf(segment(`${POCKET.artifacts}/${visible ? `${visible}/` : ""}${folder}`))).split("/").slice(visible ? 4 : 3, -1);
  const named = below.length > 0 && !below.includes(CONSTRUCT_PAGES) && (folder === CONSTRUCT_PAGES || folder === ARTIFACT.docs);
  return `${pocketDocs}/${named ? below.join("/") : "<domain>"}/${CONSTRUCT_PAGES}/${name}`;
}

/** A register: a `.md` in the registers pocket that is not its face. */
export function isRegister(path: string): boolean {
  const norm = slashes(path);
  return norm.endsWith(".md") && norm.includes(segment(POCKET.registers)) && !norm.endsWith(`/${FACE}`);
}

/**
 * The docs tree a path sits in, or null outside one. The tree is the `docs` folder directly above a
 * seat or a pocket; a file at the tree's own top level (its face, say) falls back to the nearest
 * `docs` folder above it.
 */
export function docsRootOf(path: string): string | null {
  const parts = slashes(path).split("/");
  const inside = new Set<string>([...SEATS, ...Object.values(POCKET)]);
  for (let i = 1; i < parts.length; i += 1)
    if (inside.has(parts[i]) && parts[i - 1] === DOCS) return parts.slice(0, i).join("/");
  for (let i = parts.length - 2; i >= 0; i -= 1)
    if (parts[i] === DOCS) return parts.slice(0, i + 1).join("/");
  return null;
}

/**
 * The foundation's page templates, relative to the foundation's root. Every produced page is
 * rendered with them, in every tree.
 */
export const BOOK_TEMPLATES = [DOCS, SEAT.capabilities, "01-devex", "05-workspace", "04-docs", TEMPLATES].join("/");
/** The foundation's page templates, under a foundation checkout. */
export function bookTemplatesDir(foundation: string): string { return join(foundation, BOOK_TEMPLATES); }

/**
 * The plugin's byte-identical copy of the book's templates, relative to the plugin's `src/`, beside
 * the ref that cites it (`refs/devex/workspace/docs/doc-sets.md`).
 */
export const PLUGIN_TEMPLATES = ["refs", "devex", "workspace", DOCS, TEMPLATES].join("/");

/**
 * The specs of the surface's app patterns, relative to the foundation's root. Each is a skeleton spec an
 * agent starts a screen of an app from, beside the chapter that states the app patterns.
 */
export const BOOK_PATTERNS = [DOCS, SEAT.capabilities, "02-support", "03-surface", "01-standards", "03-surface-catalogue", "01-common", "app-page-kinds"].join("/");
/**
 * The spn-surface plugin's byte-identical copy of those specs, relative to that plugin's `src/`, beside the
 * ref that restates the patterns chapter (`refs/support/surface/standards-patterns.md`).
 */
export const PLUGIN_PATTERNS = ["refs", "support", "surface", "app-patterns"].join("/");
/**
 * The specs of the surface's site patterns, relative to the foundation's root. Each is a skeleton spec an
 * agent starts a section of a site's page from, beside the chapter that states the site patterns.
 */
export const BOOK_SITE_PATTERNS = [DOCS, SEAT.capabilities, "02-support", "03-surface", "01-standards", "03-surface-catalogue", "01-common", "site-container-kinds"].join("/");
/**
 * The spn-surface plugin's byte-identical copy of those specs, relative to that plugin's `src/`, beside the
 * ref that restates the site patterns chapter (`refs/support/surface/site-patterns.md`).
 */
export const PLUGIN_SITE_PATTERNS = ["refs", "support", "surface", "site-patterns"].join("/");

/**
 * The page templates of the surface, one data file for each page kind, relative to the foundation's root
 * (RULE.SUPPORT.SURFACE.719). `docs face` draws the book's page-templates table from them.
 */
export const BOOK_PAGE_TEMPLATES = [DOCS, "specs", "surface", "templates"].join("/");

// ---------------------------------------------------------------------------- the workstreams

/** The container every workstream sits in, under the workspace's `.spndevex/`. */
export const WORKSTREAMS = "workstreams";
/** The container, relative to the workspace root, as a message names it. */
export const DEVEX_WORKSTREAMS = `${DEVEX}/${WORKSTREAMS}`;
/** The name that container replaced. Readers still accept it so a half-migrated workspace parses. */
export const SESSIONS = "sessions";
/** A workstream's lifecycle: `open` is being worked, `backlog` is parked, `closed` is accounted for. */
export const WORKSTREAM_STATES = ["open", "backlog", "closed"] as const;
export type WorkstreamState = (typeof WORKSTREAM_STATES)[number];
/** The folder inside a workstream holding one file per arc. */
export const ARCS = "arcs";
/** What an approach page's file name ends in. It lives in its workstream, never in a docs tree. */
export const APPROACH_SUFFIX = "-approach.html";
/** A workstream's own page. The folder carries the number and the subject, so the file name repeats neither. */
export const APPROACH_PAGE = "approach.html";

/**
 * Whether a file is an approach page: a workstream's `approach.html`, or a page named
 * `<subject>-approach.html`, which is the name a closed workstream keeps.
 */
export function isApproachPage(path: string): boolean {
  const name = slashes(path).split("/").pop() ?? "";
  return name === APPROACH_PAGE || name.endsWith(APPROACH_SUFFIX);
}

/** The folder holding one state's workstreams, `<root>/.spndevex/workstreams/<state>`. */
export function workstreamsDir(root: string, state: WorkstreamState): string {
  return join(root, DEVEX, WORKSTREAMS, state);
}

/** The same, under the name the container replaced. */
export function legacyWorkstreamsDir(root: string, state: WorkstreamState): string {
  return join(root, DEVEX, SESSIONS, state);
}

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const STATE_GROUP = `(?:${WORKSTREAM_STATES.join("|")})`;

/**
 * The pattern source for `.spndevex/workstreams/<state>/` — the prefix every workstream path starts
 * with. `legacy` also accepts the container's older name.
 */
export function workstreamPrefixSource(legacy = false): string {
  const container = legacy ? `(?:${WORKSTREAMS}|${SESSIONS})` : WORKSTREAMS;
  return `${escape(DEVEX)}\\/${container}\\/${STATE_GROUP}\\/`;
}

/**
 * The workstream folder a path sits in, and its name, or null outside one. Both container names
 * are read.
 */
export function workstreamDirOf(path: string): { folder: string; name: string } | null {
  const found = new RegExp(`^(.*\\/${workstreamPrefixSource(true)}([^/]+))\\/`).exec(slashes(path));
  return found ? { folder: found[1], name: found[2] } : null;
}
