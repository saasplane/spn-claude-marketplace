<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/03-people.md",
        "seen": "d43f143d"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/03-people/",
        "seen": "ce40a784"
      }
    ]
  }
}
-->

# People — who a product serves, and who decides each area

Write or check a people page. Say who the product is for, and the page, the flow and the goal each get an easy question: does this help that person do their job?

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Industry | — | the field a product works in |
| Audience | — | a kind of person the product serves |
| Job | — | what an audience comes to the product to get done |
| Persona | `SPDSTOrganizationPersona`, `SPDSTOrganizationProductPersona` | a role the organization's sites serve, or one of a product's end users; a record of the organization's public dataset |
| Lens | — | a viewpoint the agent reviews work from; never a persona |
| Area | — | a part of the work with its own deciders, such as `PRODUCT` or `ENGINEERING` |
| Function | `SPOrgFunction` | a node of the function tree in `data/<org>-workspace/records/functions.json`, with the people seated on it |
| Decider | — | a person, named by GitHub login, seated on a function (or on a product's own seat for it), who decides that function's area |
| Team | `SPOrgTeam` | a named group of people in `data/<org>-workspace/records/teams.json`, reporting to one function |

## The people a product serves

**A product names its industry, each audience it serves, and the job each audience comes to do** (`RULE.SUPPORT.PRODUCT.007` · MUST · skill:spn-product/brief). Say who sells to whom where an audience is a buyer rather than a user. These pages shape the purpose pages and brief the lenses that review the work.

### Personas, at two levels

A product's end-user roles are its **personas**, and each is a record of the organization's public dataset. `ORGANIZATION_PRODUCT_PERSONA` holds the roles of one product, and `ORGANIZATION_PERSONA` holds who the organization's own sites and documents serve. A behavior's `Who`, a requirement, a journey and a page's `personaCodes` name the personas of their own level, and a repository's People table is a `::dataset` block filtered to the repository's own personas, never typed by hand. The organization's real people stay private, in the workspace dataset, and a persona never names one. Write the persona records through `spnutils data record add` and end a hand edit with `spnutils data dataset check`.

## The people who decide

**The workspace repository's organization model seats the deciders, each by GitHub login, on the function each area belongs to, and a card reads its decider from there, as `RULE.DEVEX.TEAM.008` says** (`RULE.SUPPORT.PRODUCT.008` · MUST · skill:spn-product/brief). `functions.json` is one tree of functions under LEADERSHIP, each listing the people seated on it; a decider is found by climbing from the function toward LEADERSHIP. Nobody guesses who to ask.

**A decision is added to its register in the workspace repository by pull request** (`RULE.SUPPORT.PRODUCT.009` · MUST · skill:spn-product/review).

A person drawn on a page is an `SPPerson`: a display name, an avatar or a colour behind initials, and a website if they have one.

not decided yet: which areas a new workspace starts with beyond the ones the Team area names.

## The people are one list for the organization

The workspace repository keeps one list of people, in `01-purpose/03-people.md`, and a code repository names only people from that list. A person described twice is described two ways. With one list, every promise made to a person is found from that person, and the check refuses a name the list does not hold. The list is one table with a Kind column (`AUDIENCE`, `ROLE`, `PERSON`, `SYSTEM`) and a Group column; a `Who` cell of a behaviour row resolves only to a `ROLE`, `PERSON` or `SYSTEM` row, never to an `AUDIENCE`, and one name is one row.

## Where it stops

It does not say what each person does on the team (the Team area's roles) nor what each audience's pages look like (`journeys.md`).
