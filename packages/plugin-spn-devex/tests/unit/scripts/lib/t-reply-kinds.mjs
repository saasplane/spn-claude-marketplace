// `lib/reply-kinds.ts` — the seven kinds of chat reply, told by their own signals, and a note for a part of the skeleton a reply leaves out.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { cardsShown, checkCardBatch, checkCardRepeat, checkShortCard, checkLinksBlock, replyKindOf, replyKindsOf, checkReplySkeleton, checkWaitingEnd, resumeOf, askLineOf, checkReplyTitle, checkRenderable, checkSpacing, checkCardStar, checkJoinedLines, checkProseInFence } = await import(join(LIB, "reply-kinds.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const ANSWER = "Yes: every dataset reader has the same search.\n\n- It returns active records only (packages/support-ts/src/dataset/interface.ts:50).\n\nWhat it means: a monthly log type is read across all its months.";
const STATUS = "The Atelier types are named in its own words. ⏳ I'm opening every page of every site now. What's left is the wording of the nine rows, and nothing waits on you.";
const PROPOSAL = "**Proposal: record units**\nThey read the same everywhere.\n\n**Where it lands**\n```diff\n+ a/b.tsx   new\n```\n\n**The shape**\n- X (New, nearest: Y)\n\n**Previews**\n```\nrow\n```\n\n**What doesn't change**\nBase.\n\n**Costs and timing**\nAdditive.\n\n**Views**\n- UX: reads the same.";
const QUESTION = "**Q281 · Is a dataset read from a built copy?**\n**Why:** the host cannot list.\n**What:** a build.\n\n| Option | What it does | What it costs |\n| --- | --- | --- |\n| A | build | a step |\n\n**Recommended:** A.";
const SUGGESTION = "### 💡 S4 · A search reads only the months its filter picks\n\n**Why:** it reads seven months for one.\n\n**What:** the engine skips parts the filter rules out.\n\n| Option | What it does | What it costs |\n| --- | --- | --- |\n| A ★ | skip the parts | a small engine change |\n| B | leave it | the search stays slow |\n\n**→ Recommended:** A, because the change is small.\n**If unanswered:** nothing runs.";
const CORRECTION = "> **The developer:** \"dont use words like kind\"\n\nThe change: Atelier's type names, owned by Atelier.\nThe reason: end users read data in their own words. Scope BOOK.\nNow: Atelier renamed.";

console.log("=== the kind is read from the reply's own signals");
ok("[RULE.DEVEX.AGENT.225] an answer", replyKindOf(ANSWER) === "answer");
ok("a proposal", replyKindOf(PROPOSAL) === "proposal");
ok("a question", replyKindOf(QUESTION) === "question");
ok("a suggestion", replyKindOf(SUGGESTION) === "suggestion");
ok("a correction", replyKindOf(CORRECTION) === "correction");

console.log("=== a whole skeleton is said nothing about");
for (const [name, reply] of [["answer", ANSWER], ["proposal", PROPOSAL], ["question", QUESTION], ["suggestion", SUGGESTION], ["correction", CORRECTION]])
  ok(`a whole ${name} gets no note`, checkReplySkeleton(reply).length === 0, JSON.stringify(checkReplySkeleton(reply)));

