// `checks/alter-migration.ts` — in alpha a migration never changes a table's columns (RULE.DEVEX.FUNCTION.129).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";
const { checkAlterMigration } = await import(join(CHECKS, "alter-migration.ts"));
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const write = (content, file_path = "/r/apps/a/src/migrations/1700000000000-orders.ts") => checkAlterMigration({ tool_name: "Write", tool_input: { file_path, content } });
const R = "[RULE.DEVEX.FUNCTION.129]";
for (const sql of ["ALTER TABLE crm.orders ADD COLUMN note text;", "alter table crm.orders\n  drop column note;", "ALTER TABLE crm.orders ALTER COLUMN note SET NOT NULL;", "ALTER TABLE crm.orders ADD note text;", "ALTER TABLE crm.orders RENAME COLUMN a TO b;"])
  ok(`${R} refused: ${sql.replace(/\s+/g, " ")}`, /CREATE TABLE/.test(write(sql)?.deny ?? ""));
for (const sql of ["CREATE TABLE crm.orders (id uuid);", "ALTER TABLE crm.orders ADD CONSTRAINT fk FOREIGN KEY (a) REFERENCES b (id);", "ALTER TABLE crm.orders ENABLE ROW LEVEL SECURITY;", "-- ALTER TABLE crm.orders ADD COLUMN note text;\nSELECT 1;"])
  ok(`${R} passed: ${sql.replace(/\s+/g, " ")}`, write(sql) === null);
ok(`${R} passed: a file that is no migration`, write("ALTER TABLE a ADD COLUMN b text;", "/r/docs/sql.md") === null);

console.log(failed ? `\n${failed} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
