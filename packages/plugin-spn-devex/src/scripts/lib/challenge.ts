// RESTATES: spn-foundation docs/04-capabilities/01-devex/01-lifecycle/01-ideate.md § The challenge round (RULE.DEVEX.FUNCTION.149)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE THINKING IS CHECKED BEFORE THE CHANGE, AS THE CHANGE IS CHECKED AFTER IT. A change's first order carries a first step that says how the thinking was
// checked (`proof`) and what that changed (`found`), and the order cannot be claimed or taken while it is open. It is a PROVE step, not a REVIEW step: a
// REVIEW step that is no area's pass is read as the code review, and asks for a lens and each file's answers.
//
//   called by: lib/order-records.ts (claim, take, step done, step drop) · commands/workstream/order.ts (order add, order step done) · lib/reply-kinds.ts (the prompt line)

/** How a step's text opens where it is the check of the thinking. */
export const CHALLENGE_MARK = "challenge: ";

/** The six questions, in order, in the words the prompt line and the step use. */
export const QUESTIONS = ["understood", "read enough", "alternatives", "reach", "holes", "unknown"] as const;

export const CHALLENGE_TEXT = `${CHALLENGE_MARK}check the thinking by the six questions (${QUESTIONS.join(", ")}) before any write`;

export const isChallenge = (step: { text: string }): boolean => step.text.startsWith(CHALLENGE_MARK);

/** Whether a new order starts with the check: the first order of a change that is no fix. */
export const owesChallenge = (change: { isFix?: boolean }, ordersOfChange: number): boolean => !change.isFix && ordersOfChange === 0;

/** What refuses the start of an order whose thinking is not checked, or null. */
export function challengeFault(order: { id: string; steps: ReadonlyArray<{ text: string; status: string }> }): string | null {
  const at = order.steps.findIndex((step) => isChallenge(step) && step.status === "TODO");
  if (at < 0) return null;
  return `${order.id} is not started while its thinking is unchecked (RULE.DEVEX.FUNCTION.149). Check it by the six questions (${QUESTIONS.join(", ")}), then record it: ` +
    `\`order step done ${order.id} ${at + 1} --proof "<which questions, checked by whom>" --found "<what it changed, or nothing>"\`.`;
}
