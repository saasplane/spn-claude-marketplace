<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/constructs/construct-template.md",
        "section": null,
        "seen": "1568b9c7"
      }
    ]
  },
  "agentInstructions": "Before writing. Read what was decided about the thing, its contract, the code if it exists, and the pages of its neighbours. List every part the contract holds, every state it can be in, and every question somebody has asked about it. Each one lands on this page or on another, or is left out for a reason.\n\nWho reads it. A builder of any kind, on the team or at a partner: an engineer, a product manager, a designer, somebody in operations or security. They were not there when it was decided. They need this one thing for the work in front of them. They read Overview to know why it exists, Terms and Model to be able to talk about it, and then only the part they build on. A product person often stops after Model. Write you, in plain words, and explain a word of our own where it first appears. Never write a rule's number in a sentence.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nOverview. Why the thing exists, as an argument. What went wrong without it, in the reader's own terms and before any word of ours is used to solve it. Then what changes because it exists, and what the reader should believe by the end. Do not describe its shape here. Too thin: an invitation lets a lead invite a teacher. Right: a lead who adds a teacher outright puts somebody's name on a public page without asking them. So a teacher is never added, only invited, and joins by saying yes.\n\nTerms. The words this page gives a meaning to, in the order a newcomer meets them. Three columns: the word, the contract's own name for it, and one plain sentence. A word every engineer knows is not here. A word another page owns is linked from Boundary and not explained twice.\n\nModel. The whole shape before any piece of it: what it is made of, how the pieces relate, and the states it goes through with what moves it on. Begin in sentences. Add a drawing where seeing is quicker than reading, such as states that turn into each other. Show the contract where the reader builds on it, with a sentence on what is not obvious. Describe here and do not argue.\n\nParts. One ### for each piece the Model named, with the same name and in the order a reader needs them. For each: what it is, why it is there, what is allowed and refused, and what happens at the edges. Too thin: an invitation expires. Right: an invitation ends seven days after it was sent, at the end of that day in the school's own time. The teacher's link then says who invited them and offers to ask again; the lead sees it under Expired. Nothing is deleted, so a new invitation keeps the history. Explain a part whole unless another page does, and then name that page and link it. A part that grows is a longer part; if a reader would come to it on its own, it is a page of its own.\n\nBoundary. After the parts, in sentences: what this page does not answer, where that is answered, and when you would go there.\n\nBinds. The rules that hold this thing, one row each: the rule, what it decides, and how strongly. Only rules that exist, named and not told again. Close with the one command a partner can run to see the thing work, where there is one.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the thing's own name, in full. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. The head also names the pages to read before this one, and who the page is for. Do not repeat any of them under the first heading.\n\nBefore saving. Take the first real task somebody would bring to this page, and follow it from Model to the part. Then check every name against the contract, letter by letter. Leave no placeholder.",
  "page": {
    "id": "template-construct",
    "title": "Construct page",
    "description": "Use it for the page that says what one thing is: its words, its shape, its parts and where it ends.",
    "keywords": [
      "construct",
      "model",
      "terms",
      "parts",
      "boundary"
    ]
  }
}
-->

## Overview

{What went wrong without it, in the reader's own terms}

{What changes because it exists, and what the reader should believe by the end}

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| {Word} | `{ContractTerm}` | {one plain sentence} |

## Model

{What it is made of, how the pieces relate, and the states it goes through}

{A drawing, or the contract, where it shows this better than words}

## Parts

### {Part, named as the Model named it}

{What it is, why it is there, what is allowed and refused, and what happens at the edges}

## Boundary

{What this page does not answer, where that is answered, and when you go there}

## Binds

| Rule | What it decides | Weight |
| --- | --- | --- |
| `{rule}` | {what it decides} | {MUST or GUIDE} |

Try it: `{one command a partner can run}`