console.log("=== a missing part is noted, once, and never refused");
ok("a proposal with no costs and no views is told which", checkReplySkeleton(PROPOSAL.replace(/\*\*Costs and timing\*\*[\s\S]*$/, ""))[0]?.message.includes("costs and timing, views"));
const WIDE = PROPOSAL.replace("```\nrow\n```", "```\n┌──────┐   " + "x".repeat(80) + "\n│ read │──▶ write\n└──────┘\n```");
ok("a proposal whose diagram block is wider than 80 characters is told", checkReplySkeleton(WIDE)[0]?.message.includes("wider than 80"));
ok("a proposal whose diagram block fits is not", checkReplySkeleton(PROPOSAL.replace("```\nrow\n```", "```\n┌──────┐\n│ read │──▶ write\n└──────┘\n```")).length === 0);
ok("a suggestion that is no card (no options table) is told", checkReplySkeleton(SUGGESTION.replace(/\| Option[\s\S]*?\n\n\*\*→/, "**→"))[0]?.message.includes("options"));
ok("a correction with no Now is told", checkReplySkeleton(CORRECTION.replace(/Now:.*$/, ""))[0]?.message.includes("now"));
ok("the note names the reference to take", checkReplySkeleton(CORRECTION.replace(/Now:.*$/, ""))[0]?.message.includes("replies/"));
ok("a plain short reply is never noted", checkReplySkeleton("Done. The suite passes.").length === 0);

console.log("=== the kinds from welcome to handover");
const WELCOME = "# 👋 Picking up where we left off, Dhruv: 042 · your review\n\n- Picked up the review. Model and pins match.\n- The build is live.\n- Next: your review.\n\nAfternoon, Dhruv.";
const READY = "### ✅ The showcase is ready for your review: http://127.0.0.1:9449\n- In it: all pages.\n- Not yet: the labels.\n- Look first at: Site.";
const CLOSING = "### ✅ Atelier's labels and filters are in\n\n#### 📦 What landed\nEvery type uses Atelier's words.\n\n#### 🔭 What's next\nNothing for you.";
const HANDOVER = "```\ncontinue:     the review\nmodel:        claude-opus-5-5\nread first:   notes\npins:         a at sha\nstate:        build\nlive now:     :9449\ndone when:    reviewed\ndo not touch: shots\nopen:         none\n```";
ok("a welcome", replyKindOf(WELCOME) === "welcome" && checkReplySkeleton(WELCOME).length === 0);
ok("a ready is a closing moment that is also a ready", replyKindsOf(READY).includes("ready") && checkReplySkeleton(READY).length === 0);
ok("a closing moment", replyKindOf(CLOSING) === "closing" && checkReplySkeleton(CLOSING).length === 0);
ok("a handover", replyKindOf(HANDOVER) === "handover" && checkReplySkeleton(HANDOVER).length === 0);
ok("a ready with no Look first at is told", checkReplySkeleton(READY.replace("- Look first at: Site.", ""))[0]?.message.includes("Look first at"));
ok("the four kinds the prompt names keep every section optional, so a reply is never noted for them", checkReplySkeleton("Plain version first.\n\nFor example, the search reads seven months.").length === 0);

console.log("=== a mixed reply takes both skeletons, the state first and the question last");
const MIX = SUGGESTION + "\n\n" + QUESTION;
ok("a status then a question is both, in that order, and passes", replyKindsOf(MIX).includes("suggestion") && replyKindsOf(MIX).at(-1) === "question" && checkReplySkeleton(MIX).length === 0, replyKindsOf(MIX).join());
ok("a question before the state is told", checkReplySkeleton(QUESTION + "\n\n" + SUGGESTION)[0]?.message.includes("question last"));
ok("a mixed reply is noted for the part its second kind leaves out", checkReplySkeleton(PROPOSAL + "\n\n" + SUGGESTION.replace("**If unanswered:** nothing runs.", ""))[0]?.message.includes("if unanswered"));

console.log("=== the prompt names the ask and the kind of reply");
for (const [ask, prompt, kind] of [["an approval", "all approved", "a closing"], ["a go", "lets go", "a go"], ["a review point", "1. the menu is too wide", "a review point"], ["a request to explain", "explain how the slots work", "an explanation"], ["a discussion", "share a proposal for the data units", "a proposal"], ["a question", "does the dataset support search?", "an answer"], ["a change", "fix the label on the card", "a closing"], ["a direction", "I want the data folder shown like docs, one site for each repository", "a direction"]])
  ok(`${ask}: the line names it and its reply kind`, askLineOf(prompt).includes(`is ${ask}`) && askLineOf(prompt).includes(kind), askLineOf(prompt));
