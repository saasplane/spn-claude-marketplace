// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md § Core first (RULE.DEVEX.WORKSPACE.821)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// CORE FIRST, FOR THE BUILDERS OF THE STANDARD. An order in a core repository changes how the agent works, so what waits on it waits until its release is installed
// on this machine, and not only until it landed. The records hold no "installed" state, so it is read from the machine: the installed plugins' list and `spnutils --version`.
// The foundation ships no package: its release stands once shipped. What cannot be read here is said, never passed.
//
//   called by: lib/todo-list.ts (a wait), commands/workstream/order.ts (a claim)

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { type Order, ordersOf, readOrder } from "./order-records.ts";
import { all, read } from "./workstream-records.ts";

export const CORE_REPOS: readonly string[] = ["spn-foundation", "spn-support-ts", "spn-claude-marketplace"];

/** Versions compare by their numbers, a prerelease's last number included; an installed version that is newer covers an older one. */
const numbers = (version: string): number[] => (version.split("+")[0].match(/\d+/g) ?? []).map(Number);
export function covers(installed: string, released: string): boolean {
  const a = numbers(installed), b = numbers(released);
  for (let at = 0; at < Math.max(a.length, b.length); at += 1) if ((a[at] ?? 0) !== (b[at] ?? 0)) return (a[at] ?? 0) > (b[at] ?? 0);
  return true;
}

/** The versions of the standard's plugin installed on this machine, or null where the list cannot be read. */
function pluginVersions(): string[] | null {
  try {
    const list = JSON.parse(readFileSync(join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "plugins", "installed_plugins.json"), "utf8")) as { plugins?: Record<string, Array<{ version?: unknown }>> };
    return (list.plugins?.["spn-devex@saasplane"] ?? []).map((one) => String(one.version ?? "")).filter(Boolean);
  } catch { return null; }
}

/** The installed `spnutils`, by its own word, or null. */
function toolVersion(): string | null {
  try { return /spnutils\s+(\S+)/.exec(execFileSync("spnutils", ["--version"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 30_000 }))?.[1] ?? null; } catch { return null; }
}

/** Why the release of a core order is not installed here, or null once it is. */
export function notInstalled(records: string, order: Pick<Order, "id" | "changeId" | "repo">): string | null {
  const change = read<any>(records, "change", order.changeId);
  if (change?.status !== "SHIPPED") return `change ${order.changeId} is ${change?.status ?? "no record"}, and no release has shipped it`;
  const release = change.releaseId ? read<any>(records, "release", change.releaseId) : null;
  if (release?.status !== "SHIPPED") return `no SHIPPED release carries change ${order.changeId}`;
  if (order.repo === "spn-foundation") return null;
  const version = (release.versions ?? []).find((one: any) => one.repo === order.repo)?.version as string | undefined;
  if (!version) return `release ${release.number} names no version for ${order.repo}, so it cannot be read as installed`;
  if (order.repo === "spn-claude-marketplace") {
    const installed = pluginVersions();
    if (installed === null) return `this machine's list of installed plugins cannot be read, so ${version} is not known to be installed`;
    return installed.some((one) => covers(one, version)) ? null : `${version} of the plugins is not installed (installed: ${installed.join(", ") || "none"})`;
  }
  const tool = toolVersion();
  if (tool === null) return `\`spnutils --version\` cannot be read here, so ${version} is not known to be installed`;
  return covers(tool, version) ? null : `${version} of spnutils is not installed (installed: ${tool})`;
}

/**
 * What refuses the start of an order outside the core while a core order of its workstream is planned, running, or landed and not installed, or null.
 * A fix still goes alone.
 */
export function coreFault(records: string, order: Pick<Order, "id" | "changeId" | "repo">): string | null {
  if (CORE_REPOS.includes(order.repo)) return null;
  if (read<any>(records, "change", order.changeId)?.isFix) return null;
  const workstream = order.id.replace(/-O\d+$/, "");
  const open = ordersOf(records, workstream).map((id) => readOrder(records, id))
    .filter((one): one is Order => one !== null && one.isActive !== false && CORE_REPOS.includes(one.repo) && one.status !== "STOPPED" && notInstalled(records, one) !== null);
  if (!open.length) return null;
  const why = open.map((one) => `${one.id} (${one.repo}, ${one.status === "LANDED" ? notInstalled(records, one) : one.status})`).join("; ");
  return `${order.id} is not core, and core goes first (rule 821): ${why}. Land the core orders, release them, install the release, and take this order in a new window.`;
}
