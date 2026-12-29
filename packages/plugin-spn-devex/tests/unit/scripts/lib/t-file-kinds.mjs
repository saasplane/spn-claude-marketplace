// `lib/file-kinds.ts` — the file-kind index: parsed from the book chapter's tables, matched by path, carded within its budget,
// and checked against the work map's rows. A path no kind names gets nothing.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { parseKinds, kindFaults, overlaps, kindOf, nameFollows, cardOf, loadKinds, refusalOf, noteOf, placeOf, CARD_BYTES, CARD_RULES } = await import(join(LIB, "file-kinds.ts"));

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
ok("a hand edit of a command-written file is refused, naming the command", refusalOf(by("generated-validators"), "/r/p/src/contract/validators/a.ts")?.includes("spnutils apps gen-validators"));
ok("a built file is told as never edited or committed, and is not refused", noteOf(by("built-dist"), "/r/p/dist/a.mjs")?.includes("never edited or committed") && refusalOf(by("built-dist"), "/r/p/dist/a.mjs") === null);
ok("a signing file is told the agent never touches it, and is not refused", noteOf(by("secrets"), "/r/allowed-signers")?.includes("never touches") && refusalOf(by("secrets"), "/r/allowed-signers") === null);
ok("a hand-written kind is neither refused nor noted", refusalOf(by("contract-state"), "/r/p/src/contract/states/a.ts") === null && noteOf(by("contract-state"), "/r/p/src/contract/states/a.ts") === null);
ok("a path of each family resolves to its kind", kindOf("/r/p/dist/x.mjs")?.id === "built-dist" && kindOf("/r/w/.spndevex/workstreams/open/042-x/arcs/N031/state.json")?.id === "workstream-state" && kindOf("/r/p/src/contract/validators/x/y.ts")?.id === "generated-validators");
const owed = { ...by("server-repository"), card: "needs a card" };
ok("a kind whose card is owed says so and is still found", cardOf(owed).includes("card is still owed") && by("server-repository").card === "full");
ok("every kind the index holds has a full card", loadKinds().every((one) => one.card === "full"));
ok("the place of an order names its record, and its brief the record's folder", placeOf(by("workstream-order"), "158").endsWith("/workstreams-order/158.json") && placeOf(by("workstream-order"), "158", "brief").endsWith("/workstreams-order/158/brief.md"));
ok("the place of a contract state names the entity", placeOf(by("contract-state"), "order-status").endsWith("/order-status.ts"));
ok("a kind that states no place gives none", placeOf(by("concept")) === null);
ok("the shipped index has no two kinds that claim one path", overlaps(shippedKinds).length === 0, overlaps(shippedKinds).join("; "));
ok("two kinds that claim one path are found", overlaps([{ ...shippedKinds[0], id: "a", paths: ["**/x/*.ts"] }, { ...shippedKinds[0], id: "b", paths: ["**/x/**/*.ts"] }]).length > 0);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