ok("an ask it cannot tell has no line", askLineOf("ok then") === "");
for (const prompt of ["share a proposal for the data units", "make a plan for the chat blocks", "i think planning should be better, should we verify thinking"])
  ok(`[RULE.DEVEX.FUNCTION.149] "${prompt}" names the six questions`, askLineOf(prompt).includes("understood, read enough, alternatives, reach, holes, unknown"), askLineOf(prompt));
ok("[RULE.DEVEX.FUNCTION.149] a plain question names none", !askLineOf("does the dataset support search?").includes("holes"));
for (const [prompt, ask] of [["okay u can delete and what does remote folder holds in module", "an approval and a question"], ["yes remote was the separate dist entry correct?", "an approval and a question"],
  ["is tree or checklist is right format", "a question"], ["also are u doing things at max speed?", "a question"], ["okay u can delete", "an approval"], ["yes", "an approval"]])
  ok(`[RULE.DEVEX.AGENT.225] "${prompt}" is ${ask}`, askLineOf(prompt).includes(`is ${ask}:`), askLineOf(prompt));

console.log("=== a reply that ends waiting says what runs and when");
ok("[RULE.DEVEX.AGENT.227] a last line that waits with no run and no time is told", checkWaitingEnd("Landed the book.\nWaiting for it to finish.")[0]?.message.includes("what runs or when you will hear"));
ok("a last line that names the run and the time passes", checkWaitingEnd("Landed.\nThe full suite runs, about 10 minutes; I report here when it ends.").length === 0 && checkWaitingEnd("The build is running and I will report at 14:30.").length === 0);
ok("a reply that does not wait is left alone", checkWaitingEnd("Landed and proved.").length === 0);

console.log("=== a resumed window is told from a first time one");
ok("a pasted handover block resumes", resumeOf(HANDOVER.replace(/```/g, ""))?.block === true && askLineOf(HANDOVER.replace(/```/g, "")).includes("skip the first-time orientation"));
ok("naming a handover resumes", resumeOf("continue the 042 handover")?.named === true && resumeOf("fix the label") === null);

