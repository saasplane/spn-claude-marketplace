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
const STATE = join(root, "pkg", "src", "contract", "states", "core", "order-status.ts");
const write = (file_path, content) => ({ tool_name: "Write", cwd: root, session_id: "s1", tool_input: { file_path, content } });

console.log("=== which paths it reads");
ok("a contract state is read", applies(STATE));
ok("a path no kind names is not", !applies(join(root, "pkg", "notes.txt")));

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
ok("a comment naming a symbol this edit removed is told", findings(kind, STATE, { added: "", before: "export const SPOld = 1;\n", after: "// SPOld holds the rule\nexport const SPNew = 1;\n" }).some((one) => one.includes('"SPOld"')));
ok("a symbol still declared is not told", !findings(kind, STATE, { added: "", before: "export const SPOld = 1;\n", after: "// SPOld holds the rule\nexport const SPOld = 2;\n" }).some((one) => one.includes('"SPOld"')));
ok("a symbol as part of a longer word is not matched", commentsNaming("// SPOldest is another\n", "SPOld").length === 0);

console.log("=== its cost");
const began = performance.now();
for (let i = 0; i < 200; i += 1) checkFileKind(write(STATE, "/** a */\nexport const a = 1;\n"));
const each = (performance.now() - began) / 200;
ok(`a write of a known kind costs under 3 ms on median (measured ${each.toFixed(2)} ms)`, each < 3);
const t0 = performance.now();
for (let i = 0; i < 200; i += 1) applies(join(root, "pkg", "notes.txt"));
ok("a path no kind names costs under 1 ms", (performance.now() - t0) / 200 < 1);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
