#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/02-support/04-apps/07-comments/README.md § The comment check
//           docs/04-capabilities/02-support/04-apps/07-comments/02-rationale.md § Wrong forms
//           docs/04-capabilities/02-support/04-apps/10-providers/ts/05-code.md § Comments
// The chapters are the source of truth. A rule change is edited there first, then here, in the same change.
//
// What the code says about itself, read at the moment it is written.
//
// The comments group states the standard and names this check by name: *every rule on this page is
// read at write time by `comment-check`, which fires on a source write and reports before the file
// lands*. It did not exist. Three arc files recorded it as landed and no file under either plugin
// carried it under any name, which is why the header below says what it covers rather than leaving a
// reader to assume it covers the page.
//
// WHAT IT READS. The fragment being written — `content` for a `Write`, `new_string` for an `Edit` —
// and nothing else. It never opens the file on disk. That is the honest bound of a write-time check:
// it judges what you are about to add, so a comment already in the tree is refused only when you
// edit it. A sweep over what is already there is a different instrument and is named below.
//
// THE EIGHT FINDINGS, AND WHICH FIVE ARE HERE. Three are not, and each says why rather than being
// left out quietly — a check whose coverage a reader has to infer is one they will over-trust.
//
//   1  a history word                      RULE   here
//   2  a published declaration with no     RULE   NOT here — `gen symbols` already collects it per
//      intent comment                             declaration and `apps validate` carries it. A
//                                                 fragment does not know what its package publishes
//   3  an intent comment naming something  RULE   NOT here — a snake_case proxy was built and
//      its package does not declare               withdrawn; it refused `redirect_uri` and
//                                                 `client_id`, which are protocol fields a consumer
//                                                 knows. It needs the package's declaration set
//   4  a line comment where a doc comment  RULE   here
//      is required
//   5  a comment that repeats its own line RULE   here
//   6  a guess                             RULE   here
//   7  a rationale past three sentences    SOFT   here, as a note
//   8  a rationale a consumer would need   SOFT   NOT here — whether a caller needs it is judgement,
//                                                 and the chapter grades it SOFT for that reason. A
//                                                 check that guessed would teach people to delete
//                                                 the rationale rather than promote it
//
// WHERE IT FIRES. A `.ts` or `.tsx` file under a node's `src/`. Not tests, not `.d.ts`, not
// generated output, and not a plugin's own `hooks/` tree — those are not the published surface the
// standard is written about, and a check that refused a hook's own header would be enforcing a rule
// on the one tree the rule does not name.
//
// MEASURED BEFORE IT SHIPPED, against 1,707 files under `src/` in `spn-support-ts` and
// `spn-platform-ts`. Every pattern below was narrowed by reading what it caught there, and the
// narrowings are written beside the patterns with the sentence each one protects. What is left is
// the standing debt the sweep pays: 114 published declarations described with `//`, and 54 history
// words. Those are refused as they are edited, which is the rule *bringing a file up to standard is
// part of editing it*.
//
// THE READING IS SHARED (`plugin-support-lib/src/lib/comments.ts`): the apps plugin asks the same one of each file a commit carries.
//
// EVERY PATTERN IS THE NARROW READING OF ITS RULE. A check that is wrong occasionally is one people
// learn to work around, and worse, one an agent OBEYS — it will rewrite correct prose to satisfy a
// bad match. So `used to` is read only as `used to be`, because *a flag used to decide the branch*
// is present truth; `previously` only where it names a former state. Each narrowing is marked below
// with the sentence that would otherwise be refused.

import { applies, findings, publishes } from "../../../../plugin-support-lib/src/lib/comments.ts";
import { emit, readPayload, runAlone, type Payload, type Verdict } from "../lib/payload.ts";

export { applies };

export function checkComments(payload: Payload): Verdict {
  const supplied = payload.tool_input ?? {};
  const tool = payload.tool_name ?? "";
  if (tool !== "Write" && tool !== "Edit" && tool !== "MultiEdit") return null;
  if (!applies(supplied.file_path ?? "")) return null;

  const fragment = supplied.content ?? supplied.new_string ?? "";
  if (!fragment) return null;

  const found = findings(fragment, publishes(supplied.file_path ?? ""));
  if (!found.length) return null;

  const refusals = found.filter((one) => one.deny);
  const notes = found.filter((one) => !one.deny);
  if (refusals.length)
    return { deny:
      `Denied: the comments in this write break the standard the code is held to.\n\n` +
      `${refusals.map((one) => `  • ${one.message}`).join("\n")}` +
      (notes.length ? `\n\nAlso, and not a refusal:\n${notes.map((one) => `  • ${one.message}`).join("\n")}` : "") };
  return { note: notes.map((one) => one.message).join("\n") };
}

if (runAlone("comment-check.ts")) {
  try { emit(checkComments(readPayload())); } catch { /* a guard never takes the chain down */ }
  process.exit(0);
}
