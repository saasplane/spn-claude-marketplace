// `read-verb-naming` — a read verb returning an XList must be named for that list.
import { one, done, tree } from "../../../../../helpers/harness.mjs";

const WATCHED = "packages/thing-ts/src/contract/services/UserService.ts";
const UNWATCHED = "packages/thing-ts/src/app/services/UserService.ts";

const iface = (body) => `export interface UserService {\n${body}\n}\n`;

console.log("=== read-verb-naming — known-bad");

one("a plural read returning an XList", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  getUsers(): Promise<UserList>;") }),
  input: { file_path: WATCHED, content: iface("  getUsers(): Promise<UserList>;") },
  expect: "deny", says: "name it getUserList",
});

one("the getAll form, plural", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  getAllUsers(): Promise<UserList>;") }),
  input: { file_path: WATCHED, content: iface("  getAllUsers(): Promise<UserList>;") },
  expect: "deny", says: "name it getAllUserList",
});

one("a scoped plural keeps its scope in the fix", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  getUsersByOrg(orgId: string): Promise<UserList>;") }),
  input: { file_path: WATCHED, content: iface("  getUsersByOrg(orgId: string): Promise<UserList>;") },
  expect: "deny", says: "name it getUserListByOrg",
});

one("a signature spanning lines", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  getUsers(\n    orgId: string,\n    page: number,\n  ): Promise<UserList>;") }),
  input: { file_path: WATCHED, content: iface("  getUsers(\n    orgId: string,\n    page: number,\n  ): Promise<UserList>;") },
  expect: "deny", says: "getUsers returns Promise<UserList>",
});

{
  // AN EDIT CARRIES ONLY ITS REPLACEMENT. Scored alone the fragment is half a signature and parses
  // as nothing, which is how a hook reports green having checked nothing.
  const before = iface("  getUserList(): Promise<UserList>;");
  const after = "  getUsers(): Promise<UserList>;";
  one("an Edit whose fragment is only the new line", {
    script: "read-verb-naming",
    root: tree({ [WATCHED]: before }),
    input: { file_path: WATCHED, old_string: "  getUserList(): Promise<UserList>;", new_string: after },
    expect: "deny", says: "name it getUserList",
  });
}

console.log("\n=== read-verb-naming — untouched");

one("already named for its list", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  getUserList(): Promise<UserList>;") }),
  input: { file_path: WATCHED, content: iface("  getUserList(): Promise<UserList>;") },
  expect: "",
});

one("a plural promising a keyed map keeps its plural", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  getOrgMetas(): Promise<OrgMetas>;") }),
  input: { file_path: WATCHED, content: iface("  getOrgMetas(): Promise<OrgMetas>;") },
  expect: "",
});

one("a write verb is not judged", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  createUsers(): Promise<UserList>;") }),
  input: { file_path: WATCHED, content: iface("  createUsers(): Promise<UserList>;") },
  expect: "",
});

one("search is not judged", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  searchUsers(): Promise<UserList>;") }),
  input: { file_path: WATCHED, content: iface("  searchUsers(): Promise<UserList>;") },
  expect: "",
});

one("the same declaration outside the contract seat", {
  script: "read-verb-naming",
  root: tree({ [UNWATCHED]: iface("  getUsers(): Promise<UserList>;") }),
  input: { file_path: UNWATCHED, content: iface("  getUsers(): Promise<UserList>;") },
  expect: "",
});

one("the offending signature quoted in a doc comment", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: `/** Never write getUsers(): Promise<UserList> — name it for the list. */\n${iface("  getUserList(): Promise<UserList>;")}` }),
  input: { file_path: WATCHED, content: `/** Never write getUsers(): Promise<UserList> — name it for the list. */\n${iface("  getUserList(): Promise<UserList>;")}` },
  expect: "",
});

{
  // A violation that was ALREADY in the file must not block an edit somewhere else in it.
  const before = iface("  getUsers(): Promise<UserList>;\n  getOrgList(): Promise<OrgList>;");
  one("an unrelated edit beside a pre-existing violation", {
    script: "read-verb-naming",
    root: tree({ [WATCHED]: before }),
    input: { file_path: WATCHED, old_string: "  getOrgList(): Promise<OrgList>;",
             new_string: "  getOrgList(orgId: string): Promise<OrgList>;" },
    expect: "",
  });
}

