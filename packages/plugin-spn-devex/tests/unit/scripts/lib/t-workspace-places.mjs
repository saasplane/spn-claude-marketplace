// `lib/workspace-places.ts` and the place parts of `lib/file-kinds.ts` — a kind's place as a real path in a workspace, derived from its
// members' `spn.devex.repo.json` worlds and its nodes' `spn.apps.kind.json` kinds; and the name claim that tells a new file in the wrong place.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { placesOf, parsePlaceholders, nameClaim, misplacedKinds, subjectOf, parseKinds, placeOf } = await import(join(LIB, "file-kinds.ts"));
const { resolvePlace, folderExists } = await import(join(LIB, "workspace-places.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

console.log("=== the place parts of the book's tables");
const cell = "`<a>/orders/<row>.md` · report: `<a>/orders/<row>.report.md` · sample: `<a>/samples/<name>`";
ok("a Place cell states a default place and named places", placesOf(cell).length === 3 && placesOf(cell)[0].name === "" && placesOf(cell)[1].name === "report" && placesOf(cell)[2].path === "<a>/samples/<name>");
ok("a Place cell with one span is one default place", placesOf("`<x>/y.ts`").length === 1 && placesOf("—").length === 0);
const TABLE = `| Placeholder | World | Node kind | Folder starts with | Stands for |
| --- | --- | --- | --- | --- |
| \`<server module>\` | APPS | MODULE_SERVER | \`module-server-\` | the server package |
| \`<repository>\` | — | — | — | the repository the work is in |
`;
ok("a placeholder row with a world and a node kind is derived, one without is told in words", parsePlaceholders(TABLE).length === 1 && parsePlaceholders(TABLE)[0].nodeKind === "MODULE_SERVER" && parsePlaceholders(TABLE)[0].prefix === "module-server-");
const KIND = (id, pattern, place) => ({ id, title: id, work: "", paths: [`**/${id}/*.ts`], lives: "", name: { pattern, text: "" }, header: "", template: "", rules: [], checks: "", family: "hand-written", command: "", card: "full", place, places: place ? [{ name: "", path: place }] : [] });
const service = KIND("server-service", "^[A-Z]{2,5}[A-Za-z0-9]+Service\\.ts$", "<server module>/src/app/services/<Name>Service.ts");
const entry = KIND("server-entry", "^[A-Z]{2,5}[A-Za-z0-9]+(Controller|Listener)\\.ts$", "<server module>/src/entry/api/controllers/<Name>Controller.ts");
const spec = KIND("test-spec", "\\.spec\\.tsx?$", "<server module>/tests/unit/<path>.spec.ts");
const migration = KIND("migration", "^\\d{13}-[a-z0-9]+(-[a-z0-9]+)*\\.ts$", "<server module>/src/migrations/<name>.ts");
const page = KIND("web-module-page", "^[A-Z][A-Za-z0-9]*(Page|Container|Widget)?\\.tsx$", "<web module>/src/entry/ui/pages/<Name>Page.tsx");
const readme = KIND("domain-readme", "^README\\.md$", "<repository>/docs/x/README.md");
ok("a mandatory word before the extension is a name claim", nameClaim(service)?.test("JOBFooService.ts") && nameClaim(entry)?.test("JOBFooListener.ts") && !nameClaim(service)?.test("JOBFoo.ts"));
ok("a test suffix and an epoch prefix are name claims", nameClaim(spec)?.test("a.spec.ts") && nameClaim(migration)?.test("1700000000000-add-x.ts"));
ok("an optional word and a document name claim nothing", nameClaim(page) === null && nameClaim(readme) === null);
ok("a kind with no stated place claims nothing, so it cannot be named a place", nameClaim({ ...service, place: "" }) === null);
const kinds = [service, entry, spec, migration, page];
ok("[RULE.DEVEX.AGENT.220] a service named outside any kind's path is a service in the wrong place", misplacedKinds("/w/r/src/foo/JOBFooService.ts", kinds).map((one) => one.id).join() === "server-service");
ok("a file a kind already names is not judged by this", misplacedKinds("/w/r/server-service/JOBFooService.ts", kinds).length === 0);
ok("an ordinary file claims no kind", misplacedKinds("/w/r/src/foo/util.ts", kinds).length === 0 && misplacedKinds("/w/r/src/foo/Foo.tsx", kinds).length === 0);
ok("the subject is the name without the part the kind adds", subjectOf(service, "/x/JOBFooService.ts") === "JOBFoo" && subjectOf(spec, "/x/a.spec.ts") === "a");

console.log("=== a real path, derived from a workspace");
const ROOT = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-places-")));
process.on("exit", () => rmSync(ROOT, { recursive: true, force: true }));
const write = (rel, text = "{}") => {
  mkdirSync(join(ROOT, rel, ".."), { recursive: true }); writeFileSync(join(ROOT, rel), text);
  // A node is a folder whose `spn.apps.kind.json` sits beside a `package.json`.
  if (rel.endsWith("/spn.apps.kind.json")) writeFileSync(join(ROOT, rel, "..", "package.json"), JSON.stringify({ name: rel.split("/")[2] }));
};
write("spn-apps-ts/spn.devex.repo.json", JSON.stringify({ type: "APPS", config: { stack: "TS" } }));
write("spn-apps-ts/package.json", JSON.stringify({ name: "apps" }));
write("spn-apps-ts/packages/module-server-bbb-ts/spn.apps.kind.json", JSON.stringify({ kind: "MODULE_SERVER" }));
write("spn-apps-ts/packages/module-server-aaa-ts/spn.apps.kind.json", JSON.stringify({ kind: "MODULE_SERVER" }));
write("spn-apps-ts/packages/module-contract-aaa-ts/spn.apps.kind.json", JSON.stringify({ kind: "CONTRACT" }));
write("spn-apps-ts/packages/support-contract-ts/spn.apps.kind.json", JSON.stringify({ kind: "CONTRACT" }));
mkdirSync(join(ROOT, "spn-apps-ts/packages/module-server-aaa-ts/src/app/services"), { recursive: true });
mkdirSync(join(ROOT, "spn-apps-ts/packages/module-contract-aaa-ts/src/contract/states"), { recursive: true });
write("spn-book/spn.devex.repo.json", JSON.stringify({ type: "FOUNDATION" }));
mkdirSync(join(ROOT, "spn-book/docs/02-constructs"), { recursive: true });
mkdirSync(join(ROOT, "spn-book/docs/04-capabilities"), { recursive: true });
mkdirSync(join(ROOT, "spn-book/data/datasets/guides/records/guide-task"), { recursive: true });
mkdirSync(join(ROOT, ".spndevex/workstreams/open/001-old/notes/N001/orders"), { recursive: true });
mkdirSync(join(ROOT, ".spndevex/workstreams/open/002-new/notes/N002/orders"), { recursive: true });
mkdirSync(join(ROOT, ".spndevex/workstreams/open/002-new/notes/N003/orders"), { recursive: true });
const PH = [
  { name: "<server module>", world: "APPS", nodeKind: "MODULE_SERVER", prefix: "module-server-" },
  { name: "<contract package>", world: "APPS", nodeKind: "CONTRACT", prefix: "module-contract-" },
];
const service2 = resolvePlace("<server module>/src/app/services/<Name>Service.ts", ROOT, PH, { subject: "AAAFoo" });
ok("[RULE.DEVEX.AGENT.219] a placeholder is a node of the world and kind the book's table names, the first by folder name", service2?.path === join(ROOT, "spn-apps-ts/packages/module-server-aaa-ts/src/app/services/AAAFooService.ts"), service2?.path);
ok("the answer says it chose among two server modules, and the folder is real", service2?.chose.some((line) => line.includes("one of 2")) && folderExists(service2));
ok("a prefix keeps a support package out of a module placeholder", resolvePlace("<contract package>/src/contract/states/<entity>.ts", ROOT, PH, { subject: "order" })?.path.includes("module-contract-aaa-ts"));
ok("a folder with no children is dropped, and the answer says so", resolvePlace("<contract package>/src/contract/states/<folder>/<entity>.ts", ROOT, PH, { subject: "order" })?.notes[0]?.includes("<folder> dropped"));
ok("with no subject the last placeholder is left, since only the work can name it", resolvePlace("<server module>/src/app/services/<Name>Service.ts", ROOT, PH)?.path.endsWith("/<Name>Service.ts"));
ok("a node kind the workspace lacks has no real path", resolvePlace("<web module>/src/x.tsx", ROOT, [{ name: "<web module>", world: "APPS", nodeKind: "MODULE_WEB", prefix: "module-web-" }]) === null);
const doc = resolvePlace("<repository>/docs/<seat>/<domain>/<NN-name>.md", ROOT, PH, { subject: "07-x" });
ok("a repository placeholder is the member that holds the folder the place names next", doc?.path.startsWith(join(ROOT, "spn-book/docs/02-constructs")), doc?.path);
ok("a seat is the first folder of the docs, and the others are listed", doc?.chose[0]?.includes("<seat> = 02-constructs") && doc?.chose[0]?.includes("04-capabilities"));
const record = resolvePlace("<repository>/data/datasets/<code>/records/<record type>/<id>/body.md", ROOT, PH, { subject: "install" });
ok("a dataset record's folders are real and its id is the subject", record?.path === join(ROOT, "spn-book/data/datasets/guides/records/guide-task/install/body.md") && folderExists(record), record?.path);
// The older workstream has an earlier time; the newer one is the one the window is in.
utimesSync(join(ROOT, ".spndevex/workstreams/open/001-old"), new Date(2020, 1, 1), new Date(2020, 1, 1));
utimesSync(join(ROOT, ".spndevex/workstreams/open/002-new/notes/N002"), new Date(2021, 1, 1), new Date(2021, 1, 1));
const order = resolvePlace("<workstreams>/open/<NNN-subject>/notes/<arc>/orders/<row>.md", ROOT, PH, { subject: "fix-9" });
ok("a workstream and its arc are the newest, and the order is the subject", order?.path === join(ROOT, ".spndevex/workstreams/open/002-new/notes/N003/orders/fix-9.md"), order?.path);
const kindsFromBook = parseKinds("### X\n\n`kind: x`\n\n| Part | Standard |\n| --- | --- |\n| Paths | `**/x/*.md` |\n| Name | `a` — b |\n| Place | `<a>/<b>.md` · report: `<a>/<b>.report.md` |\n");
ok("a kind keeps every place it states, and `placeOf` answers a named one", kindsFromBook[0].places.length === 2 && placeOf(kindsFromBook[0], "z", "report") === "<a>/z.report.md" && placeOf(kindsFromBook[0], "z", "nope") === null);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
