// The docs audit's contract-view check (a `ts` fence that shows a contract names its view) and reader-words check
// (RULE.DEVEX.WORKSPACE.677: a reader's document names no workstream, arc, card or patch number).
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SCRIPTS } from "../../../../helpers/harness.mjs";

const { checkContractViews, checkDeclaredTypes, checkReaderWords, VARIANTS } = await import(join(SCRIPTS, "commands", "docs", "_lib.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const fence = (info, body) => `text\n\n\`\`\`ts${info}\n${body}\n\`\`\`\n`;

console.log("=== contract views");
ok("a plain fence that exports an interface is a finding", checkContractViews("a.md", fence("", "export interface Foo { a: string }")).length === 1);
ok("so is an enum, and an _ENV_KEYS list", checkContractViews("a.md", fence("", "export enum Kind { A = 'A' }")).length === 1 && checkContractViews("a.md", fence("", "const PLATS_ENV_KEYS = ['A']")).length === 1);
ok("a fence that names its view passes", checkContractViews("a.md", fence(" view=model root=Foo", "export interface Foo { a: string }")).length === 0);
ok("a fence that shows no contract passes", checkContractViews("a.md", fence("", "const a = 1;")).length === 0);
ok("the finding names the line", /line 3/.test(checkContractViews("a.md", fence("", "export interface Foo {}"))[0].message));
const other = (tag, info, body) => `text\n\n\`\`\`${tag}${info}\n${body}\n\`\`\`\n`;
ok("[RULE.DEVEX.WORKSPACE.638] an `env` fence of keys with no view is a finding, and with `view=keys` passes",
  checkContractViews("a.md", other("env", "", "# Database\nATELIER_DB_HOST=localhost")).length === 1 && checkContractViews("a.md", other("env", " view=keys", "ATELIER_DB_HOST=localhost")).length === 0);
ok("[RULE.DEVEX.WORKSPACE.638] a `sql` fence of `CREATE TABLE` with no view is a finding, and with `view=model` passes",
  checkContractViews("a.md", other("sql", "", "CREATE TABLE orders (id TEXT);")).length === 1 && checkContractViews("a.md", other("sql", " view=model", "CREATE TABLE orders (id TEXT);")).length === 0);
ok("[RULE.DEVEX.WORKSPACE.638] an `env` fence with no key and a `sql` fence with no table are not read", checkContractViews("a.md", other("env", "", "# only a note")).length === 0 && checkContractViews("a.md", other("sql", "", "select 1;")).length === 0);

console.log("\n=== a type the code already has");
const repo = mkdtempSync(join(tmpdir(), "declared-type-"));
mkdirSync(join(repo, "packages", "one", "src"), { recursive: true });
writeFileSync(join(repo, "spn.devex.repo.json"), "{}");
writeFileSync(join(repo, "packages", "one", "src", "page.ts"), "export interface SPWebPage {\n  key: string;\n}\n");
const capability = join(repo, "docs", "04-capabilities", "one.md");
ok("[MKT.SCRIPTS.818] [RULE.DEVEX.WORKSPACE.816] a capability page that declares a type the code has is a finding, at its line",
  /line 4: .*SPWebPage/.test(checkDeclaredTypes(capability, fence(" view=model root=SPWebPage", "export interface SPWebPage {\n  key: string;\n}"))[0]?.message ?? ""));
ok("[MKT.SCRIPTS.818] [RULE.DEVEX.WORKSPACE.816] naming the type, using it, or declaring one the code lacks passes",
  checkDeclaredTypes(capability, `A page is an \`SPWebPage\`.\n\n${fence("", "export const pages: SPWebPage[] = [];\ninterface Sample { a: string }")}`).length === 0);
ok("[MKT.SCRIPTS.818] [RULE.DEVEX.WORKSPACE.816] a page outside the capabilities, such as a standard's teaching example, is not read",
  checkDeclaredTypes(join(repo, "docs", "02-constructs", "one.md"), fence(" view=model root=SPWebPage", "export interface SPWebPage {}")).length === 0);
rmSync(repo, { recursive: true, force: true });

console.log("\n=== a reader's words");
const words = (text, file = "docs/02-constructs/x.md") => checkReaderWords(file, text);
ok("an arc number is a finding", words("Built in N017 last month.").length === 1);
ok("a card and a suggestion are findings", words("See Q55.\n\nAnd S213.").length === 2);
ok("`workstream 042` is a finding", words("It came from workstream 042.").length === 1);
ok("a code span and a fence are not read", words("Write `N017` as `N<nnn>`.\n\n```\nN017\n```\n").length === 0);
ok("the workspace chapter and a register may use the words", words("N017", "docs/02-constructs/01-devex/05-workspace/02-workstream.md").length === 0 && words("Q55", "docs/registers/decisions.md").length === 0);
ok("the word hub is a finding", words("The concept hub is here.").length === 1);
ok("a plain page has none", words("A page says what is built and what is planned.").length === 0);

console.log("\n=== the variants");
ok("surface-page and purpose are variants the audit accepts", VARIANTS.includes("surface-page") && VARIANTS.includes("purpose"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