one("a payload with no file path", {
  script: "read-verb-naming",
  root: tree({ [WATCHED]: iface("  getUserList(): Promise<UserList>;") }),
  input: { content: "anything" },
  expect: "",
});

console.log("\n=== read-verb-naming — the naming chapter outside the contract seat [MKT.HOOKS.141]");

const SERVICE = "packages/thing-ts/src/app/services/UserService.ts";
const ENTITY = "packages/thing-ts/src/app/entities/IamUserEntity.ts";
const klass = (body) => `export class UserService {\n${body}\n}\n`;
const naming = (label, path, content, expect, says) => one(`[MKT.HOOKS.141] ${label}`, {
  script: "read-verb-naming", root: tree({ [path]: content }), input: { file_path: path, content }, expect, says });

naming("a method with no verb is refused", SERVICE,
  klass("  sessionData(): Promise<Session> {\n    return load();\n  }"), "deny", "sessionData() opens with no verb");
naming("the fix names the verb", SERVICE,
  klass("  sessionData(): Promise<Session> {\n    return load();\n  }"), "deny", "readSessionData");
naming("a boolean that does not read yes or no", SERVICE,
  klass("  active(): boolean {\n    return true;\n  }"), "deny", "isActive");
naming("a boolean field that does not read yes or no", SERVICE,
  klass("  locked: boolean;"), "deny", "isLocked");
naming("an enum type that does not end in _type", SERVICE,
  klass("  readonly sql = 'CREATE TYPE iam_handle AS ENUM (\\'EMAIL\\')';"), "deny", "iam_handle_type");
naming("a bare type discriminator on an entity", ENTITY,
  klass("  type!: string;"), "deny", "<noun>Type");
naming("a reference column not named <table>_id", ENTITY,
  klass("  orgRef!: string;"), "deny", "<table>_id");
naming("a method that opens with a verb", SERVICE,
  klass("  readSession(): Promise<Session> {\n    return load();\n  }"), "");
naming("a method that installs or bumps opens with that verb", SERVICE,
  klass("  installPlugins(): Promise<void> {\n    return load();\n  }\n  bump(): Promise<void> {\n    return load();\n  }"), "");
naming("the SQL type of a column's own options is no discriminator", ENTITY,
  klass("  @Column({\n    name: 'price_cents',\n    type: 'bigint',\n  })\n  priceCents!: number;"), "");
naming("a column's options on one line are its options too", ENTITY,
  klass("  @Column({ name: 'price_cents', type: 'bigint' })\n  priceCents!: number;"), "");
naming("a bare type in a type literal parted by commas", ENTITY,
  klass("  meta!: {\n    id: string,\n    type: string,\n  };"), "deny", "<noun>Type");
naming("a method that asks another party opens with request", SERVICE,
  klass("  requestOrgAppSiteDomain(): Promise<void> {\n    return load();\n  }"), "");
naming("a test request opens with request", SERVICE,
  klass("  requestOrgAppAuthProviderTest(): Promise<void> {\n    return load();\n  }"), "");
naming("a module's stop hook opens with shutdown", SERVICE,
  klass("  shutdownModule(): Promise<void> {\n    return load();\n  }"), "");
naming("a method that sets up a new org opens with provision", SERVICE,
  klass("  provisionOrgChild(): Promise<void> {\n    return load();\n  }"), "");
naming("a boolean that reads yes or no", SERVICE,
  klass("  isActive(): boolean {\n    return true;\n  }"), "");
naming("an enum type that ends in _type", SERVICE,
  klass("  readonly sql = 'CREATE TYPE iam_handle_type AS ENUM (\\'EMAIL\\')';"), "");
naming("a control statement and a constructor are not methods", SERVICE,
  klass("  constructor(private readonly db: Db) {}\n  readAll(): void {\n    if (this.db) {\n      return;\n    }\n  }"), "");

done("read-verb-naming");
