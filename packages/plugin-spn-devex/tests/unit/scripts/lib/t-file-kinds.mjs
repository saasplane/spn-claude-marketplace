// `lib/file-kinds.ts` — the file-kind index: parsed from the book chapter's tables, matched by path, carded within its budget,
// and checked against the work map's rows. A path no kind names gets nothing.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { parseKinds, kindFaults, overlaps, kindOf, nameFollows, cardOf, loadKinds, refusalOf, placeOf, CARD_BYTES, CARD_RULES } = await import(join(LIB, "file-kinds.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const CHAPTER = `# File Kinds

### Contract state

\`kind: contract-state\`

| Part | Standard |
| --- | --- |
| Work | server-contract |
| Paths | \`**/contract/states/**/*.ts\` |
| Lives | A contract package's states folder. |
| Name | \`^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.ts$\` — one kebab-case file for each entity. |
| Header and comments | No header. Every published type owes a doc comment. |
| Template | none |
| Rules | \`RULE.A.B.001\` \`RULE.A.B.002\` \`RULE.A.B.003\` \`RULE.A.B.004\` \`RULE.A.B.005\` \`RULE.A.B.006\` \`RULE.A.B.007\` |
| Checks | name at write |

### Entry

\`kind: entry\`

| Part | Standard |
| --- | --- |
| Work | no-such-row |
| Paths | \`**/entry/api/**/*.ts\` |
| Lives | x |
| Name | \`(Controller\\|Listener)\\.ts$\` — a controller or a listener. |
| Header and comments | none |
| Template | none |
| Rules | — |
| Checks | — |
`;

console.log("=== parsing the book's tables");
const kinds = parseKinds(CHAPTER);
ok("two kinds are read, each by its `kind:` line", kinds.length === 2 && kinds[0].id === "contract-state");
ok("the paths, rules and name pattern are read from their spans", kinds[0].paths[0] === "**/contract/states/**/*.ts" && kinds[0].rules.length === 7 && kinds[0].name.pattern.endsWith("\\.ts$"));
ok("an escaped pipe in a pattern reads as a pipe", kinds[1].name.pattern === "(Controller|Listener)\\.ts$");
ok("a dash or `none` reads as empty", kinds[0].template === "" && kinds[1].rules.length === 0);

console.log("=== the work map and the index agree");
ok("a kind naming a work row the map does not hold is a fault", kindFaults(kinds, ["server-contract"]).some((one) => one.includes("no-such-row")));
ok("kinds that name real rows are clean", kindFaults([kinds[0]], ["server-contract"]).length === 0);
ok("a kind with no paths is a fault", kindFaults([{ ...kinds[0], paths: [] }], ["server-contract"]).some((one) => one.includes("no paths")));

console.log("=== matching a path");
ok("a nested contract state matches its kind", kindOf("/r/pkg/src/contract/states/core/order.ts", kinds)?.id === "contract-state");
ok("a near miss matches no kind", kindOf("/r/pkg/src/contract/services/order.ts", kinds) === null);
ok("a path no kind names gets null, never a guess", kindOf("/r/anything/else.md", kinds) === null);
ok("the plugin's own index prefilters and still finds a nested state", kindOf("/r/pkg/src/contract/states/core/order.ts")?.id === "contract-state");
ok("a name that follows the pattern is accepted", nameFollows(kinds[0], "/r/states/order-status.ts"));
ok("a name that departs from it is not", !nameFollows(kinds[0], "/r/states/OrderStatus.ts"));

console.log("=== the card");
const long = { ...kinds[0], header: "x".repeat(2000) };
ok("a card stays within its byte budget", Buffer.byteLength(cardOf(long)) <= CARD_BYTES + 3, String(Buffer.byteLength(cardOf(long))));
ok("the card names the kind and the lookup command", cardOf(kinds[0]).includes("contract-state") && cardOf(kinds[0]).includes("rules show"));
ok(`the card names at most ${CARD_RULES} rules and points at the rest`, cardOf(kinds[0]).includes("RULE.A.B.005") && !cardOf(kinds[0]).includes("RULE.A.B.006") && cardOf(kinds[0]).includes("…"));

