#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/03-build.md (RULE.DEVEX.FUNCTION.129: a renamed or removed name is removed in the same change, and stored data is reset, not migrated)
// The register is the source of truth; a rule change is edited there first, then here, in the same change.
//
// Refuses a migration that changes a table's columns. SaaS Plane is in alpha: a table's shape is written in the migration that creates it, and the data is reset, so a second
// migration that alters it is two places that say what one table is. A constraint, an index, a policy or an owner is no column and passes.
//
//   called by: events/pretooluse.ts, on a Write or Edit of a migration

import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

const MIGRATION = /\/migrations?\/(?:.*\/)?[^/]+\.(?:sql|ts|js|mjs)$/;
/** An `ALTER TABLE` whose action is on a column: named `COLUMN`, or an `ADD`, `DROP` or `RENAME` of anything but a constraint, a key, an index or the table itself. */
const COLUMN = /\bALTER\s+TABLE\b[^;]*?(?:\b(?:ADD|DROP|ALTER|RENAME|MODIFY)\s+COLUMN\b|\bADD\s+(?!CONSTRAINT\b|PRIMARY\b|FOREIGN\b|UNIQUE\b|CHECK\b|INDEX\b|EXCLUDE\b|COLUMN\b|VALUE\b)["\w]+\s+\w+)/i;

/** Whether a path is a migration's. */
export function applies(path: string): boolean { return MIGRATION.test(path); }

/** Whether SQL changes a table's columns, comments set aside. */
export const altersColumn = (sql: string): boolean => COLUMN.test(sql.replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, ""));

/** The refusal for a migration that alters a column, naming the migration to edit. */
export function checkAlterMigration(payload: Payload): Verdict {
  const input = (payload.tool_input ?? {}) as { file_path?: string; content?: string; new_string?: string };
  if ((payload.tool_name !== "Write" && payload.tool_name !== "Edit") || !applies(input.file_path ?? "")) return null;
  if (!altersColumn(input.content ?? input.new_string ?? "")) return null;
  return { deny: "Denied: this migration changes a table's columns. In alpha a table is written whole in the migration that creates it: edit that `CREATE TABLE`, then reset and migrate, since stored data is reset and never migrated (RULE.DEVEX.FUNCTION.129)." };
}

if (runAlone("alter-migration.ts")) {
  try { emit(checkAlterMigration(readPayload())); } catch { /* never take the chain down */ }
  process.exit(0);
}
