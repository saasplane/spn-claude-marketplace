// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/04-plugins/01-plugins.md § the Stop hook's `window` check (RULE.DEVEX.AGENT.103).
//
// The two versions of spn-devex a window compares: the one it loaded, and the newest one the machine has installed since.
//
//   called by: events/stop.ts (the install offer), commands/workstream/go.ts (`go check`'s orders), events/orientation.ts

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { installedFile } from "./work-map.ts";

/** The folder Claude Code installs plugins into: `<config>/plugins/`, where `CLAUDE_CONFIG_DIR` names the config, else `~/.claude`. */
const pluginsHome = (): string => dirname(installedFile());

/**
 * The version of spn-devex this window loaded: the `plugin.json` above the running hook, read only where the hook runs from an
 * installed copy under the plugins folder. A hook run from a checkout, as a suite or a source run does, loaded no install, so it
 * reads null and the install offer says nothing.
 */
export function loadedVersion(from: string = dirname(fileURLToPath(import.meta.url)), home: string = pluginsHome()): string | null {
  if (!from.startsWith(`${home}/`)) return null;
  let dir = from;
  for (let up = 0; up < 6; up += 1, dir = dirname(dir)) {
    const file = join(dir, ".claude-plugin", "plugin.json");
    if (!existsSync(file)) continue;
    try { return (JSON.parse(readFileSync(file, "utf8")) as { version?: string }).version ?? null; } catch { return null; }
  }
  return null;
}

/** The newest install of spn-devex the machine records, by its `lastUpdated`; null where the list or the plugin is missing. */
export function installedVersion(file: string = installedFile()): string | null {
  try {
    const data = JSON.parse(readFileSync(file, "utf8")) as { plugins?: Record<string, Array<{ version?: string; lastUpdated?: string }>> };
    const installs = Object.entries(data.plugins ?? {}).filter(([key]) => key.split("@")[0] === "spn-devex").flatMap(([, list]) => list);
    const newest = installs.filter((one) => one.version).sort((a, b) => String(a.lastUpdated ?? "").localeCompare(String(b.lastUpdated ?? ""))).at(-1);
    return newest?.version ?? null;
  } catch { return null; }
}

