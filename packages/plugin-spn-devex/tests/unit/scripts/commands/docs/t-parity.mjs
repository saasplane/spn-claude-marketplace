import { PLUGIN } from "../../../../helpers/harness.mjs";
// `docs parity` — three set checks, replacing a resolver (decision `E`): the constructs and
// behaviours seats pair file for file by PATH, a capabilities folder names a real package and every
// package has a folder, and every `Who` a row names resolves to the personas table and back. Split
// out of `t-seats.mjs` (`N101` step 5), which carried every seat-shaped check in one file before the
// plugin ran through `cli.ts`.
//
// THREE SET CHECKS REPLACE A RESOLVER. The `Node` cell used to be matched against every declared
// name, accepting a hit anywhere inside either string — so a cell reading `the estate declaration`
// resolved through a node called `estate` and read as checked. Every case here plants a known-bad
// that is bad in the check's OWN terms: a path with no pair, a folder naming no package, a `Who`
// naming no persona. Id coverage is deliberately absent: the CLI's `behaviours-join.ts` already does
// it in both directions under `RULE.SUPPORT.APPS.084`, and a second copy is the divergence that file warns
// about.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { SEAT } from "../../../../../../plugin-support-lib/src/lib/docs-tree.ts";

const TOOL = resolve(PLUGIN, "src", "scripts", "cli.ts");
const BASE = mkdtempSync(join(tmpdir(), "t-docs-set-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));

let made = 0;
function repo(files, { type = "APPS" } = {}) {
  made += 1;
  const root = join(BASE, `r${made}`);
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, "spn.devex.repo.json"), JSON.stringify({ type, name: "t", config: null }));
  for (const [path, text] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, text, "utf8");
  }
  return root;
}

const block = (o) => `<!-- spn:doc\n${JSON.stringify(o, null, 2)}\n-->\n`;
const doc = (o, body = "Some prose.\n", tag = null) =>
  block({ summary: `What ${o.title} is.`, ...o }) +
  `\n# ${o.title}\n\n` + (tag === null ? "" : tag + "\n\n") + body;

const seat = (id, { binds = "", proof = "" } = {}) => doc(
  { id, variant: "construct", parentId: "concept", title: id, lenses: ["ARCHITECT"],
    status: "PLANNING", dependsOn: [] },
  "## Terms\n\n| Term | Contract | Means |\n| --- | --- | --- |\n| Thing | `SPThing` | a thing |\n\n" +
  "## Model\n\nThe model.\n\n## Parts\n\nThe parts.\n\n## Boundary\n\nThe boundary.\n\n" +
  `## Binds\n\n| Rule | What it decides | Weight |\n| --- | --- | --- |\n| a chapter | a thing | MUST |\n\n${binds}\n` +
  `## Proof\n\nWhat proves it.\n\n${proof}\n`,
  "`For: Architect` · `Status: 🔮 PLANNING`");

const register = (id, rows) => doc(
  { id, variant: "behaviors", title: id, lenses: ["QA"], status: "PLANNING" },
  "| Id | Who | Does | Sees | Where | Type | Tier | Status | Updated at |\n" +
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n" +
  rows.map((r) => `| ${r[0]} | A person | ${r[1]} | a result | pkg-ts | POSITIVE | ${r[2]} | ${r[3]} | — |\n`).join(""));

function run(root, args) {
  try {
    return execFileSync(process.execPath, [TOOL, "docs", ...args],
      { encoding: "utf8", cwd: root, stdio: "pipe", env: { ...process.env, SPN_WORKSPACE: root } });
  } catch (e) { return String(e.stdout ?? "") + String(e.stderr ?? ""); }
}

let n = 0, failed = 0;
function one(name, got, want) {
  n += 1;
  const ok = typeof want === "function" ? want(got) : got === want;
  if (!ok) { failed += 1; console.log(`  FAIL  ${name}\n        got: ${JSON.stringify(String(got).slice(0, 300))}`); }
  else console.log(`  PASS  ${name}`);
}
const has = (s) => (got) => String(got).includes(s);
const lacks = (s) => (got) => !String(got).includes(s);