console.log("=== the committed index");
const shipped = loadKinds();
ok("the plugin carries kinds, and each names a path", shipped.length >= 10 && shipped.every((one) => one.paths.length > 0));
ok("the index weighs under 100 KB", Buffer.byteLength(JSON.stringify(shipped)) < 100 * 1024);
ok("a missing index reads as no kinds, quietly", loadKinds("/no/such/file.json").length === 0);

console.log("=== the four families, the places and the overlap rule");
const shippedKinds = loadKinds();
const by = (id) => shippedKinds.find((one) => one.id === id);
ok("every kind is in one of the four families", shippedKinds.every((one) => ["hand-written", "command-written", "built", "never"].includes(one.family)));
ok("the families are all present", ["hand-written", "command-written", "built", "never"].every((f) => shippedKinds.some((one) => one.family === f)));
ok("a command-written kind names its command", shippedKinds.filter((one) => one.family === "command-written").every((one) => one.command.length > 0));
ok("a hand edit of a command-written file is refused, naming the command", refusalOf(by("generated-validators"), "/r/p/src/contract/validators/a.ts")?.includes("spnutils apps gen validators"));
ok("a built file is refused, naming its source, and a file the agent never touches, naming the developer", /Rebuild it from its source/.test(refusalOf(by("built-dist"), "/r/p/dist/a.mjs") ?? "") && /ask the developer/.test(refusalOf(by("personal-settings"), "/r/.claude/settings.local.json") ?? ""));
ok("a hand-written kind is not refused", refusalOf(by("contract-state"), "/r/p/src/contract/states/a.ts") === null);
ok("a path of each family resolves to its kind", kindOf("/r/p/dist/x.mjs")?.id === "built-dist" && kindOf("/r/w/.spndevex/workstreams/open/042-x/arcs/N031/state.json")?.id === "workstream-state" && kindOf("/r/p/src/contract/validators/x/y.ts")?.id === "generated-validators");
const owed = { ...by("server-repository"), card: "needs a card" };
ok("a kind whose card is owed says so and is still found", cardOf(owed).includes("card is still owed") && by("server-repository").card === "full");
ok("every kind the index holds has a full card", loadKinds().every((one) => one.card === "full"));
ok("the place of an order names its record, and its brief the record's folder", placeOf(by("workstream-order"), "158").endsWith("/workstreams-order/158.json") && placeOf(by("workstream-order"), "158", "brief").endsWith("/workstreams-order/158/brief.md"));
ok("the place of a contract state names the entity", placeOf(by("contract-state"), "order-status").endsWith("/order-status.ts"));
ok("a kind that states no place gives none", placeOf(by("concept")) === null);
ok("the shipped index has no two kinds that claim one path", overlaps(shippedKinds).length === 0, overlaps(shippedKinds).join("; "));
ok("two kinds that claim one path are found", overlaps([{ ...shippedKinds[0], id: "a", paths: ["**/x/*.ts"] }, { ...shippedKinds[0], id: "b", paths: ["**/x/**/*.ts"] }]).length > 0);

