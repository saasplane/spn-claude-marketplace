// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/04-replies.md § Construct-owned shapes, and
// docs/02-constructs/01-devex/03-agent/01-agent.md § Closing moments (RULE.DEVEX.AGENT.170). The chapters are the source of truth.
//
// A reply that tells the developer to retire the window ("you can retire this window", "retiring you") is a closing moment and takes its
// shape: a title with the moment's icon. A bare retire line in an ordinary reply is sent back once with the shapes to use.
//
//   called by: events/stop.ts, on a reply

/** Words that ask for a window to be retired. */
const RETIRES = /\b(?:retir(?:e|ing)\s+(?:this|the|your|you|me)\b|(?:can|may|should)\s+(?:now\s+)?be\s+retired\b|(?:can|may)\s+retire\b)/i;
/** The icons of the three moments after which the window has nothing left to do: a handover, a window's handover done, a workstream close. A landing and a release take no retire line. */
const CLOSING_TITLE = /^#{1,3}\s+(?:✈️|🛬|🚀)/u;

/** A reply's text with its fenced blocks taken out. */
function withoutFences(reply: string): string {
  return reply.replace(/```[\s\S]*?```/g, "");
}

/** The finding for a reply that retires the window without a closing moment's title, or none. */
export function checkCloseFormat(reply: string): Array<{ check: string; message: string }> {
  const prose = withoutFences(reply);
  if (!RETIRES.test(prose)) return [];
  const first = prose.split("\n").find((line) => line.trim() !== "") ?? "";
  if (CLOSING_TITLE.test(first.trim())) return [];
  return [{ check: "close-format", message:
    "This reply tells the developer to retire the window, and it is not in a closing moment's shape (RULE.DEVEX.AGENT.170). " +
    "A window's handover done opens `## 🛬 This window's handover is done` and ends on `Thank you 👍`; a handover opens `## ✈️ Handing over <title>` and asks for the window to be retired after its block; " +
    "a workstream close opens `# 🚀 …`. Use that shape, or leave the retire line out." }];
}
