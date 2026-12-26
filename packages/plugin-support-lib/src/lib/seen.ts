// RESTATES: nothing. It carries no rule: it is the one hash a stamp's `seen` holds, and the book states what a stamp is.
//
// What a `seen` hash is taken over, and the hash itself. The restates commands and the plugins build read it from here, so a stamp the
// build writes is the stamp the check reads.
import { createHash } from "node:crypto";

/**
 * What a hash is taken over.
 *
 * Trailing whitespace and surrounding blank lines are invisible to a reader, so a change to them is
 * not a change to the rule. Everything else counts, including a reordering — a rule list whose order
 * changed is a rule list the restatement may now get wrong.
 */
export function normalize(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n").map((line) => line.replace(/\s+$/, ""));
  while (lines.length && !lines[0]) lines.shift();
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  return lines.join("\n");
}

/** Eight hex characters. Long enough that a collision is not the failure you will meet. */
export function seenHash(text: string): string {
  return createHash("sha256").update(normalize(text), "utf8").digest("hex").slice(0, 8);
}

