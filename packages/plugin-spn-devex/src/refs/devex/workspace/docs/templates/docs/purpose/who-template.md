<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/purpose/who-template.md",
        "section": null,
        "seen": "b0160aac"
      }
    ]
  },
  "template": {
    "pages": [
      "DOCS_SEAT_PURPOSE"
    ],
    "file": "03-who.md",
    "head": "TOPIC",
    "rail": false,
    "sections": [
      {
        "heading": "Overview",
        "required": true,
        "note": "The two sides and their actors, in a short paragraph. Block: figure (map) of the two sides and their actors."
      },
      {
        "heading": "Customers",
        "required": true,
        "note": "Whoever uses what it makes, an organization or a person, and their actors. Block: dataset block of the customer personas and their actors."
      },
      {
        "heading": "Builders",
        "required": true,
        "note": "Whoever makes it, by function. Block: organization: tree of functions, teams and roles; product: dataset block of builder roles by function."
      },
      {
        "heading": "Out of scope",
        "required": false,
        "note": "Whom it is not for. Block: prose or a short list."
      }
    ]
  },
  "page": {
    "id": "story-who",
    "type": "PURPOSE_WHO",
    "title": "Who",
    "lenses": [
      "{{LENS}}"
    ],
    "status": "{{status}}",
    "description": "{{One sentence under the title: who it serves and who builds it.}}",
    "summary": "{{One optional paragraph: what the page says, why read on, how it runs.}}",
    "personaCodes": [
      "{{PERSONA_CODE}}"
    ],
    "keywords": []
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/02-document.md § The Purpose pages
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->
<!-- A PURPOSE PAGE: the Who page of docs/01-purpose/, written at the level named in the table below as a story for a reader deciding whether to build on what it makes. It opens on `## Overview`: no `# Title`, no lead paragraph, no For or Status line. The title is the one word and never carries the repository's name. Written at: Organization and Product; a repository does not write it and links up. The chapter's rules on headings and on saying each thing once apply. -->
<!-- COVERAGE: what each section holds at each level. Core sections are always written; optional ones are written once they are real, never invented. A dash means that level does not write the section. The agent checks coverage, never headings. Sub-sections are free inside any section.
     | Section | Core or optional | Block | Organization | Product | Repository |
     | --- | --- | --- | --- | --- | --- |
     | Overview | core | figure (map) of the two sides and their actors | the two sides across the company | the two sides of the product | — |
     | Customers | core | dataset block of the customer personas and their actors | the kinds of customer across the products | its customers, organizations or people, and their actors | — |
     | Builders | core | organization: tree of functions, teams and roles; product: dataset block of builder roles by function | the functions under Leadership, the teams and the roles, from the private workspace records | its team, and the roles it draws on by function, from the public persona records | — |
     | Out of scope | optional | prose or a short list | whom the company does not serve | whom the product is not for | — |
-->
<!-- COLLECT: read these before writing.
     | Read | Gives |
     | --- | --- |
     | docs/01-purpose/README.md | the order and the questions |
     | CONCEPT.md, the Who lead | the lead to expand, never to contradict |
     | the persona records of the page's level (ORGANIZATION_PERSONA, ORGANIZATION_PRODUCT_PERSONA) | what the page draws on |
-->

## Overview

{{The two sides and their actors, in a short paragraph.}}

## Customers

{{Whoever uses what it makes, an organization or a person, and their actors.}}

::dataset{source="dataset:{{repo}}/{{code}}/{{PERSONA_RECORD_TYPE}}" view=table columns=name,kind,group,about sort=group filter={{the customer personas}}}

## Builders

{{Whoever makes it, by function.}}

::dataset{source="dataset:{{repo}}/{{code}}/{{PERSONA_RECORD_TYPE}}" view=table columns=name,kind,group,about sort=group filter={{the builder personas}}}

## Out of scope

{{Whom it is not for.}}
