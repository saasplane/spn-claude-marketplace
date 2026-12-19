// Who the day rows of a workstream's usage are written for (`workstream usage roll`): the signed-in Git user. The local usage log holds no person.
//
// The person is the key of the workspace's people data (`data/company/people.data.json`, in the repository whose `sprepo.json` says
// `WORKSPACE`) whose record lists the Git email in `email` or `emails`; with no such record it is the local part of the email.
// A workspace that sets `usage.recordPerson` to false in `.spndevex/state.json` writes `person: null`. Every path here
// swallows its own errors: a tool never fails because a person could not be read.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workstreamsDir } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { workspaceRepoOf } from "./kpis.ts";
import { sessionDir } from "../../../../plugin-support-lib/src/lib/debug-store.ts";


const json = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };

/** The workspace setting `usage.recordPerson`: true unless the workspace says false. */
export function recordsPerson(root: string): boolean {
  return json(join(root, ".spndevex", "state.json"))?.usage?.recordPerson !== false;
}

/** The workspace repository's people data, or an empty list. */
function peopleOf(root: string): any[] {
  const repo = workspaceRepoOf(root);
  const people = repo ? json(join(repo, "data", "company", "people.data.json"))?.people : null;
  return Array.isArray(people) ? people : [];
}

/** The person a Git email stands for: the people key that lists it, else the email's local part. Null for no email. */
export function personForEmail(root: string, email: string | null): string | null {
  const mail = email?.trim().toLowerCase();
  if (!mail) return null;
  for (const one of peopleOf(root)) {
    const listed = [one?.email, ...(Array.isArray(one?.emails) ? one.emails : [])].filter((x) => typeof x === "string").map((x: string) => x.toLowerCase());
    if (listed.includes(mail) && typeof one.login === "string" && one.login) return one.login;
  }
  return mail.split("@")[0] || null;
}

function gitEmail(root: string): string | null {
  try { return execFileSync("git", ["config", "user.email"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null; } catch { return null; }
}

/** The person the signed-in Git user stands for, read when asked: null where the workspace records no person or no Git email is set. */
export function currentPerson(root: string): string | null {
  try { return recordsPerson(root) ? personForEmail(root, gitEmail(root)) : null; } catch { return null; }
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
