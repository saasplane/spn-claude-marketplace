---
name: content
description: Write a product's words for the people outside the team - site copy, help articles, guides and the changelog - each from what the product does today and in the words of its reader. Use when a page of a website needs its copy, when a feature ships and its help, guide or changelog entry is owed, or when content that exists is to be brought up to date. Not for the layout of a page (spn-surface's design skill), not for a business document (the document skill), and not for a repository's own docs (spn-devex).
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "2f05ff25"
      },
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/05-journeys.md",
        "seen": "f907771b"
      },
      {
        "path": "spn-foundation/docs/02-constructs/02-support/02-data/04-datasets.md",
        "seen": "5f59e5db"
      }
    ]
  }
}
-->

# content — the words a visitor, a user or a builder reads

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** Then wear the lenses for the kind (`refs/devex/agent/lenses/`, spn-devex): `MARKETING` and `VOICE` for site copy, `SUPPORT` and `VOICE` for help, `PARTNER` and `VOICE` for a guide a builder follows, `PRODUCT` and `VOICE` for the changelog.

**Every sentence is true of the product today.** Read the behaviour, the contract or the running screen before you write about it. A thing not shipped is not written as shipped, and a figure, a customer or a claim with no dated source is not written at all.

## Pick the kind by what the reader came for

| Kind | The reader | It answers | Its shape |
| --- | --- | --- | --- |
| Site copy | a visitor deciding whether to care | what is this, is it for me, why this one | one message a section; the outcome first, then its proof |
| Help | a user in the middle of a task | how do I do this, why did that happen | one task an article: what you need, the steps, what you see at the end, what to do when it fails |
| Guide | a builder or an admin with a goal | how do I get this whole thing working | the goal, what must be there first, the steps in order with what each one prints, how to check it |
| Changelog | someone who uses it already | what changed for me, and must I act | one entry a change in the reader's words: what you can do now, what changed, and the move where it breaks |

## What you do

1. **Name the reader, the kind and the one thing they leave with.** Two readers are two pages.
2. **Read what is there.** The page or article that owns the subject is brought up to date; a second one beside it is never written.
3. **Collect the facts**, each with where you read it: the behaviour row, the contract, the screen as it runs, the offer for a price or a plan. What you cannot read you ask.
4. **Write in the reader's words.** Plain and short, the outcome before the mechanism, one idea a sentence, the product's own names for its screens and buttons exactly as they show. No code name, no internal word, no history of how it came to be.
5. **Keep a page the developer has seen in its order.** Copy is improved inside its section. A section is added, removed or moved only on their word.
6. **Write it where it lives.** Help, guides, the changelog and a site's pages are records of the repository's datasets, written with `spnutils data record add|update`, the text as `@<file>`, from the template of the kind; a web app's copy is in its page's own content file. End with `spnutils data validate <code>`.
7. **Read it as the reader.** Follow the steps of a help article or a guide on the running product. Then the lens that did not write it reads it once.

## Done when

The reader's one question is answered on the page, each step was followed on the running product, each claim has its source, and `data validate` is clean.

## Never

- **Never promise.** No roadmap, no "soon", no superlative the page does not prove.
- **Never name a past organization or product, or copy a reference's words.**
- **Never write a release's code changes as its changelog.** The reader is told what they can do.
- **Never publish.** Content ships with the change it describes, through the `deliver` skill of spn-devex.
