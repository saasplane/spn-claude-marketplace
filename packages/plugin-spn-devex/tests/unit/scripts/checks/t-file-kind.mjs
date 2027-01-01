// `checks/file-kind.ts` — the standard of a kind of file told as it is written: the card once for a window, and the three findings a
// machine can answer. A note, never a refusal; a path no kind names says nothing; a later write of a kind says nothing unless it found something.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS, LIB } from "../../../helpers/harness.mjs";

const { applies, checkFileKind, undocumented, commentsNaming, findings } = await import(join(CHECKS, "file-kind.ts"));
const { kindOf } = await import(join(LIB, "file-kinds.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const BASE = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-file-kind-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
const root = join(BASE, "ws");
mkdirSync(join(root, ".spndevex", ".debug", "sessions", "s1"), { recursive: true });
mkdirSync(join(root, ".spndevex", "workstreams"), { recursive: true });
writeFileSync(join(root, ".spndevex", ".debug", "sessions", "s1", "window.json"), JSON.stringify({ workstreams: {}, wrote: {}, told: {}, repos: {}, goes: {} }));
mkdirSync(join(root, "pkg", "src", "helpers"), { recursive: true });
const STATE = join(root, "pkg", "src", "contract", "states", "core", "order-status.ts");
const write = (file_path, content) => ({ tool_name: "Write", cwd: root, session_id: "s1", tool_input: { file_path, content } });

console.log("=== which paths it reads");
ok("a contract state is read", applies(STATE));
ok("a path no kind names is read for its folder", applies(join(root, "pkg", "notes.txt")));
ok("a path that is never reported is not", !applies(join(root, "node_modules", "x", "notes.txt")));

console.log("=== told once for a window");
const first = checkFileKind(write(STATE, "/** A status. */\nexport enum SPOrderStatusType {}\n"));
ok("the first write of the kind gets its card", first?.note?.includes("File kind: contract-state") && first.note.split("\n").length > 2);
const second = checkFileKind(write(STATE, "/** A status. */\nexport enum SPOrderStatusType {}\n"));
ok("a later write of the kind says nothing when no check found anything", second === null);
const third = checkFileKind(write(STATE, "export const SPBare = 1;\n"));
ok("a later write that a check found something in says so, and does not repeat the card", third?.note?.includes("SPBare") && !third.note.includes("File kind: contract-state"));
ok("it never refuses", !first?.deny && !third?.deny);
ok("a path no kind names says nothing", checkFileKind(write(join(root, "pkg", "notes.txt"), "x")) === null);

console.log("=== the three findings");
const kind = kindOf(STATE);
const none = (added) => ({ added, before: "", after: added });
ok("a file whose name departs from its kind is told to rename", findings(kind, join(root, "pkg", "src", "contract", "states", "OrderStatus.ts"), none("/** a */\nexport const a = 1;\n")).some((one) => one.startsWith("Rename OrderStatus.ts")));
const README = join(root, "docs", "04-capabilities", "x", "README.md");
ok("a README is never told to rename", !findings(kindOf(README) ?? kind, README, none("# x")).some((one) => one.startsWith("Rename")));
ok("an exported declaration with no doc comment is named", undocumented("/** a */\nexport const a = 1;\n\nexport const b = 2;\n", true).join() === "b");
ok("a decorator or blank line between comment and declaration keeps the pair", undocumented("/** a */\n@x\nexport class C {}\n", true).length === 0);
ok("the first line of an Edit's fragment is not judged", undocumented("export const a = 1;\n/** b */\nexport const b = 2;\n", false).length === 0);
ok("a Write over a kind that owes comments names the bare declaration", findings(kind, STATE, none("export const SPBare = 1;\n")).some((one) => one.includes('"SPBare"')));
ok("a comment naming a symbol this edit removed is told", findings(kind, STATE, { added: "", before: "// SPOld holds the rule\nexport const SPOld = 1;\n", after: "// SPOld holds the rule\nexport const SPNew = 1;\n" }).some((one) => one.includes('"SPOld"')));
ok("a comment the same edit writes is not told: its writer knew what goes", !findings(kind, STATE, { added: "", before: "export const SPOld = 1;\n", after: "// SPOld holds the rule\nexport const SPNew = 1;\n" }).some((one) => one.includes('"SPOld"')));
ok("a symbol still declared is not told", !findings(kind, STATE, { added: "", before: "export const SPOld = 1;\n", after: "// SPOld holds the rule\nexport const SPOld = 2;\n" }).some((one) => one.includes('"SPOld"')));
ok("a symbol the file now imports is not gone", !findings(kind, STATE, { added: "", before: "// SPOld holds the rule\nexport const SPOld = 1;\n", after: "// SPOld holds the rule\nimport { SPOld } from \"x\";\nexport const SPNew = SPOld;\n" }).some((one) => one.includes('"SPOld"')));
ok("a symbol as part of a longer word is not matched", commentsNaming("// SPOldest is another\n", "SPOld").length === 0);

console.log("=== a new file in the wrong place");
const MISPLACED = join(root, "pkg", "src", "helpers", "JOBFooService.ts");
ok("[RULE.DEVEX.AGENT.220] a path no kind names but a name only one kind has is read", applies(MISPLACED));
const wrong = checkFileKind(write(MISPLACED, "export class JOBFooService {}\n"));
ok("a new service outside app/services gets one note naming the right place", wrong?.note?.includes("JOBFooService.ts is named like a service") && wrong.note.includes("src/app/services/JOBFooService.ts") && wrong.note.includes("rules place server-service --for JOBFoo"), wrong?.note);
ok("it is a note and never a refusal", !wrong?.deny);
ok("the same file is not told twice in a window", checkFileKind(write(MISPLACED, "export class JOBFooService {}\n")) === null);
ok("an ordinary new file says nothing", checkFileKind(write(join(root, "pkg", "src", "helpers", "util.ts"), "export const a = 1;\n")) === null);
const OLD = join(root, "pkg", "src", "helpers", "JOBOldService.ts");
writeFileSync(OLD, "export class JOBOldService {}\n");
ok("a file that already exists is never judged by its place", checkFileKind(write(OLD, "export class JOBOldService {}\n")) === null);
ok("an Edit is never judged by its place", checkFileKind({ tool_name: "Edit", cwd: root, session_id: "s1", tool_input: { file_path: join(root, "pkg", "src", "helpers", "JOBNewService.ts"), old_string: "a", new_string: "b" } }) === null);

console.log("=== a folder no row names, and the name an export gives");
mkdirSync(join(root, "repo", ".git"), { recursive: true });
const ODD = join(root, "repo", "odd", "thing.xyz");
const told = checkFileKind(write(ODD, "a\n"));
ok("[RULE.DEVEX.AGENT.251] a new file in a folder no row names is told once, naming the folder", told?.note?.includes("repo/odd/") && !told.deny, told?.note);
ok("[RULE.DEVEX.AGENT.251] a second file of the folder says nothing", checkFileKind(write(join(root, "repo", "odd", "other.xyz"), "a\n")) === null);
ok("[RULE.DEVEX.AGENT.251] a file outside every repository says nothing", checkFileKind(write(join(root, "loose", "a.xyz"), "a\n")) === null);
const SERVICE = join(root, "repo", "src", "app", "services", "JOBFooService.ts");
const off = checkFileKind(write(SERVICE, "export class JOBBarService {}\n"));
ok("[RULE.SUPPORT.APPS.237] a class file that does not export its own name is a note", off?.note?.includes("Rename JOBFooService.ts") && !off.deny, off?.note);
const HELPER = join(root, "repo", "src", "helpers", "JOBHelpService.ts");
const moved = checkFileKind(write(HELPER, "export class JOBHelpService {}\n"))?.note ?? "";
ok("[RULE.DEVEX.AGENT.220] a general row still tells a service where it goes", moved.includes("rules place server-service"), moved);
writeFileSync(join(root, "spn.devex.kinds.json"), JSON.stringify({ mtype: "WORKSPACE", kinds: [{ paths: ["**/repo/odd/**"], like: "package-source", lives: "Our own folder." }] }));
const own = checkFileKind({ ...write(join(root, "repo", "odd", "more.ts"), "export const more = 1;\n"), session_id: "s2" });
ok("[RULE.DEVEX.AGENT.253] a partner's row gives the folder its standard", own?.note?.includes("Our own folder."), own?.note);
rmSync(join(root, "spn.devex.kinds.json"));

console.log("=== its cost");
const began = performance.now();
for (let i = 0; i < 200; i += 1) checkFileKind(write(STATE, "/** a */\nexport const a = 1;\n"));
const each = (performance.now() - began) / 200;
ok(`a write of a known kind costs under 3 ms on median (measured ${each.toFixed(2)} ms)`, each < 3);
const t0 = performance.now();
for (let i = 0; i < 200; i += 1) applies(join(root, "pkg", "notes.txt"));
ok("a path no kind names costs under 1 ms", (performance.now() - t0) / 200 < 1);

console.log("=== every loop line carries its own ms");
{
  const { writeSwitch } = await import(join(CHECKS, "..", "..", "..", "..", "plugin-support-lib", "src", "lib", "debug-store.ts"));
  const { readFileSync, existsSync } = await import("node:fs");
  const held = process.env.SPN_TELEMETRY;
  delete process.env.SPN_TELEMETRY;
  writeSwitch(root, "telemetry", true);
  mkdirSync(join(root, ".spndevex", ".debug", "telemetry"), { recursive: true });
  const FRESH = join(root, "pkg", "tests", "unit", "second.spec.ts");
  checkFileKind({ tool_name: "Write", cwd: root, session_id: "s1", tool_input: { file_path: FRESH, content: "it(1)\n" } });
  process.env.SPN_TELEMETRY = held ?? "off";
  const log = join(root, ".spndevex", ".debug", "telemetry", "loop.jsonl");
  const lines = existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").map((one) => JSON.parse(one)) : [];
  ok("[RULE.DEVEX.AGENT.214] the kind card's loop line is written while telemetry is on, and records its own ms", lines.some((one) => one.event === "kind-card" && typeof one.ms === "number"), JSON.stringify(lines));
}

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