console.log("=== questions in batches of three, short and full, and links as a block");
const SHORT = "#### Q283 · Restore the description line in the switcher?\n\n- **Where:** the place switcher: each entry showed a line under its name. Removed 12-26, after you asked \"why showing description?\"\n- **A ★** keep it removed: names only, so the menu stays short. Recommended, because you asked why it showed.\n- **B** bring it back: each entry shows its description again.\n- **If unanswered:** it stays removed.";
const four = ["Q1", "Q2", "Q3", "Q4"].map((q) => `**${q} · a question**\n**Why:** it blocks.\n**What:** today.\n\n| Option | What it does | What it costs |`).join("\n\n");
ok("[RULE.DEVEX.AGENT.229] a reply that raises four cards is told to raise three", checkCardBatch(four)[0]?.message.includes("at most 3"));
ok("three cards pass", checkCardBatch(four.split("\n\n").slice(0, 3).join("\n\n")).length === 0);
ok("a card in its short line is a card, and not a whole one", cardsShown(SHORT)[0]?.number === "Q283" && cardsShown(SHORT)[0]?.whole === false && cardsShown(QUESTION)[0]?.whole === true);
ok("a card shown whole before and whole again is told to be short", checkCardRepeat("#### Q281 · which way?\n\n**Why:** a.\n\n| Option | What it does | What it costs |\n| --- | --- | --- |\n| A ★ | x | y |\n\n**→ Recommended:** A.", (n) => n === "Q281")[0]?.message.includes("Show it short"));
ok("a card not shown before passes, and the short line passes", checkCardRepeat(QUESTION, () => false).length === 0 && checkCardRepeat(SHORT, () => true).length === 0);
ok("a whole short card passes", checkShortCard(SHORT).length === 0);
ok("a short card with no Where is told", checkShortCard(SHORT.replace(/- \*\*Where:\*\*.*\n/, "")).length === 1);
ok("a short card with an option that has no effect is told", checkShortCard(SHORT.replace("keep it removed: names only, so the menu stays short. Recommended, because you asked why it showed.", "keep")).length === 1);
ok("a short card with no unanswered line is told", checkShortCard(SHORT.replace("- **If unanswered:** it stays removed.", ""))[0]?.message.includes("unanswered"));
ok("a whole card is not a short one", checkShortCard(QUESTION).length === 0);
const READYTABLE = "### ✅ The showcase is ready for your review\n\nShowcase build of 12-26 15:10\n\n| What to look at | Where |\n| --- | --- |\n| 1 · The Dashboard: its rail sections. Try Tablet and Phone. | http://127.0.0.1:9449/?path=/story/dashboard |\n| 2 · Help, in full screen. | http://127.0.0.1:9449/?path=/story/help |\n\nNot yet: the next build.";
ok("[RULE.DEVEX.AGENT.230] a ready table with its build line and full addresses last passes", checkLinksBlock(READYTABLE).length === 0);
ok("a ready reply with no build line is told", checkLinksBlock(READYTABLE.replace("Showcase build of 12-26 15:10\n\n", ""))[0]?.message.includes("no build line"));
ok("an address with no protocol is told", checkLinksBlock(READYTABLE.replace("http://127.0.0.1:9449/?path=/story/help", "127.0.0.1:9449/?path=/story/help"))[0]?.message.includes("not a full address"));
ok("a link in a column but the last is told", checkLinksBlock("| Where | What |\n| --- | --- |\n| http://127.0.0.1:9449/a | the dashboard |")[0]?.message.includes("column but the last"));
ok("a reply that is not a ready one and has no such table is left alone", checkLinksBlock("See http://a.example/x and http://a.example/y").length === 0);
const STARRED = "### Needs you\n\n#### Q9 · which way?\n\n| Option | What it does | What it costs |\n| --- | --- | --- |\n| A ★ | one | a build |\n| B | two | a delay |\n\n**→ Recommended:** A, because one shape serves both.";
ok("[RULE.DEVEX.AGENT.233] a card with one starred row passes", checkCardStar(STARRED).length === 0);
ok("a card that recommends and stars no row is told", checkCardStar(STARRED.replace("A ★", "A"))[0]?.message.includes("0 starred"));
ok("a card with two starred rows is told", checkCardStar(STARRED.replace("| B |", "| B ★ |"))[0]?.message.includes("2 starred"));

console.log("=== a title takes one icon from the set, and a celebration needs a passing proof");
ok("[RULE.DEVEX.AGENT.231] a title with an icon of the set and a passing proof passes", checkReplyTitle("### ✅ Labels are in\nbody", true).length === 0);
ok("a celebration icon with no passing proof is told", checkReplyTitle("### ✅ Labels are in", false)[0]?.message.includes("no passing proof"));
ok("two icons in one title are told", checkReplyTitle("### 💡 🤝 An idea", true)[0]?.message.includes("2 icons"));
ok("an icon outside the set is told", checkReplyTitle("### 🎉 Done", true)[0]?.message.includes("no icon of the set"));
ok("a title with no icon, and body text with icons, are left alone", checkReplyTitle("### Needs you\n#### Q1 · which way?\nI ⏳ wait ✅", false).length === 0);