console.log("=== a real file and a look-alike for each row");
// Each line: the row, a path its row holds, and a path that looks like it and is another row's, or no row's.
const ROWS = `
surface-tree            r/data/sites/x-docs/assets/trees/language/a.tree.json           r/data/sites/x-docs/assets/a.json
workstream-leftover     w/.spndevex/workstreams/open/1-x/notes/N001/calls/a.json           w/notes/N001/calls/a.json
docs-seat-page          r/docs/01-purpose/01-why.md                                   r/notes/01-why.md
workstream-order        r/data/datasets/spn-workstreams/records/workstreams-order/1-O1/brief.md   r/orders/1-O1/brief.md
site-page               r/data/sites/x-docs/records/site-page/home/body.md            r/data/sites/x-docs/records/site-menu.json
domain-readme           r/docs/03-behaviors/02-wsp/README.md                          r/src/wsp/README.md
approach-page           w/.spndevex/workstreams/open/1-x/approach.html                w/site/approach.html
arc-preview             w/.spndevex/workstreams/open/1-x/notes/N001/arc.html          w/site/arc.html
arc-plan                w/.spndevex/workstreams/open/1-x/notes/N001/plan.md           w/site/plan.md
runbook                 r/src/refs/runbooks/door.md                                   r/src/refs/door.md
script                  r/scripts/counts.mjs                                          r/src/counts.mjs
repo-manifest           r/spn.devex.repo.json                                         r/spn.json
concept                 r/CONCEPT.md                                                  r/concepts.md
workstream-state        w/.spndevex/workstreams/open/1-x/arcs/N001/log.jsonl          r/logs/N001/log.jsonl
workstream-records      w/.spndevex/workstreams/open/1-x/questions.jsonl              r/src/questions.jsonl
generated-rules         r/rules.md                                                    r/rules-notes.md
built-dist              r/dist/cli.mjs                                                r/distance/cli.mjs
secrets                 r/allowed-signers                                             r/signers.md
personal-settings       w/.claude/settings.local.json                                 w/.claude/settings.json
pipeline                r/.github/workflows/plan.yml                                  r/workflows/plan.yml
drawn-figure            r/docs/assets/figures/027918566c93a1a0.svg                    r/docs/assets/images/units.svg
agent-settings          r/.claude/settings.json                                       r/config/settings.json
contract-state          r/packages/module-contract-hir-ts/src/contract/states/fee.ts  r/packages/module-contract-hir-ts/src/contract/constants.ts
contract-service        r/src/contract/services/IUserService.ts                       r/src/app/services/UserService.ts
contract-constants      r/src/contract/constants.ts                                   r/src/constants.ts
server-service          r/src/app/services/HIRJobService.ts                           r/src/app/repositories/HIRJobRepository.ts
server-repository       r/src/app/repositories/HIRJobRepository.ts                    r/src/app/entities/HIRJobEntity.ts
server-entity           r/src/app/entities/HIRJobEntity.ts                            r/src/entities/HIRJobEntity.ts
server-entry            r/src/entry/api/controllers/HIRJobController.ts               r/src/entry/cli/jobs.ts
server-command-entry    r/src/entry/cli/apps.ts                                       r/src/cli/apps.ts
migration               r/src/migrations/1780000002000-iam-org.ts                     r/src/migrations/support/hooks.ts
migration-contribution  r/src/migrations/support/hooks.ts                             r/src/migrations/1780000002000-iam-org.ts
web-module-page         r/packages/module-web-hir-ts/src/entry/ui/pages/JobListPage.tsx   r/packages/support-web-ds-ts/src/ui/app/DSApp.tsx
web-hook                r/packages/module-web-crs-ts/src/entry/ui/hooks/useCourse.ts  r/packages/module-web-crs-ts/src/entry/ui/utils/course.ts
web-menu                r/apps/web-www-ts/src/modules/boot/entry/ui/utils/nav.ts      r/packages/support-ts/src/site/nav.ts
test-spec               r/tests/unit/coverage.spec.ts                                 r/tests/helpers/db.ts
test-support            r/tests/helpers/db.ts                                         r/src/helpers/db.ts
package-manifest        r/package.json                                                r/data/package.jsonc
env-file                r/apps/web-www-ts/envs/cloud.env                              r/apps/web-www-ts/envs.md
dataset-files           r/data/datasets/spn-org/assets.json                           r/data/assets.json
generated-validators    r/src/contract/validators/fee.ts                              r/src/validators/fee.ts
generated-openapi       r/packages/client-hiring-api-ts/openapi.json                  r/site/openapi.md
app-boot                r/apps/utility-ts/src/index.ts                                r/packages/support-ts/src/index.ts
generated-barrel        r/packages/support-ts/src/index.ts                            r/apps/utility-ts/src/index.ts
record-unit             r/src/modules/showcase/entry/ui/pages/data/Overview.stories.tsx   r/src/modules/showcase/entry/ui/pages/data/Overview.tsx
design-language         r/docs/specs/surface/languages/base/spdl.json                 r/docs/specs/surface/spdl.md
web-style               r/apps/web-www-ts/src/index.css                               r/apps/web-www-ts/src/index.scss.md
drawing                 r/docs/assets/images/docs-look-units.svg                      r/docs/assets/figures/027918566c93a1a0.svg
estate-manifest         r/packages/infra-module-idp/spn.infra.package.json            r/packages/infra-module-idp/package.json
estate-terraform        r/packages/infra-blueprints/src/common/tags/main.tf           r/packages/infra-blueprints/src/common/tags/main.md
estate-test             r/packages/infra-module-idp/tests/run.sh                      r/tests/run.sh
product-page            w/spn-workspace/docs/02-constructs/01-products/02-support.md  w/spn-workspace/docs/02-constructs/02-teams/02-support.md
plugin-agent            r/packages/plugin-spn-devex/src/agents/spn-panel.md           r/site/agents/spn-panel.md
plugin-skill            r/packages/plugin-spn-apps/src/skills/new/SKILL.md            r/site/skills/SKILL.md
plugin-ref              r/packages/plugin-spn-apps/src/refs/README.md                 r/refs/README.md
plugin-manifest         r/.claude-plugin/marketplace.json                             r/marketplace.yaml
plugin-command          r/packages/plugin-spn-devex/src/scripts/commands/check.ts     r/src/commands/check.ts
plugin-library          r/packages/plugin-support-lib/src/lib/runs.ts                 r/packages/support-ts/src/lib/runs.ts
plugin-hook-wiring      r/packages/plugin-spn-apps/src/hooks/hooks.json               r/src/hooks/hooks.json
guide-page              r/docs/05-guides/test-and-verify.md  r/docs/05-notes/test-and-verify.md
site-files              r/data/sites/x-docs/records/site-menu.json  r/data/sites/x-docs/menu.json
workstream-sample       w/notes/N001/samples/a.ts  w/notes/samples/a.ts
telemetry               w/.debug/telemetry/loop.jsonl  w/telemetry/loop.jsonl
built-artifacts         r/artifacts/generated/a.json  r/artifacts/a.json
window-sessions         w/.debug/sessions/s1/window.json  w/sessions/s1/window.json
machine-cache           w/.saasplane/state/a.json  w/saasplane/state/a.json
workstream-record       r/data/datasets/spn-workstreams/records/workstreams-page/1.json  r/data/datasets/spn-org/records/workstreams-page/1.json
test-fixture            r/tests/fixtures/a.json  r/fixtures/a.json
workspace-state         w/.spndevex/state.json  w/state.json
figure-spec             r/refs/app-home.dg.json  r/refs/app-home.json
readme                  r/CHANGELOG.md  r/changes.md
dataset-record          r/data/datasets/spn-x/records/page/1/body.md  r/data/spn-x/records/page/1/body.md
asset                   r/data/datasets/spn-x/assets/a.csv  r/assets/a.csv
dataset-listing         r/data/datasets/spn-x/records/hold/files.jsonl  r/records/hold/files.jsonl
server-support          r/src/app/providers/thing.ts  r/src/providers/thing.ts
module-wiring           r/src/ORDModule.ts  r/src/ORDThing.ts
web-page-declaration    r/src/entry/ui/surface/pages.ts  r/src/entry/surface/pages.ts
web-module-helper       r/src/entry/ui/utils/job.ts  r/src/entry/utils/job.ts
web-library-helper      r/src/ui/format.ts  r/src/format.ts
web-app-entry           r/apps/web-www-ts/index.html  r/apps/api-www-ts/index.html
vendored                r/src/_shadcn/lib/utils.ts  r/src/shadcn/lib/utils.ts
dataset-record-json     r/data/datasets/spn-x/records/doc.json  r/data/records/doc.json
package-config          r/tsconfig.json  r/config.json
package-source          r/packages/support-ts/src/site/a.ts  r/packages/other-ts/src/site/a.ts
page-words              r/src/entry/ui/shell/rail.data.ts  r/src/shell/rail.data.ts
showcase-unit           r/src/entry/ui/pages/a/A.samples.ts  r/src/entry/samples/A.samples.ts
unit-example            r/src/ui/_examples/DSA.example.tsx  r/src/ui/_examples/DSA.tsx
web-library-unit        r/src/ui/app/DSApp.tsx  r/src/app/DSApp.tsx
surface-language-files  r/docs/specs/surface/languages/base/types.json  r/docs/specs/surface/types.json
estate-module           r/packages/infra-module-idp/src/stack.ts  r/packages/module-idp/src/stack.ts
estate-blueprint-asset  r/packages/infra-blueprints/src/aws/policy.json  r/packages/blueprints/src/aws/policy.json
plugin-hook             r/packages/plugin-spn-apps/src/tiers.json  r/src/tiers.json
plugin-test             r/packages/plugin-spn-apps/tests/run.mjs  r/packages/apps/tests/run.mjs
plugin-provider         r/packages/plugin-spn-apps/src/providers/ts/scripts/lib/cases.ts  r/src/providers/ts/scripts/lib/cases.ts
`.trim().split("\n").map((line) => line.trim().split(/\s+/));
const unsampled = loadKinds().filter((one) => !ROWS.some(([id]) => id === one.id)).map((one) => one.id);
ok("every row of the index has a sample", unsampled.length === 0, unsampled.join(" "));
for (const [id, real, alike] of ROWS) {
  const got = kindOf(`/${real}`)?.id, other = kindOf(`/${alike}`)?.id;
  ok(`${id}: holds ${real.split("/").pop()} and not its look-alike`, got === id && other !== id, `real -> ${got}, look-alike -> ${other}`);
}

