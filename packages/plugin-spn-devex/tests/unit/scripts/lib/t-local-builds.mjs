// `lib/local-builds.ts` — a close reads the workstream's local builds from `spnutils`, refuses while a working tree
// points into one, and sweeps those and no others (RULE.DEVEX.FUNCTION.134, .136). The store is a stand-in: nothing
// here reads or removes a real build.
const { pinRefusal, sweepWorkstreamBuilds, workstreamBuilds } = await import("../../../../src/scripts/lib/local-builds.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const root = "/work/code";
const build = (name, workstream, workspace = root, pinnedBy = []) =>
  ({ kind: "typescript", org: "acme", name, version: "1.0.0-local.1", folder: `/store/${name}`, release: { workstream, workspace }, pinnedBy });
const store = [build("mine", "042-a"), build("theirs", "043-b", root, ["/work/code/app"]), build("elsewhere", "042-a", "/tmp/other"), build("unnamed", null), { ...build("estate", null), release: null }];
const calls = [];
const call = (answer) => (args) => { calls.push(args.join(" ")); return answer(args); };
const shown = (builds) => call(() => ({ ok: true, missing: false, out: JSON.stringify({ root: "/store", builds }) }));

console.log("=== the builds a close reads are its own");
const mine = workstreamBuilds(root, "042-a", shown(store));
ok("[MKT.SCRIPTS.819] only the builds of this workstream in this workspace", mine.builds.length === 1 && mine.builds[0].name === "mine", JSON.stringify(mine));
ok("[MKT.SCRIPTS.819] a machine with no `spnutils` has no store and no fault", workstreamBuilds(root, "042-a", call(() => ({ ok: false, missing: true, out: "" }))).fault === null);
ok("[MKT.SCRIPTS.819] a store that cannot be read says why", workstreamBuilds(root, "042-a", call(() => ({ ok: false, missing: false, out: "boom" }))).fault === "boom");

console.log("\n=== a pinned build refuses the close");
ok("[MKT.SCRIPTS.819] another workstream's pinned build does not", pinRefusal("042-a", mine.builds) === null);
const refusal = pinRefusal("042-a", [build("mine", "042-a", root, ["/work/code/app"])]) ?? "";
ok("[MKT.SCRIPTS.819] the refusal names the build, the tree and the command", refusal.includes("mine 1.0.0-local.1") && refusal.includes("/work/code/app") && refusal.includes("spnutils apps pins switch --to registry"), refusal);

console.log("\n=== the sweep lists first and takes only this workstream's");
const lines = [];
calls.length = 0;
sweepWorkstreamBuilds(root, "042-a", mine.builds, call(() => { ok("[MKT.SCRIPTS.820] the builds are listed before the sweep runs", lines.some((line) => line.includes("/store/mine"))); return { ok: true, missing: false, out: "removed 1" }; }), (line) => lines.push(line));
ok("[MKT.SCRIPTS.820] the sweep names the workstream", calls.length === 1 && calls[0] === "store sweep --workstream 042-a", calls.join(" | "));
calls.length = 0;
sweepWorkstreamBuilds(root, "042-a", [], call(() => ({ ok: true, missing: false, out: "" })), (line) => lines.push(line));
ok("[MKT.SCRIPTS.820] with no build nothing is run", calls.length === 0);
calls.length = 0;
sweepWorkstreamBuilds(root, "042-a", mine.builds, call(() => ({ ok: false, missing: false, out: "error: unknown option '--workstream'" })), (line) => lines.push(line));
ok("[MKT.SCRIPTS.820] an `spnutils` without the option sweeps nothing and is never run again without it", calls.length === 1 && lines.at(-1).includes("nothing was swept"), calls.join(" | "));

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
