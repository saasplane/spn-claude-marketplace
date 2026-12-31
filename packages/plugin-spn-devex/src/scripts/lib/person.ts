// Who the day rows of a workstream's usage are written for (`workstream usage roll`): the signed-in Git user. The local usage log holds no person.
//
// The person is a `WORKSPACE_PERSON` record of the workspace's dataset (`spn-org`), in the repository whose `spn.devex.repo.json` says `WORKSPACE`, read through
// Support's file provider (`SPDatasetProviderFile`) the way `kpis.ts` reads the catalogue, never by a path into its files. The username is the GitHub handle the GitHub
// CLI is signed in as on this machine (the developer, 29 Dec 2026: "lets use github handle as just username"), spelled as the record spells it. With no GitHub sign-in,
// the record holds a `login` and a `name` and no email, so the Git email is matched by what it names: its local part, or the login after the `+` of a GitHub no-reply
// address; with no such record, or no provider installed, it is that local part. How any other email maps to a person is not decided, so none is guessed. A workspace that sets
// `usage.recordPerson` to false in `.spndevex/state.json` writes `person: null`. Every path here swallows its own errors: a tool never fails because a person could not be read.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { datasetsRootOf, providerPackage, workspaceDataset, workspaceRepoOf } from "./kpis.ts";
import { sessionDir } from "../../../../plugin-support-lib/src/lib/debug-store.ts";


const json = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };

/** The workspace setting `usage.recordPerson`: true unless the workspace says false. */
export function recordsPerson(root: string): boolean {
  return json(join(root, ".spndevex", "state.json"))?.usage?.recordPerson !== false;
}

/** What runs in a child process: the installed provider reads the `WORKSPACE_PERSON` records and prints their logins. Synchronous callers wait on it. */
const READER = `
const { createRequire } = require("node:module");
const [pkg, data, dataset] = process.argv.slice(1);
const { SPDatasetProviderFile } = createRequire(pkg + "/package.json")("./index.cjs");
const provider = new SPDatasetProviderFile({ root: data });
(async () => {
  // As the files hold them: a record type a State types declares no fields, so a typed row would carry its id and nothing else.
  const records = await provider.getDatasetRawRecords({ dataset, recordType: "WORKSPACE_PERSON" });
  process.stdout.write(JSON.stringify(records.filter((one) => one.isActive !== false).map((one) => one.login).filter((login) => typeof login === "string" && login)));
})().catch((fault) => { process.stderr.write(String(fault && fault.message || fault)); process.exit(1); });
`;

const memo = new Map<string, string[]>();

/** The logins of the workspace dataset's `WORKSPACE_PERSON` records, or an empty list where there is no dataset, no provider or no record. */
export function peopleOf(root: string): string[] {
  const repo = workspaceRepoOf(root);
  const dataset = repo ? workspaceDataset(repo) : null;
  if (!repo || !dataset) return [];
  const key = `${repo}\n${dataset}`;
  const held = memo.get(key);
  if (held) return held;
  const pkg = providerPackage(repo, root);
  let logins: string[] = [];
  if (pkg) {
    try {
      const text = execFileSync(process.execPath, ["-e", READER, pkg, datasetsRootOf(repo), dataset], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 });
      logins = (JSON.parse(text) as unknown[]).filter((one): one is string => typeof one === "string");
    } catch { logins = []; }
  }
  memo.set(key, logins);
  return logins;
}

/** The names a Git email gives: its local part, and for a GitHub no-reply address (`12345+login@users.noreply.github.com`) the login after the `+`. */
function namesIn(mail: string): string[] {
  const local = mail.split("@")[0] ?? "";
  const login = mail.endsWith("@users.noreply.github.com") && local.includes("+") ? local.split("+").pop() ?? "" : "";
  return [login, local].filter(Boolean);
}

/** The person a Git email stands for: the `login` of the `WORKSPACE_PERSON` record the email names, else the email's local part. Null for no email. */
export function personForEmail(root: string, email: string | null): string | null {
  const mail = email?.trim().toLowerCase();
  if (!mail) return null;
  const names = namesIn(mail);
  const logins = peopleOf(root);
  for (const name of names) {
    const found = logins.find((login) => login.toLowerCase() === name);
    if (found) return found;
  }
  return mail.split("@")[0] || null;
}

function gitEmail(root: string): string | null {
  try { return execFileSync("git", ["config", "user.email"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null; } catch { return null; }
}

/** The GitHub handle the GitHub CLI is signed in as, read from its own settings on this machine (`gh config get user -h github.com`, no network); null without `gh` or a sign-in. */
function githubHandle(root: string): string | null {
  try { return execFileSync("gh", ["config", "get", "user", "-h", "github.com"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim() || null; } catch { return null; }
}

/**
 * The person a signed-in user is, from what this machine knows: the GitHub handle is the username, spelled as the `WORKSPACE_PERSON` record spells it where one matches, and as
 * the handle where none does; with no handle, the Git email decides, as `personForEmail` says. The handle wins because it is the same login GitHub, the records and the
 * workstream's owner already use, and a Git email's local part (`pateldhruv05@…` for the login `dhruvppatel`) need not be.
 */
export function personFrom(logins: readonly string[], handle: string | null, emailPerson: () => string | null): string | null {
  const name = handle?.trim();
  if (name) return logins.find((login) => login.toLowerCase() === name.toLowerCase()) ?? name;
  return emailPerson();
}

/** The person the signed-in user stands for, read when asked: null where the workspace records no person, or neither a GitHub sign-in nor a Git email is set. */
export function currentPerson(root: string): string | null {
  try { return recordsPerson(root) ? personFrom(peopleOf(root), githubHandle(root), () => personForEmail(root, gitEmail(root))) : null; } catch { return null; }
}

export const OUTSIDE_STAGE = "These hours count as Outside a stage.";

/**
 * The once-a-session note for a window that works in an open workstream with no active arc: its hours carry no stage. The workstream and the arc are the ones the window
 * carries (`tags.json`, its `main` ids). "" where it has an arc, works in no open
 * workstream, or has said it. It never blocks.
 */
export function outsideStageNote(root: string, session: string): string {
  try {
    const main = json(join(sessionDir(root, session), "tags.json"))?.main as { workstream?: string | null; arc?: string | null } | undefined;
    const ws = main?.workstream ?? null;
    if (!ws || main?.arc || !existsSync(join(workstreamsDir(root, "open"), ws))) return "";
    const file = join(sessionDir(root, session), "outside-stage.json");
    if (existsSync(file)) return "";
    mkdirSync(sessionDir(root, session), { recursive: true });
    writeFileSync(file, "{\"said\":true}", "utf8");
    return OUTSIDE_STAGE;
  } catch { return ""; }
}