console.log("=== a reply renders on a web page as it is");
ok("[RULE.DEVEX.AGENT.232] a reply of simple blocks passes", checkRenderable("### ✅ Landed\n\n- one **bold** and `code`\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n\n```diff\n+ a/b.ts   new\n```\n\n```shell\nls\n```").length === 0);
ok("an HTML tag is told", checkRenderable("Some <br> words")[0]?.message.includes("HTML tag"));
ok("a bash fence is told to be shell", checkRenderable("```bash\nls\n```")[0]?.message.includes("use `shell`"));
ok("a fence language the code view knows passes", checkRenderable("```ts\nlet a = 1\n```\n```tree\na/\n```\n```markdown\n# x\n```").length === 0);
ok("an &nbsp; spacer line passes, and a line holding only a literal U+00A0 is told", checkRenderable("one\n\n&nbsp;\n\ntwo").length === 0 && checkRenderable("one\n\u00a0\ntwo")[0]?.message.includes("U+00A0"));
ok("an angle placeholder in a code span or a fence is not a tag", checkRenderable("Use `<div>` in a fence:\n```text\n<div>\n```").length === 0);

console.log("=== a long reply separates its sections");
const LONG = Array.from({ length: 14 }, (_, i) => `line ${i} of a long reply`).join("\n");
ok("a long reply with no heading, rule or spacer is told", checkSpacing(LONG)[0]?.message.includes("14 lines"));
ok("a heading, a rule or a literal spacer line clears it", checkSpacing("## Part\n" + LONG).length === 0 && checkSpacing(LONG + "\n---\nmore").length === 0 && checkSpacing(LONG + "\n\n&nbsp;\n\nmore").length === 0);
ok("a short reply is left alone", checkSpacing("one\ntwo\nthree").length === 0);

console.log("=== a single line break is never relied on");
ok("[RULE.DEVEX.AGENT.234] two bold-label lines in one paragraph are told", checkJoinedLines("**Why:** it blocks.\n**What:** today.")[0]?.message.includes("Markdown joins"));
ok("each label as its own paragraph passes", checkJoinedLines("**Why:** it blocks.\n\n**What:** today.").length === 0);
ok("steps and checks run together are told, and as list items pass", checkJoinedLines("☐ one\n☒ two").length === 1 && checkJoinedLines("- ☐ one\n- ☒ two").length === 0);
ok("a table, a heading and a fence are left alone", checkJoinedLines("| **a** | b |\n| **c** | d |\n\n```text\n**x**\n**y**\n```").length === 0);
ok("a single label line with prose under it passes", checkJoinedLines("**Views:** INFRA and ARCHITECT spoke.\nThe choice decides how hosts serve data.").length === 0);

console.log("=== words are Markdown, and only code is fenced");
ok("[RULE.DEVEX.AGENT.235] a short card as Markdown passes, and fenced is told", checkProseInFence(SHORT).length === 0 && checkProseInFence("```\n" + SHORT + "\n```")[0]?.message.includes("a short card"));
ok("a status in a fence is told", checkProseInFence("```\nDone      a\nRunning   b\nNeeds you nothing\n```")[0]?.message.includes("a status"));
ok("review links in a fence are told", checkProseInFence("```\n| What to look at | Where |\n| --- | --- |\n```")[0]?.message.includes("review links"));
ok("code, a tree and the handover block stay fenced without a note", checkProseInFence("```ts\nlet a = 1\n```\n```diff\n+ a/b.ts   new\n```\n```\ncontinue:     x\nmodel:        y\n```").length === 0);
const FLAT = "```\n042 now\n├── ✅ standards against the commands   ten of twelve settled\n├── ⏳ Support's last fixes             holds the release\n└── ⏳ cloud settings fault             holds nothing\n```";
ok("[RULE.DEVEX.AGENT.260] a one-level tree of states is told it is a checklist", checkProseInFence(FLAT)[0]?.message.includes("checklist"));
ok("a nested tree with states, a folder tree and a checklist are left alone", checkProseInFence("```\n042\n├── ✅ book\n│   └── ⏳ chapter\n└── ⏳ guides\n```").length === 0
  && checkProseInFence("```tree\nsrc/\n├── index.ts\n└── remote/\n```").length === 0 && checkProseInFence("- ✅ **Book**: done.\n- ⏳ **Guides**: running.").length === 0);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
