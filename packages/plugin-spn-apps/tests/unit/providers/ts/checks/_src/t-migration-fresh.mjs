// `migration-fresh` — in alpha a migration never ALTERs or RENAMEs a table another migration of its module creates; the way out is
// to edit the creating migration (the plugins chapter's stage paragraph: "In alpha a clean reset and an edit to an existing migration
// are allowed"). Only SQL the write introduces is judged, and only a table a sibling migration creates.
import { one, done, tree } from "../../../../../helpers/harness.mjs";

const FOLDER = "packages/module-server-rec-ts/src/migrations/";
const CREATING = FOLDER + "001-rec-setup.ts";
const LATER = FOLDER + "002-rec-more.ts";
const TAIL = "created_at timestamptz, updated_at timestamptz, created_by uuid, updated_by uuid";
const wrap = (sql) => "export const up = `\n" + sql + "\n`;\n";
const SETUP = wrap(`CREATE TABLE platform.rec_field (id uuid PRIMARY KEY, name text, ${TAIL});`);

console.log("=== a migration that changes a table a sibling creates is refused");

one("[MKT.PROVIDERS.35] ALTER TABLE ... ADD COLUMN over a sibling's table is refused, the creating migration named", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: wrap("ALTER TABLE platform.rec_field ADD COLUMN code text;") },
  expect: "deny", says: "001-rec-setup.ts",
});

one("[MKT.PROVIDERS.35] a RENAME is named as one", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: wrap("ALTER TABLE IF EXISTS platform.rec_field RENAME TO rec_item;") },
  expect: "deny", says: "RENAME of `rec_field`",
});

one("[MKT.PROVIDERS.35] the denial carries the book's sentence and the way out", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: wrap("ALTER TABLE platform.rec_field DROP COLUMN name;") },
  expect: "deny", says: "In alpha a clean reset and an edit to an existing migration are allowed. Edit the creating migration",
});

console.log("\n=== what it leaves alone");

one("[MKT.PROVIDERS.35] editing the creating migration is the way out and passes", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: CREATING, content: SETUP.replace("name text", "name text, code text") },
  expect: "",
});

one("[MKT.PROVIDERS.35] an ALTER of a table no sibling creates passes", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: wrap("ALTER TABLE platform.org ADD COLUMN rec_flag boolean;") },
  expect: "",
});

one("[MKT.PROVIDERS.35] a migration that creates a table and alters it in the same file passes", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: wrap(`CREATE TABLE platform.rec_extra (id uuid, ${TAIL});\nALTER TABLE platform.rec_extra ADD COLUMN code text;`) },
  expect: "",
});

one("[MKT.PROVIDERS.35] a cyclic foreign key, two CREATEs then ALTER ADD CONSTRAINT in one file, passes", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: wrap(`CREATE TABLE platform.rec_a (id uuid, b_id uuid, ${TAIL});\nCREATE TABLE platform.rec_b (id uuid, a_id uuid, ${TAIL});\nALTER TABLE platform.rec_a ADD CONSTRAINT rec_a_b FOREIGN KEY (b_id) REFERENCES platform.rec_b (id);`) },
  expect: "",
});

one("[MKT.PROVIDERS.35] a seed migration that only INSERTs passes", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: wrap("INSERT INTO platform.rec_field (id, name) VALUES (gen_random_uuid(), 'first');") },
  expect: "",
});

one("[MKT.PROVIDERS.35] an ALTER over a table a sibling makes with PARTITION OF is refused", {
  script: "migration-fresh", root: tree({ [CREATING]: wrap("CREATE TABLE platform.rec_2026 PARTITION OF platform.rec_log FOR VALUES FROM (1) TO (2);") }),
  input: { file_path: LATER, content: wrap("ALTER TABLE platform.rec_2026 ADD COLUMN code text;") },
  expect: "deny", says: "rec_2026",
});

one("[MKT.PROVIDERS.35] an ALTER over a table a sibling makes with AS SELECT is refused", {
  script: "migration-fresh", root: tree({ [CREATING]: wrap("CREATE TABLE platform.rec_copy AS SELECT * FROM platform.rec_field;") }),
  input: { file_path: LATER, content: wrap("ALTER TABLE platform.rec_copy ADD COLUMN code text;") },
  expect: "deny", says: "rec_copy",
});

one("[MKT.PROVIDERS.35] an ALTER inside a comment is not judged", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: LATER, content: "// ALTER TABLE platform.rec_field ADD COLUMN code text;\n" + wrap("SELECT 1;") },
  expect: "",
});

one("[MKT.PROVIDERS.35] a file that is not a migration is not read", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP }),
  input: { file_path: "packages/module-server-rec-ts/src/app/services/RecService.ts", content: wrap("ALTER TABLE platform.rec_field ADD COLUMN code text;") },
  expect: "",
});

one("[MKT.PROVIDERS.35] an edit elsewhere in a migration that already holds an ALTER is not refused for what it did not write", {
  script: "migration-fresh", root: tree({ [CREATING]: SETUP, [LATER]: wrap("ALTER TABLE platform.rec_field ADD COLUMN code text;") }),
  input: { file_path: LATER, old_string: "export const up = `", new_string: "export const down = `" },
  expect: "",
});

done("migration-fresh (apps)");