const kind = JSON.stringify({ kind: "MODULE_SERVER", name: "Pkg", config: { code: "pkg" } });
// The people table, `01-purpose/03-who.md`. An actor is a ROLE unless it is written `[KIND] name`.
const PEOPLE = `docs/${SEAT.purpose}/03-who.md`;
const personas = (actors) => doc(
  { id: "p", variant: "behaviors", title: "People", lenses: ["QA"], status: "PLANNING" },
  "## Overview\n\nWho it is for, and who acts in it.\n\n| Kind | Who | Group |\n| --- | --- | --- |\n" +
  actors.map((a) => { const m = /^\[(\w+)\] (.*)$/.exec(a); return `| ${m ? m[1] : "ROLE"} | **${m ? m[2] : a}** | Team |\n`; }).join(""));

console.log("=== the two seats pair file for file, and the pairing is of PATHS");
{
  const paired = {
    [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
    [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: register("b", [["CORE.BOOT.01", "x", "UNIT", "PLANNED"]]),
  };
  one("a construct with its behaviours file at the same path is clean",
      run(repo(paired), ["parity", "check", "."]), lacks("parity"));

  // A BEHAVIOURS FILE WITH NO ROWS IS HONEST where the product is not built — two of
  // `spn-launchpad-ts`'s three carry none, because Surfaces and Web Shell settle declarations rather
  // than acts. A check requiring a row per file would fail them on day one.
  one("an empty behaviours file pairs, because parity is of paths and never of rows",
      run(repo({ ...paired, [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: register("b", []) }), ["parity", "check", "."]),
      lacks("parity"));

  one("a construct with no behaviours file at its own path is reported",
      run(repo({ [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
                 [`docs/${SEAT.behaviors}/01-core/02-other.md`]: register("o", []) }), ["parity", "check", "."]),
      has(`no \`${SEAT.behaviors}/01-core/01-boot.md\``));

  one("and rows with no construct are reported the other way",
      run(repo({ [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
                 [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: register("b", []),
                 [`docs/${SEAT.behaviors}/01-core/02-ghost.md`]: register("g", []) }), ["parity", "check", "."]),
      has(`no \`${SEAT.constructs}/01-core/02-ghost.md\``));

  one("the same file under a different domain is not the same path",
      run(repo({ [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
                 [`docs/${SEAT.behaviors}/02-other/01-boot.md`]: register("b", []) }), ["parity", "check", "."]),
      (g) => g.includes(`no \`${SEAT.behaviors}/01-core/01-boot.md\``) && g.includes(`no \`${SEAT.constructs}/02-other/01-boot.md\``));

  one("a face and the people table are not topics, and pair with nothing",
      run(repo({ ...paired, [`docs/${SEAT.behaviors}/README.md`]: doc({ id: "f", variant: "behaviors", title: "F", lenses: ["QA"], status: "PLANNING" }),
                 [PEOPLE]: personas(["A person"]) }), ["parity", "check", "."]),
      lacks("parity"));

  // AN ABSENT SCAN AND AN ABSENT FINDING MUST NOT SHARE A VERDICT.
  one("a repository with no behaviours seat says so rather than reading clean",
      run(repo({ [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"), [`docs/${SEAT.capabilities}/x/pkg-ts/a.md`]: "# a\n" }), ["parity", "check", "."]),
      has("nothing was compared"));
}

console.log("\n=== a capability folder names a package, and every package has a folder");
{
  const good = {
    [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
    [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: register("b", []),
    [`docs/${SEAT.capabilities}/01-core/pkg-ts/01-boot.md`]: "# Boot\n",
    "packages/pkg-ts/spn.apps.kind.json": kind,
  };
  one("a folder named after a real package is clean", run(repo(good), ["parity", "check", "."]), lacks("mirror"));

  one("a folder naming no package of this repository is reported",
      run(repo({ ...good, [`docs/${SEAT.capabilities}/01-core/ghost-ts/01-boot.md`]: "# g\n" }), ["parity", "check", "."]),
      has("`ghost-ts` is a folder of the capabilities seat and no package"));

  one("a package with no folder is reported the other way",
      run(repo({ ...good, "packages/orphan-ts/spn.apps.kind.json": kind }), ["parity", "check", "."]),
      has(`\`orphan-ts\` declares itself a package and \`${SEAT.capabilities}/\` carries no folder`));

  // A MANIFEST SITS TWO LEVELS DOWN AND NO DEEPER. A module inside an app and a fixture estate under
  // `tests/` each declare something that is not a package of this repository.
  one("a module inside a package is not a second package",
      run(repo({ ...good, "packages/pkg-ts/src/modules/order/spn.apps.kind.json": kind }), ["parity", "check", "."]),
      lacks("`order` declares itself a package"));
  one("and a fixture estate under tests is not one either",
      run(repo({ ...good, "packages/pkg-ts/tests/fixtures/estate/packages/infra-x/spn.infra.package.json": "{}" }), ["parity", "check", "."]),
      lacks("`infra-x` declares itself a package"));
  one("a built copy under dist is not a second package",
      run(repo({ ...good, "packages/pkg-ts/dist/spn.apps.kind.json": kind }), ["parity", "check", "."]),
      lacks("`dist` declares itself a package"));

  // A BOOK MIRRORS NO PACKAGES. The foundation's capabilities seat is the standard per topic, and its
  // folders are areas rather than packages. Judged this way it reported 129 correct constructs as
  // uncovered.
  one("a FOUNDATION repository is exempt",
      run(repo({ [`docs/${SEAT.capabilities}/01-devex/04-workspace/04-docs.md`]: "# d\n" }, { type: "FOUNDATION" }), ["parity", "check", "."]),
      lacks("mirror"));
  one("and an APPS repository with the same shape is not",
      run(repo({ [`docs/${SEAT.capabilities}/01-devex/04-workspace/04-docs.md`]: "# d\n", "packages/pkg-ts/spn.apps.kind.json": kind }), ["parity", "check", "."]),
      has("`04-workspace` is a folder of the capabilities seat and no package"));

  one("a repository declaring no package at all says so rather than reading clean",
      run(repo({ [`docs/${SEAT.capabilities}/01-core/pkg-ts/01-boot.md`]: "# b\n" }), ["parity", "check", "."]),
      has("nothing in this repository declares a package"));
}

console.log("\n=== every Who resolves to the people table, and every role is named by a row");
{
  const rows = (who) => doc(
    { id: "b", variant: "behaviors", title: "b", lenses: ["QA"], status: "PLANNING" },
    "| Id | Who | Does | Sees | Type | Tier | Status | Updated at |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n" +
    `| CORE.BOOT.01 | ${who} | can boot | a result | POSITIVE | UNIT | PLANNED | — |\n`);
  const tree = (who, actors) => ({
    [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
    [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: rows(who),
    [PEOPLE]: personas(actors),
  });

  one("a Who the table declares is clean",
      run(repo(tree("A web developer", ["A web developer"])), ["parity", "check", "."]), lacks("personas"));

  // THE ARTICLE AND THE FORMATTING COME OFF, AND NOTHING ELSE DOES. `Service app` in the table and
  // `a service app` in a cell are the same person, and two repositories spell them those two ways.
  one("a leading article is not a different persona",
      run(repo(tree("a service app", ["Service app"])), ["parity", "check", "."]), lacks("personas"));

  one("a Who nobody declared is reported",
      run(repo(tree("A quality engineer", ["A web developer"])), ["parity", "check", "."]),
      has("`A quality engineer` is a `Who` and the people table declares no such person"));

  one("a persona no row names is reported the other way",
      run(repo(tree("A web developer", ["A web developer", "An architect"])), ["parity", "check", "."]),
      has("`An architect` is declared as a role and no behaviour row names it"));

  // NO SUBSTRING. That looseness is exactly what the retired `Node` resolver did — and a `Who` of
  // *a module* matching a persona called *a module service* is the same mistake in a new place.
  one("a persona is matched whole, never as part of a longer one",
      run(repo(tree("A module", ["A module service"])), ["parity", "check", "."]),
      has("`A module` is a `Who` and the people table declares no such person"));

  // THE RULE IS ANCHORED TO THE CELL, so a seat whose rows carry no Who owes no table. `spn-infra`
  // and `spn-support-infra` write `Observably · Where · Because`, with neither an id nor an actor.
  one("a seat whose rows carry no Who owes no people table, and the absence is named",
      run(repo({ [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
                 [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: doc(
                   { id: "b", variant: "behaviors", title: "b", lenses: ["INFRA"], status: "PLANNING" },
                   "| Observably | Where | Because |\n| --- | --- | --- |\n| it stands | pkg | ground |\n") }),
          ["parity", "check", "."]),
      has("no row carrying a `Who`, so nothing was compared"));

  one("rows carrying a Who with no people table beside them is a finding",
      run(repo({ [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
                 [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: rows("A web developer") }), ["parity", "check", "."]),
      has("name a person and there is no `01-purpose/03-who.md`"));

  one("the people table's own explanatory tables are not read as actors",
      run(repo({ ...tree("A web developer", ["A web developer"]),
                 [PEOPLE]: personas(["A web developer"]) +
                   "\n| Why | What |\n| --- | --- |\n| because | a reason |\n" }), ["parity", "check", "."]),
      lacks("personas"));

  // EVERY PARSER OVER A TABLE IS FENCE-AWARE. A personas page teaching the table shape SHOWS one, and
  // three tools in one sitting read a worked example as live content — one of them rewrote its hashes.
  one("a people table inside a fence is an example, not a declaration",
      run(repo({ ...tree("A web developer", ["A web developer"]),
                 [PEOPLE]: personas(["A web developer"]) +
                   "\n```markdown\n| Kind | Who | Group |\n| --- | --- | --- |\n" +
                   "| ROLE | **An example person** | Team |\n```\n" }), ["parity", "check", "."]),
      lacks("An example person"));

  one("and a Who inside a fence is an example too",
      run(repo({ ...tree("A web developer", ["A web developer"]),
                 [`docs/${SEAT.behaviors}/01-core/01-boot.md`]: rows("A web developer") +
                   "\n```markdown\n| Id | Who | Does | Sees | Type | Tier | Status | Updated at |\n" +
                   "| --- | --- | --- | --- | --- | --- | --- | --- |\n" +
                   "| CORE.X.01 | An invented person | x | y | POSITIVE | UNIT | PLANNED | — |\n```\n" }), ["parity", "check", "."]),
      lacks("An invented person"));

  const people = (body) => ({ ...tree("A web developer", []), [PEOPLE]: doc({ id: "p", variant: "behaviors", title: "People", lenses: ["QA"], status: "PLANNING" },
    "## Overview\n\nx\n\n" + body) });
  const T = "| Kind | Who | Group |\n| --- | --- | --- |\n";

  one("a Who that is a CUSTOMER row is reported",
      run(repo(people(T + "| CUSTOMER | A web developer | Engineering |\n")), ["parity", "check", "."]),
      has("`A web developer` is a `Who` and the people table lists it as a CUSTOMER"));

  one("a customer or builder no row names is not a finding, only a role is checked in reverse",
      run(repo(people(T + "| ROLE | A web developer | Engineering |\n| BUILDER | Engineering leader | Leadership |\n| PERSON | Visitor | Public |\n| SYSTEM | Deployment | Systems |\n")), ["parity", "check", "."]),
      lacks("Engineering leader") );

  one("a Who may name a PERSON or a SYSTEM row",
      run(repo(people(T + "| PERSON | A web developer | Public |\n")), ["parity", "check", "."]), lacks("personas"));

  one("the columns are found by header, in any order",
      run(repo(people("| Group | Who | Kind |\n| --- | --- | --- |\n| Engineering | A web developer | ROLE |\n")), ["parity", "check", "."]), lacks("personas"));

  one("a name in two rows is reported once",
      run(repo(people(T + "| ROLE | A web developer | Engineering |\n| PERSON | A web developer | Public |\n")), ["parity", "check", "."]),
      has("`A web developer` is named in 2 rows of the people table"));

  one("a row with no Kind from the five is reported",
      run(repo(people(T + "| ROLE | A web developer | Engineering |\n| ACTOR | Somebody | Team |\n")), ["parity", "check", "."]),
      has("`Somebody` has the Kind `ACTOR`, and a Kind is one of CUSTOMER, BUILDER, ROLE, PERSON, SYSTEM"));

  one("a row with no Group is reported",
      run(repo(people(T + "| ROLE | A web developer |  |\n")), ["parity", "check", "."]),
      has("`A web developer` has no Group"));

  one("a cited row counts as a local row and is not checked in reverse",
      run(repo(people(T + "| ROLE | A web developer | Engineering |\n| ROLE | [Chief executive](../../spn-foundation/docs/01-purpose/03-who.md#chief-executive) | Leadership |\n")), ["parity", "check", "."]),
      lacks("Chief executive"));

  one("a Who that is a cited row resolves",
      run(repo(people(T + "| ROLE | [A web developer](../../spn-foundation/docs/01-purpose/03-who.md) | Engineering |\n")), ["parity", "check", "."]), lacks("personas"));

  one("a personas.md left in the behaviours seat says where it moved",
      run(repo({ ...tree("A web developer", ["A web developer"]), [`docs/${SEAT.behaviors}/personas.md`]: "# old\n" }), ["parity", "check", "."]),
      has("personas.md moved to docs/01-purpose/03-who.md"));

  // EVERY NEW CHECK SHIPS SOFT. An agent once read a rule off a buggy check and renamed a page.
  one("every set-check finding is SOFT while the corpus crosses",
      run(repo(tree("A quality engineer", ["A web developer"])), ["parity", "check", "."]),
      (g) => !/^. RULE /m.test(g) && /0 RULE/.test(g));
}

// ---------------------------------------------------------------- the grammar: an action, and paths inside a repository

/** What one run printed and its exit code, typed after the group, from the folder given. */
const typed = (cwd, args) => {
  try { return { code: 0, out: execFileSync(process.execPath, [TOOL, "docs", ...args], { encoding: "utf8", cwd, stdio: "pipe", env: { ...process.env, SPN_WORKSPACE: cwd } }) }; }
  catch (error) { return { code: error.status, out: String(error.stdout ?? "") + String(error.stderr ?? "") }; }
};
const USAGE = "usage: spn-devex docs parity check [<path>…]\n";

console.log("\n=== `docs parity` needs its action as a word, and a narrow path reports what sits under it");
{
  // Two faults in two seats: a construct with no behaviours file, and a behaviours file with no construct.
  const root = repo({
    [`docs/${SEAT.constructs}/01-core/01-boot.md`]: seat("boot"),
    [`docs/${SEAT.behaviors}/01-core/02-other.md`]: register("o", []),
  });
  const OTHER = `${SEAT.behaviors}/01-core/02-other.md`;
  // Each finding is known by its message, which names the file its own file has no pair in.
  const NO_ROWS = `no \`${SEAT.behaviors}/01-core/01-boot.md\``, NO_CONSTRUCT = `no \`${SEAT.constructs}/01-core/02-other.md\``;

  const bare = typed(root, ["parity"]);
  one("[MKT.SCRIPTS.111] with no action the entry prints the usage line, says an action is owed and exits 2",
    [bare.code, bare.out].join(), `2,${USAGE}\`docs parity\` needs an action.\n`);
  one("[MKT.SCRIPTS.111] a path where the action belongs is refused with exit 2", typed(root, ["parity", "."]).code, 2);
  const option = typed(root, ["parity", "check", ".", "--json"]);
  one("an option the command does not take is refused by its name, with exit 2",
    [option.code, option.out].join(), `2,${USAGE}\`docs parity check\` does not take \`--json\`.\n`);

  const whole = typed(root, ["parity", "check", "."]);
  one("known-bad: the repository, checked, reports both files that have no pair",
    whole, (got) => got.code === 0 && got.out.includes(NO_ROWS) && got.out.includes(NO_CONSTRUCT));
  const constructs = typed(root, ["parity", "check", `docs/${SEAT.constructs}`]);
  one("[MKT.SCRIPTS.137] a run narrowed to one seat reports the file under it, and not the file in the seat beside it",
    constructs, (got) => got.out.includes(NO_ROWS) && !got.out.includes(NO_CONSTRUCT) && got.out.includes("1 finding(s)"));
  // THE CONSTRUCTS SEAT SITS OUTSIDE THE PATH. A run that read only the one file would have no seat
  // to pair it with, and would report nothing.
  const oneFile = typed(root, ["parity", "check", `docs/${OTHER}`]);
  one("[MKT.SCRIPTS.137] a run narrowed to one file still pairs it with the constructs seat outside its path",
    oneFile, (got) => got.out.includes(NO_CONSTRUCT) && !got.out.includes(NO_ROWS) && got.out.includes("1 finding(s)"));
  mkdirSync(join(root, "docs", "scratch"));
  const clean = typed(root, ["parity", "check", `docs/scratch`]);
  one("[MKT.SCRIPTS.137] a run narrowed to a folder with no finding is clean and exits 0", clean, (got) => got.code === 0 && got.out.includes("clean — 1 repository"));

  const inside = typed(join(root, "docs", SEAT.constructs), ["parity", "check"]);
  one("[MKT.SCRIPTS.113] with no path the run takes the repository the caller is in, from a folder inside it too",
    [typed(root, ["parity", "check"]).out === whole.out, inside.out.includes(NO_ROWS) && inside.out.includes(NO_CONSTRUCT)].join(), "true,true");
  const outside = typed(BASE, ["parity", "check"]);
  one("[MKT.SCRIPTS.113] where the caller is in no repository, `check` with no path says to name one, and exits 2",
    [outside.code, outside.out].join(), `2,${USAGE}\`docs parity check\` needs a path here, because the folder it is run from is in no repository. Name a repository.\n`);
}

console.log(failed ? `\n  ${failed} of ${n} FAILED — docs parity` : `\n  all ${n} passed — docs parity`);
process.exit(failed ? 1 : 0);
