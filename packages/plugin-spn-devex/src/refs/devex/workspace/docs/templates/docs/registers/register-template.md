<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/registers/register-template.md",
        "section": null,
        "seen": "d9a075b9"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the register from top to bottom, so you change the row that already covers the subject and do not add a second. Read the page the decision touches: if the page itself can say it, it belongs there and not here. What stays is a choice weighed against another, one that was turned round, and a place where the documents and the code disagree.\n\nWho reads it. An architect or a developer who has found something surprising and asks whether it was meant. They search for the subject, read one row and leave. Later readers know nothing of the discussion. A row must say what is true now, with no story.\n\nOverview. What this register governs, and what is put in it. One paragraph.\n\nOpen questions first. Each in a section of its own, headed with the number it will keep: what the question is and why it matters, the real options with what each costs, and the one proposed with its reason. When it is decided it becomes a row, and the discussion goes.\n\nThe rows. One ## for each place, in the order the places have in the documents, and none for a place with no rows. Decision: the ruling alone, in bold, one to a row, in the present. Why: the reason it was needed, in a sentence. Date: the month. Too thin: use seven days for invitations. Right: an invitation ends seven days after it was sent, and no school can change that; why, a link that lives for ever is a door left open, and a setting would leave support to explain a different answer to each school.\n\nWhen a decision changes, change its row. When one is no longer needed, take the row out. A number is never given to anything else.\n\nParked last. Something decided against for now, with what would open it again.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is the register and what it governs. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Read each row without the others. Is it clear what one may and may not do? Leave no placeholder.",
  "page": {
    "id": "template-register",
    "title": "Register",
    "description": "Use it for the list of decisions that bind a repository and cannot be read from any other page.",
    "keywords": [
      "register",
      "decisions",
      "ruling",
      "why"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/09-registers.md § Decisions register layout · § Writing a row · § What the pocket holds
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

{What this register governs, and what is put in it}

## {PLACE}

| # | Decision | Why | Date |
| --- | --- | --- | --- |
| {number} | **{The ruling: what is now true}** | {the reason it was needed} | {year and month} |