const { partnerRows, nameFault, layoutTree, PARTNER_FILE } = await import(join(LIB, "file-kinds.ts"));
console.log("=== which row wins, a deeper folder, a folder no row names, a partner's row");
const idOf = (path, kinds) => kindOf(path, kinds)?.id ?? null;
ok("[RULE.DEVEX.AGENT.250] a folder no hand writes beats a deeper row", idOf("/r/src/contract/validators/states/a.ts") === "generated-validators" && idOf("/r/dist/src/app/services/XYService.js") === "built-dist");
ok("[RULE.DEVEX.AGENT.250] a copied folder beats the row it was copied from", idOf("/r/src/_shadcn/lib/utils.ts") === "vendored");
ok("[RULE.DEVEX.AGENT.250] a named file beats a folder", idOf("/r/src/modules/x/entry/ui/pages/A.stories.tsx") === "record-unit" && idOf("/r/tests/unit/app/services/XY.spec.ts") === "test-spec", `${idOf("/r/src/modules/x/entry/ui/pages/A.stories.tsx")} ${idOf("/r/tests/unit/app/services/XY.spec.ts")}`);
ok("[RULE.DEVEX.AGENT.250] the nearest folder a row names wins", idOf("/r/apps/utility-ts/src/app/services/a.ts") === "server-service" && idOf("/r/apps/utility-ts/src/helpers/a.ts") === "package-source");
ok("a file with a hand region is not command-written", idOf("/r/CLAUDE.md") === "readme" && refusalOf(kindOf("/r/CLAUDE.md"), "/r/CLAUDE.md") === null);
ok("a folder deeper than a row names has that row", idOf("/r/src/contract/states/core/deep/er/order.ts") === "contract-state");
const WS = "/w/.spndevex/workstreams/open/054-x", DS = "/r/data/datasets/spn-workstreams/records";
const MOVED = [`${WS}/approach.html`, `${WS}/suggestions.jsonl`, `${WS}/arcs/N001/sheet.json`, `${WS}/arcs/N001/go.json`, `${WS}/arcs/N001/patches/E1.diff`,
  `${WS}/notes/N001/orders/O1.md`, `${WS}/notes/follow-ups/orders/O1.md`, `${WS}/notes/ideate/work/a.txt`, `${WS}/notes/N001/plan.md`, `${DS}/workstreams-order/54-x-O1.json`,
  `${DS}/workstreams-order/54-x-O1/brief.md`, `${DS}/workstreams-order/54-x-O1/report.md`, `${DS}/workstreams-order/54-x-O1/events.jsonl`, `${DS}/workstreams-order/54-x-O1/patch/a.mjs`,
  `${DS}/workstreams-change/54-x-C1.json`];
