// `published-names` — a name a package publishes with no line saying what it is for. What is published is read from the package's entry.
import { join } from "node:path";
import { checkPath, tree } from "../../../../../helpers/harness.mjs";

const { publishes } = await import("../../../../../../../plugin-support-lib/src/lib/comments.ts");
const { findings, published, watched } = await import(checkPath("published-names"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (!condition) failed += 1;
  console.log(`  ${condition ? "PASS" : "FAIL"}  [MKT.SCRIPTS.838] ${label}${condition ? "" : `\n        ${detail}`}`);
};

const A = `/** One. */
export const one = 1;

export const two = 2;

/** Reads a thing. */
export function read(id: string): string;
export function read(id: number): string;
export function read(id: unknown): string { return String(id); }

const listed = 3;
export { listed as three };
const inner = 4;
/** A shape. */
@Decorated()
export class Kept {}
`;
const pkg = (files = {}) => tree({
  "spn.devex.repo.json": "{}", "p/spn.apps.kind.json": '{"mtype":"PACKAGE"}', "p/package.json": '{"name":"p","exports":{".":{"types":"./dist/index.d.ts","import":"./dist/index.js"},"./test":"./src/test/index.ts"}}',
  "p/src/index.ts": 'export * from "./a.ts";\nexport { shared } from "./b.ts";\n', "p/src/a.ts": A,
  "p/src/b.ts": "export const shared = 1;\nexport const own = 2;\n", "p/src/c.ts": "export const internal = 1;\n", "p/src/test/index.ts": "export const helper = 1;\n", ...files });
const every = (text) => new Set(text.split("\n").map((_, at) => at + 1));
const names = (found) => found.map((one) => /`(\w+)`/.exec(one.message)?.[1]).sort().join();

console.log("=== what a package publishes");
{
  const root = pkg();
  const a = findings(join(root, "p/src/a.ts"), null, A, every(A));
  ok("each published name with no line is found, and one line covers a name's overloads, a decorated class and a declaration", names(a) === "listed,two", JSON.stringify(a));
  const b = "export const shared = 1;\nexport const own = 2;\n";
  ok("a name the entry does not pass on is the package's own", names(findings(join(root, "p/src/b.ts"), null, b, every(b))) === "shared");
  const c = "export const internal = 1;\n";
  ok("a module the entry never reaches publishes nothing", findings(join(root, "p/src/c.ts"), null, c, every(c)).length === 0);
  const t = "export const helper = 1;\n";
  ok("a second entry for a tool is not read", findings(join(root, "p/src/test/index.ts"), null, t, every(t)).length === 0);
  ok("a built entry is read from the source barrel beside it", published(join(root, "p")).size > 0);
}

console.log("\n=== only what a change answers for");
{
  const root = pkg();
  const path = join(root, "p/src/a.ts");
  ok("a bare name the change leaves alone is not reported", findings(path, A, `${A}\n// end\n`, new Set([20])).length === 0);
  ok("red: one whose declaration it touches is", names(findings(path, A, A.replace("two = 2", "two = 3"), new Set([4]))) === "two");
  const taken = A.replace("/** One. */\n", "");
  ok("red: one whose doc comment it takes away is", names(findings(path, A, taken, new Set())) === "one", JSON.stringify(findings(path, A, taken, new Set())));
}

console.log("\n=== the files it reads");
{
  const root = pkg({ "apps/x/spn.apps.kind.json": '{"mtype":"APP_API"}', "apps/x/package.json": "{}", "apps/x/src/a.ts": "export const x = 1;\n", "p/src/a.spec.ts": "", "p/src/contract/validators/v.ts": "" });
  ok("source of a package is read", watched(join(root, "p/src/a.ts")));
  ok("an application, a spec and generated code are not", ["apps/x/src/a.ts", "p/src/a.spec.ts", "p/src/contract/validators/v.ts", "p/package.json"].every((one) => !watched(join(root, one))));
}

{
  const root = pkg({ "loose/package.json": '{"name":"loose","exports":{".":"./src/a.ts"}}', "loose/src/a.ts": "export const x = 1;\n" });
  const path = join(root, "loose/src/a.ts");
  ok("red: a package with no manifest is published, as it is to the comment check", watched(path) && publishes(path), `${watched(path)} ${publishes(path)}`);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — published-names` : `\n  all ${total} passed — published-names`);
process.exit(failed ? 1 : 0);
