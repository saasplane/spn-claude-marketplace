<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/03-people.md",
        "seen": "3a14c8ea"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/03-people/",
        "seen": "cac38096"
      }
    ]
  }
}
-->

# People — who a product serves, and who decides each area

Write or check a people page. Say who the product is for, and the page, the flow and the goal each get an easy question: does this help that person do their job? The page holds the people a product serves and the ones who decide, and it also holds the place each person, team and product has in the organization, because a report and a dashboard each read from that place.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Industry | — | the field a product works in |
| Audience | — | a kind of person the product serves |
| Job | — | what an audience comes to the product to get done |
| Persona | `SPDSTOrganizationPersona`, `SPDSTOrganizationProductPersona` | a role the organization's sites serve, or one of a product's end users; a record of the organization's public dataset |
| Lens | — | a viewpoint the agent reviews work from; never a persona |
| Area | — | a part of the work with its own deciders, such as `PRODUCT` or `ENGINEERING` |
| Function | `SPOrgFunction` | a node of the function tree in `data/datasets/<org>-org/records/workspace-function.json`, with the people seated on it |
| Decider | — | a person, named by GitHub login, seated on a function (or on a product's own seat for it), who decides that function's area |
| Organization tree | — | the tree of who: the organization, its functions, its teams, and the people seated on them |
| Work tree | — | the tree of what: the organization, its products, the repositories that build each, and the parts of a repository |
| Team | `SPOrgTeam` | a named group of people in `data/datasets/<org>-org/records/workspace-team.json`, reporting to one function |
| Part | — | a module, or a path where there is no module, that one team owns inside a repository two teams share |
| Goal | — | what a product or function aims for in a period: what it is after, how it is measured and what became of it |
| Standards bar | — | the level the organization sets for one report family, one set for every repository |
| Code | — | the short name of a function, team, product, repository or measure, which never changes while its display name may |

## The people a product serves

**A product names its industry, each audience it serves, and the job each audience comes to do** (`RULE.SUPPORT.PRODUCT.007` · MUST · skill:spn-product/brief). Say who sells to whom where an audience is a buyer rather than a user. These pages shape the purpose pages and brief the lenses that review the work.

### The sections of a people page

A people page reads *Overview*, *Audiences* and *Actors*, and its *Actors* table is a `::dataset` block over the repository's own persona records. *Audiences* holds *Contributors*, *Consumers*, *Out of scope* and *Start here*, and *Actors* holds the one table of people and systems that every promise names. A person is named as a role in Title Case, such as *System Administrator*, and a promise's `Who` cell holds that name exactly as the table spells it.

### Personas, at two levels

A product's end-user roles are its **personas**, and each is a record of the organization's public dataset. `ORGANIZATION_PRODUCT_PERSONA` holds the roles of one product, and `ORGANIZATION_PERSONA` holds who the organization's own sites and documents serve. A behavior's `Who`, a requirement, a journey and a page's `personaIds` on any site (docs, guides, help, blog, changelog or custom) name the personas of their own level. A repository's People page draws them as a `::dataset` block filtered to the repository's own personas, never as a table typed by hand, and a page's `For` fact names them too. The organization's real people stay private, in the workspace dataset, and a persona never names one. Write the persona records through `spnutils data record add` and end a hand edit with `spnutils data validate`.

## The people who decide

**The workspace repository's organization model seats the deciders, each by GitHub login, on the function each area belongs to, and a card reads its decider from there, as `RULE.DEVEX.TEAM.008` says** (`RULE.SUPPORT.PRODUCT.008` · MUST · skill:spn-product/brief). `workspace-function.json` is one tree of functions under LEADERSHIP, each listing the people seated on it; a decider is found by climbing from the function toward LEADERSHIP. Nobody guesses who to ask.

**A decision is added to its register in the workspace repository by pull request** (`RULE.SUPPORT.PRODUCT.009` · MUST · skill:spn-product/review).

A product's record in `data/datasets/<org>-org/records/workspace-product.json` may seat people of its own. Who decides a function for a product is found by climbing from the function toward LEADERSHIP, at each step the product's seat first and then the organization's.

### The two trees

The **organization tree** says who: the organization (its own record, `records/organization.json` of the public `data/datasets/<org>-company/` dataset), under it the functions, under a function its teams (each names the function it reports to as `under`), and under a team the people seated on it. The **work tree** says what: the organization holds its products, a product holds the repositories that build it, and a repository may hold parts. **Ownership joins the two**: a team owns a repository, the product's repository row names the team, and a part names another team only where one repository is split between teams. A repository's team owns every part no part row names.

Three rules hold across both trees. **Down:** the catalogue and the standards bars are set at the organization, in one file named `bars`; every repository is graded against that one set, and a product holds no bar of its own. **Up:** figures roll up the trees, and a decider is found by climbing the organization tree. **A dashboard is one node, and its children are its splits:** a split with one value is not drawn, and a single child folds into its parent. Some things are worked out and never typed: whether a team's repository is dedicated or shared, the products a team serves, the products a repository serves (those that install it, at the commit each installs), the deciders, and whether a reading is stale or flagged.

**A repository belongs to the product that builds it, and any other product uses it by installing it** (`RULE.SUPPORT.PRODUCT.036` · MUST · skill:spn-product/shape). A repository is never listed under a second product.

**A team, a function and a domain are separate things, and none stands in for another** (`RULE.SUPPORT.PRODUCT.037` · MUST · skill:spn-product/shape). A function is a discipline in the function tree; a team is a group of people that reports to one function through `under`, and one with no `under` reports to the organization; a domain is a boundary of the product's work, drawn in its concept.

**No measure, tile or dashboard is split by person, with one exception on a team's dashboard** (`RULE.SUPPORT.PRODUCT.038` · MUST · skill:spn-product/review). A measure is read for a node, and a list of a team's people shows no figure beside a name. The exception is the *By member* card of a team dashboard's Work section, which cuts that team's hours, tokens and cost by member.

### What the workspace records

The organization model is the records of the workspace repository's `data/datasets/<org>-org/` dataset. `workspace-person.json` gives each person an `id` that never changes beside the GitHub `login`; `workspace-function.json` is the function tree; each team in `workspace-team.json` may name `under`; a repository record in `workspace-repo.json` may list `parts`, each a module or path with its team. A goal is one record of the `WORKSPACE_GOAL` type: the node it belongs to (a product, a function or a team), its team, its `functionId` (the function that answers for it), the period and the date it is by, a title, the why, its KPIs each with a target, what would prove it wrong, its status (DRAFT, ACTIVE, MET, MISSED or DROPPED) and its result. The standards bars live in the organization's `data/company/bars.data.json`, one share from 0 to 1 for each of COVERAGE, TESTS, AUDIT, CODE and DOCS (defaults 0.9, 0.8, 1.0, 0.95 and 0.9); a bar not set is drawn as "No bar set", never as a failure. Each catalogue measure has a `version`, and a changed definition is a new version, so a reading made under an old one still resolves.

### Codes and time

**A code is never renamed and never reused, and a reading counts toward the structure as it stood on the reading's day** (`RULE.SUPPORT.PRODUCT.039` · MUST · skill:spn-devex/check). The codes are those of functions, teams, products, repositories and measures, and a person's `key`; a name changes freely, and a check refuses a code that was removed and later given to something else. A structural change may carry `since` where the real date differs from the commit that records it, and a run records the commit of the company data it was measured against.

### A person's face

A person drawn on a page is an `SPPerson`: a display name, an avatar or a colour behind initials, and a website if they have one.

not decided yet: which areas a new workspace starts with beyond the ones the Team area names.

## The people are one list for the organization

The workspace repository keeps one list of people, in `01-purpose/03-who.md`, and a code repository names only people from that list. A person described twice is described two ways. With one list, every promise made to a person is found from that person, and the check refuses a name the list does not hold. The list is one table with a Kind column (`CUSTOMER`, `BUILDER`, `ROLE`, `PERSON`, `SYSTEM`) and a Group column; a `Who` cell of a behaviour row resolves only to a `ROLE`, `PERSON` or `SYSTEM` row, never to a `CUSTOMER` or `BUILDER`, and one name is one row.

## Where it stops

It does not say what each person does on the team (the Team area's roles) nor what each audience's pages look like (`journeys.md`).