ok("every record and order file of a new workstream has a row", MOVED.every((path) => idOf(path) !== null), MOVED.filter((path) => idOf(path) === null).join(" "));
ok("an order's brief in a workstream's notes is an order, and takes any name", idOf(`${WS}/notes/N001/orders/B2d-brief.md`) === "workstream-order" && nameFault(kindOf(`${WS}/notes/N001/orders/B2d-brief.md`), `${WS}/notes/N001/orders/B2d-brief.md`) === null);
ok("a tree is written by hand or by a build, and is never refused", refusalOf(kindOf("/r/data/sites/x/assets/trees/a.tree.json"), "/r/data/sites/x/assets/trees/a.tree.json") === null);
ok("code under a module's entry that is no controller or listener is not held to their names", idOf("/r/packages/support-server-service-ts/src/entry/api/SPAPIManager.ts") === "package-source");
ok("a folder no row names has none", idOf("/r/odd/place/thing.xyz") === null);
const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const PARTNER = mkdtempSync(join(tmpdir(), "spn-partner-"));
writeFileSync(join(PARTNER, PARTNER_FILE), JSON.stringify({ mtype: "WORKSPACE", kinds: [{ paths: ["**/odd/**"], like: "package-source" }, { paths: ["**/x/**"], like: "no-such-kind" }, { like: "package-source" }] }));
const theirs = partnerRows(PARTNER, loadKinds());
ok("[RULE.DEVEX.AGENT.253] a partner's row borrows one of ours and holds their folder", idOf("/r/odd/place/thing.xyz", [...loadKinds(), ...theirs.rows]) === "package-source" && theirs.rows.length === 1, JSON.stringify(theirs.faults));
ok("[RULE.DEVEX.AGENT.253] a row like no kind, and a row with no paths, are said", theirs.faults.length === 2, theirs.faults.join("; "));
rmSync(PARTNER, { recursive: true, force: true });

