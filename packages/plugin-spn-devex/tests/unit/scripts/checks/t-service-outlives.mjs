// `checks/service-outlives.ts` — a server started in the background outlives the window (RULE.DEVEX.WORKSPACE.806).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";
const { checkServiceOutlives } = await import(join(CHECKS, "service-outlives.ts"));
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const run = (command, run_in_background = false) => checkServiceOutlives({ tool_name: "Bash", tool_input: { command, run_in_background } });
const R = "[RULE.DEVEX.WORKSPACE.806]";
for (const command of ["python3 -m http.server 8080", "npx vite preview --port 9449", "pnpm dev", "node scripts/serve-site.mjs --port 9430"])
  ok(`${R} refused: \`${command}\` as a background task of the agent`, /nohup/.test(run(command, true)?.deny ?? ""));
ok(`${R} refused: a plain \`&\` stays a child of the window`, run("npx http-server dist > /tmp/a.log 2>&1 &")?.deny !== undefined);
ok(`${R} passed: detached and disowned`, run("nohup npx http-server dist > /tmp/a.log 2>&1 & disown", true) === null);
ok(`${R} passed: \`spnutils apps start\` detaches the app itself`, run("spnutils apps start web-www-ts", true) === null);
ok(`${R} passed: a build, a test and a chained command are no server`, [run("npx vite build", true), run("node tests/run.mjs", true), run("cd a && npm run build", true), run("pnpm test && echo ok")].every((one) => one === null));

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