console.log("=== the name a row's pattern and export give");
const fault = (path, text) => nameFault(kindOf(path), path, text);
ok("[RULE.SUPPORT.APPS.237] a class file is named for its class", fault("/r/src/app/services/HIRJobService.ts", "export class HIRJobService {}\n") === null && /exports no/.test(fault("/r/src/app/services/HIRJobService.ts", "export class HIRBarService {}\n") ?? ""));
ok("[RULE.SUPPORT.APPS.237] a helper with one class takes its name, and the well-known names stand", /HIRThing\.ts/.test(fault("/r/apps/utility-ts/src/helpers/thing.ts", "export class HIRThing {}\n") ?? "") && fault("/r/apps/utility-ts/src/helpers/utils.ts", "export const a = 1;\nexport const b = 2;\n") === null);
ok("a pattern fault names the kind and no link", /server-service kind/.test(fault("/r/src/app/services/helper.ts") ?? "") && !/\]\(/.test(fault("/r/src/app/services/helper.ts") ?? ""));
ok("a row that states no name claims none", fault("/r/docs/assets/images/Any Name.svg") === null);
ok("the layout tree is drawn from the rows", layoutTree(loadKinds()).includes("server-service"));

console.log("=== three past misses: the card a reviewer reads names what was missed");
const card = (path) => cardOf(kindOf(path));
const PAGES = "/r/apps/web-www-ts/src/modules/website/entry/ui";
ok("[RULE.DEVEX.AGENT.255] the home page's card names the design language its order rests on", /look: the design language/.test(card(`${PAGES}/pages/home/HomePage.tsx`)));
ok("[RULE.DEVEX.AGENT.255] a drawing's card names the page it illustrates and who sees it", /Reader: the person who sees the page/.test(card("/r/docs/assets/images/team.svg")) && /Facts: the page it illustrates/.test(card("/r/docs/assets/images/team.svg")));
ok("[RULE.DEVEX.AGENT.255] a page title's card names its reader", /Reader: the person the app names/.test(card(`${PAGES}/pages/devex/DevexPage.tsx`)));

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
