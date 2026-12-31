---
name: shape
description: Ideate stage - write a product's purpose, people, domains, journeys, requirements and goals as pages, a product's own in its lead repository and the organization's and the map of its products in the org's workspace repository, one agreed page at a time. Use when a product or a new part of one is being decided, when a requirement needs a new domain or a moved boundary, when a requirement needs to become planned rows, when the domain map begins from an idea, a reference or a migration, when the developer asks what the product is, who it serves or what its journeys are, or asks to prepare demo or sample data for their product.
---
<!-- spn:plugin
{
  "type": "SKILL",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/01-devex/03-agent/02-skills.md",
        "seen": "f49a4906"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/",
        "seen": "12893a81"
      }
    ]
  }
}
-->

# shape — write a product down before any code

**Read `refs/devex/workspace/workstream.md` (spn-devex) before acting.** Then read `refs/support/product/README.md` (this plugin) and the ref of the page you write: `purpose.md`, `people.md`, `domains.md`, `journeys.md`, `requirements.md`, `design.md`, `goals.md`, `ships.md`, `providers.md`, `offer.md`, `readings.md` and `documents.md`. The `ideate` skill hands the product parts here.

**An org holds its products, and each product is written as a set of pages, one for each kind of decision** (`RULE.SUPPORT.PRODUCT.001` · MUST · skill:spn-product/shape). A product's purpose lives in its lead repository, and the org's workspace repository holds the organization's purpose and a map of its products (`RULE.SUPPORT.PRODUCT.002` · MUST · skill:spn-product/shape). **Each decision is written at one page and every other page cites it** (`RULE.SUPPORT.PRODUCT.003` · MUST · skill:spn-product/shape).

## The order, one page at a time

**You do not draft every page and present them.** Each page is a gate: you write one, the person reviews it, and only then do you go on. Read the industry brief first (`brief`); if none exists, run `brief` before the first page.

1. **Purpose** — the words, the vision, the goals named, the outcomes (`purpose.md`; `brief` owns the research, you write what the partner agrees). Pick the template by the repository's level, read from its manifest and the product records, never asked: the lead repository of the first product starts from the starter README in `refs/devex/workspace/docs/templates/docs/purpose/starter-template.md` and grows the seven pages (README · Why · Vision · Who · What · How · Goals) from that folder's templates as each section becomes real; a part repository's README is Why, What and How and links up for the rest. When a second product arrives, lift what both share (Why's industry and belief, the Vision, the Who) into the workspace as the Organization set (`purpose.md` has the table).
2. **People** — the industry, each audience and its jobs, the deciders seated per function in the organization model (`people.md`).
3. **Domains** — the domain map: each domain, the records it owns and the doors between (`RULE.SUPPORT.PRODUCT.010` · MUST · skill:spn-product/shape). Start it from an idea, a reference read whole or a migration (`RULE.SUPPORT.PRODUCT.011` · MUST · skill:spn-product/shape); each record has one owning domain (`RULE.SUPPORT.PRODUCT.012` · MUST · skill:spn-product/shape).
4. **Journeys** — one journey for one audience naming its surfaces (`RULE.SUPPORT.PRODUCT.013` · MUST · skill:spn-product/shape); each step reaches a behaviour row (`RULE.SUPPORT.PRODUCT.014` · MUST · skill:spn-product/shape).
5. **Requirements** — the original words kept beside the planned rows they became (`RULE.SUPPORT.PRODUCT.015` · MUST · skill:spn-product/shape), and what counts as accepted, stated by the product (`RULE.SUPPORT.PRODUCT.016` · MUST · skill:spn-product/shape).
6. **Design** — a screen new or changed is designed first (`RULE.SUPPORT.PRODUCT.017` · MUST · skill:spn-product/shape) (`RULE.SUPPORT.PRODUCT.018` · MUST · skill:spn-product/shape); the drawing itself is the surface plugin's `design` skill.
7. **Goals** — each a goal, what the product aims for in a period, judged by KPIs named by Analytics' word, each with a direction, and a wrong-if, with a target only where a number is held (`RULE.SUPPORT.PRODUCT.020` · MUST · skill:spn-product/brief); written as records in the workspace's goals dataset, which the Goals page shows (`RULE.SUPPORT.PRODUCT.033` · MUST · skill:spn-product/shape). The full scorecard exists from day one as a blueprint (`RULE.SUPPORT.PRODUCT.045` · MUST · skill:spn-product/shape): every KPI carries a definition, a direction, an owner, the stage it becomes active (alpha, beta or open) and its source (`RULE.SUPPORT.PRODUCT.046` · MUST · skill:spn-product/shape), and one that is not active yet shows when and from where it starts, never an empty cell (`RULE.SUPPORT.PRODUCT.047` · MUST · skill:spn-product/shape).
8. **Offer** — who pays, which plans exist, what each includes and what each costs, written once as the product's commercial spine and read everywhere else (`RULE.SUPPORT.PRODUCT.049` · MUST · skill:spn-product/shape). SaaS Plane decides and records the business and never operates it (`RULE.SUPPORT.PRODUCT.048` · MUST · skill:spn-product/shape): no page claims a plan is billed, because Subscriptions is planned, not built. Propose plans and prices with the reason and the brief's dated sources; the developer or partner decides.
9. **Readings** — what comes back from the running product and its business: each reading names its source and the date it was read, and a figure with no source is never stated (`RULE.SUPPORT.PRODUCT.050` · MUST · skill:spn-product/review). A missed measure raises a question whose answer joins the decided ground, and each turn of work starts from what is decided (`RULE.SUPPORT.PRODUCT.051` · MUST · skill:spn-product/shape).
10. **Documents** — a business document is rendered from the offer and the readings, carries its date and names the source of each figure, and is drawn again when a source changes, never edited apart (`RULE.SUPPORT.PRODUCT.052` · MUST · skill:spn-product/shape). It never states revenue, traction, a customer name, an undated market size, a forecast, runway, a valuation, a competitor's figures or a legal or securities claim the pages and readings do not hold; where they lack the fact, leave it out and ask (`RULE.SUPPORT.PRODUCT.053` · MUST · skill:spn-product/review). The `document` skill renders it, from the same sources and under these two rules.
11. **Website and legal pages** — walk the founder's site pages and write the legal facts file the scaffold reads (the next section). It comes last, because the pages follow from the brief and the people, domains and journeys already agreed.

## A partner's own lists, and the data a screen shows

**A list the partner keeps for itself, such as suppliers, assets or members, is a CUSTOM record type** and not a module of its own. In the domains step, place each record by the one rule (`refs/support/data/records.md`, spn-apps): SYSTEM where the product's own code or promise depends on its fields, CUSTOM where only the partner knows the shape. Say which in the page, and that the partner's organization makes the type from its own dataset.

**Write each journey's demo scenario and its cast at shape, before any record.** A scenario is a happy path and one blocked or empty path, from the partner's own domain; the dataset is sized by the scenarios it plays and never by a row count (`RULE.SUPPORT.APPS.356` · MUST · skill:spn-devex/build). The cast and the scenarios are what the dataset steps below, and the Surface site's samples, are written from.

**Sample data for the partner is written in the partner's own domain, as a dataset with a timeline.** Set its `referenceDate`; write each story date as a `ref` stamp (`ref-24d`, `ref+2d@10:00`) and keep real days fixed; write history with a script; give every record its `id` and `isActive`; and finish with `spnutils data validate`. The dataset's form and commands are the Data refs' (`refs/support/data/datasets.md`, spn-apps).

## Preparing demo data

**"Prepare demo data" is this skill's work, and the records come from the partner's own domain** (`RULE.SUPPORT.APPS.356` · MUST · skill:spn-devex/build). The partner may be in any industry, so nothing is copied from a SaaS Plane or Atelier sample.

1. **Read first what is written:** the industry brief in the purpose part, the people page, each journey in the Behaviors pages, the contract's record types and any dataset under `data/datasets/`.
2. **Ask only for what is missing, in this order:** the business and its industry (with no brief, run the `brief` skill first); who uses the product, so each role has a login; the journeys the demo plays, each with its happy path and one blocked or empty path; and the timeline's `referenceDate`.
3. **Show the cast and the scenarios** as a short list, one line a scenario, and let the partner correct them before any record is written.
4. **Write the dataset** by the paragraphs above and `refs/support/data/datasets.md` (spn-apps): a named scenario layer for each story, names, amounts, places and dates the partner's customers would recognise, and every state the journeys show.
5. **Check it** with `spnutils data validate`, then say which journey each layer plays and which state has no record yet.

## The website and its legal pages

**A founder's site holds a fixed set of pages, and all of them are written before launch** (`RULE.SUPPORT.PRODUCT.042` · MUST · skill:spn-product/shape). Walk them one at a time, as every other page: home, product, pricing, about, contact, then the legal pages: Terms, Privacy, Cookies, Acceptable Use and Security, and a Data Processing Agreement where the product sells to businesses. A founder who runs it alone is named as a person and as the operator; never invent a company for the pages.

**The legal pages start from defaults written from the brief, by industry** (`RULE.SUPPORT.PRODUCT.043` · MUST · skill:spn-product/shape). Read three things from the industry brief and ask for any it does not hold:

| The brief says | The facts file holds | It picks |
| --- | --- | --- |
| what data the product handles: accounts and sign-in only, payments, health, children's, employment and recruiting, business records | `dataKinds`, in the brief's words | the clauses, the processors to list, the retention and breach-notice wording; a regulated kind adds a "counsel should confirm" note |
| where it is handled and stored | `regions`, the regions of the product's estate | the regions the Privacy page names |
| who buys it: individuals, or businesses | `buyers` (`INDIVIDUALS`, `BUSINESSES`) | a business buyer adds the Data Processing Agreement and a processor section |

**Write the facts to `docs/specs/brief/legal-facts.json`** in the product's lead repository, one JSON object the app scaffold reads. Its keys are `productName`, `entity`, `contactEmail`, `privacyEmail`, `securityEmail`, `governingLaw`, `court`, `industry`, `dataKinds`, `regions` and `buyers`. Keep it plain: a key the brief does not hold is left out, never filled with a guess, and the page then carries a named placeholder (`[GOVERNING LAW]`, `[ADDRESS]`) for it.

**A legal page is a default for counsel to review, and it invents no fact** (`RULE.SUPPORT.PRODUCT.044` · MUST · skill:spn-product/shape). Each page opens with a review note that it was written from the brief and is to be read by counsel before launch. Name every unknown to the person at the end of the step, a list of the placeholders still open, and say that a page holding one is refused when the site is published. The legal facts of the organization (its legal name, address and contacts) are read from the org's node (`RULE.SUPPORT.PRODUCT.006` · MUST · skill:spn-product/brief), never typed again.

## Where it is written

- In the workspace repository, from the starting files its scaffold wrote; never overwrite a file already there (`RULE.SUPPORT.PRODUCT.023` · MUST · skill:spn-product/shape). `ships.md` lists them.
- Work is tracked through the provider, GitHub first, and a page names no tracker's own words above that line (`RULE.SUPPORT.PRODUCT.026` · MUST · skill:spn-product/shape) (`RULE.SUPPORT.PRODUCT.027` · MUST · skill:spn-product/shape).
- Write docs through spn-devex's docs tooling; this plugin has no commands of its own.

## Never

- **Never decide for the partner.** Propose with the reason; a choice the book does not make is asked, and written as not decided yet until answered.
- **Never retype brand, legal or contact facts** (`RULE.SUPPORT.PRODUCT.006` · MUST · skill:spn-product/brief); read them from the org's node.
- **Never define a measure inside a goal** (`RULE.SUPPORT.PRODUCT.021` · MUST · skill:spn-product/brief).
- **Never call a page approved.** Approval is `review`'s, by the deciders the organization model seats for the function.
- **Never name a past organization or product**; describe its shape.

## The rules this step holds

<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->

- **A team answers who owns a repository, and GitHub access answers who may change it, and the two stay apart** (`RULE.DEVEX.TEAM.022` · MUST · skill:spn-product/shape)
- **Purpose is written at three levels, and a level exists only when it says something its parent does not** (`RULE.DEVEX.WORKSPACE.736` · MUST · skill:spn-product/shape)
- **Every page opens on Overview, and the sections after it are fixed for the page** (`RULE.DEVEX.WORKSPACE.737` · MUST · skill:spn-product/shape)
- **Each thing is said once, at the highest level that owns it, and lower levels link up** (`RULE.DEVEX.WORKSPACE.740` · MUST · skill:spn-product/shape)
- **A public page never links to a private one** (`RULE.DEVEX.WORKSPACE.743` · MUST · skill:spn-product/shape)
- **Goals are written only as workspace records, and Insights shows them** (`RULE.DEVEX.WORKSPACE.750` · MUST · skill:spn-product/shape)
- **An org holds its products, and each product is written as a set of pages, one for each kind of decision the Product domain names.** (`RULE.SUPPORT.PRODUCT.001` · MUST · skill:spn-product/shape)
- **A product's purpose lives in its lead repository, and the org's workspace repository holds the organization's purpose and a map of its products.** (`RULE.SUPPORT.PRODUCT.002` · MUST · skill:spn-product/shape)
- **Each decision is written at one page and every other page cites it rather than repeating it.** (`RULE.SUPPORT.PRODUCT.003` · MUST · skill:spn-product/shape)
- **A domain map names each domain of the product, the records each owns, and the doors between domains.** (`RULE.SUPPORT.PRODUCT.010` · MUST · skill:spn-product/shape)
- **A map may begin from an idea, a reference the team reads whole, or a migration of an existing system, and reads the same afterward.** (`RULE.SUPPORT.PRODUCT.011` · MUST · skill:spn-product/shape)
- **Each record has one owning domain, and every other domain reaches it through that domain's door.** (`RULE.SUPPORT.PRODUCT.012` · MUST · skill:spn-product/shape)
- **A journey is written once, for one audience, and names the surfaces it crosses.** (`RULE.SUPPORT.PRODUCT.013` · MUST · skill:spn-product/shape)
- **Each step of a journey reaches a behaviour row that code and tests carry by id.** (`RULE.SUPPORT.PRODUCT.014` · MUST · skill:spn-product/shape)
- **A requirement keeps the original words beside the planned rows it became.** (`RULE.SUPPORT.PRODUCT.015` · MUST · skill:spn-product/shape)
- **What counts as accepted is stated by the product before the build, and engineering decides how it is built.** (`RULE.SUPPORT.PRODUCT.016` · MUST · skill:spn-product/shape)
- **A design is either given by the team or drawn by the agent, in HTML or in Figma, and reads into the same tree either way.** (`RULE.SUPPORT.PRODUCT.017` · MUST · skill:spn-product/shape)
- **A new or changed screen is designed before it is built.** (`RULE.SUPPORT.PRODUCT.018` · MUST · skill:spn-product/shape)
- **A workspace repository starts from one fixed set of files written by the scaffold command, and the command never overwrites a file already there.** (`RULE.SUPPORT.PRODUCT.023` · MUST · skill:spn-product/shape)
- **Work is tracked through a provider. GitHub issues and projects come first, and any other tracker is added behind the same seat.** (`RULE.SUPPORT.PRODUCT.026` · MUST · skill:spn-product/shape)
- **A page names no tracker's own words above the provider line.** (`RULE.SUPPORT.PRODUCT.027` · MUST · skill:spn-product/shape)
- **Each kind of product page has one seat in the product's lead repository, and the workspace holds one Products domain with a construct page for each product.** (`RULE.SUPPORT.PRODUCT.029` · MUST · skill:spn-product/shape)
- **The workspace repository keeps one list of people, in `01-purpose/03-who.md`, and a code repository names only people from that list.** (`RULE.SUPPORT.PRODUCT.030` · MUST · skill:spn-product/shape)
- **A journey is written on the face of `03-behaviors/` in the workspace repository, and each of its steps links the promise it reaches.** (`RULE.SUPPORT.PRODUCT.031` · MUST · skill:spn-product/shape)
- **A requirement is a story of who can do what and sees what, and it is written as planned behaviour rows in `03-behaviors/<domain>/`, with Sees as its acceptance.** (`RULE.SUPPORT.PRODUCT.032` · MUST · skill:spn-product/shape)
- **A product's goals are records in the workspace's goals dataset, and its Goals page shows them in a part the docs build generates from those records, never retyped** (`RULE.SUPPORT.PRODUCT.033` · MUST · skill:spn-product/shape)
- **A goal is not graded, and a page holds no number in its prose** (`RULE.SUPPORT.PRODUCT.034` · MUST · skill:spn-product/shape)
- **A repository belongs to the product that builds it, and any other product uses it by installing it** (`RULE.SUPPORT.PRODUCT.036` · MUST · skill:spn-product/shape)
- **A team, a function and a domain are separate things, and none stands in for another** (`RULE.SUPPORT.PRODUCT.037` · MUST · skill:spn-product/shape)
- **An app is designed whole before any of its pages is built: its menus, the page each entry opens, and the links it answers. The team reviews that design on the app's Surface site before the build.** (`RULE.SUPPORT.PRODUCT.040` · MUST · skill:spn-product/shape)
- **Each step of a journey names the page key it lands on, such as `IAM_WEB_UNITS.PRINCIPAL_LIST`.** (`RULE.SUPPORT.PRODUCT.041` · MUST · skill:spn-product/shape)
- **A product's website holds a fixed set of pages, and a founder gets all of them written before launch** (`RULE.SUPPORT.PRODUCT.042` · MUST · skill:spn-product/shape)
- **The legal pages start from defaults that SaaS Plane writes from the product brief, by industry** (`RULE.SUPPORT.PRODUCT.043` · MUST · skill:spn-product/shape)
- **A legal page is a default for counsel to review, and it invents no fact** (`RULE.SUPPORT.PRODUCT.044` · MUST · skill:spn-product/shape)
- **The full scorecard exists from day one, as a blueprint** (`RULE.SUPPORT.PRODUCT.045` · MUST · skill:spn-product/shape)
- **Every KPI of the blueprint carries a definition, a direction, an owner, the stage it becomes active and its source** (`RULE.SUPPORT.PRODUCT.046` · MUST · skill:spn-product/shape)
- **The stage decides what is measured and in front, not what exists** (`RULE.SUPPORT.PRODUCT.047` · MUST · skill:spn-product/shape)
- **SaaS Plane decides and records the business tied to a product and measures what the product and its team do; it never operates it. Payments, books, CRM, campaigns, legal and the support desk are run by other tools that connect through seams and return readings.** (`RULE.SUPPORT.PRODUCT.048` · MUST · skill:spn-product/shape)
- **A product's offer, who pays, its plans, what each includes and what each costs, is written once in its pages, and every plan, price and claim elsewhere is read from it.** (`RULE.SUPPORT.PRODUCT.049` · MUST · skill:spn-product/shape)
- **What runs returns as readings, and a missed measure raises a question whose answer joins the decided ground; each turn of work starts from what is decided and never asks twice or contradicts it.** (`RULE.SUPPORT.PRODUCT.051` · MUST · skill:spn-product/shape)
- **A business document is rendered from the product's offer and its readings by the `document` skill, carries its date, and names the source of each figure; it is drawn again when a source changes and is never edited apart.** (`RULE.SUPPORT.PRODUCT.052` · MUST · skill:spn-product/shape)
- **A goal's title is a noun of one to three words, its `aim` is one sentence, and its `level` is `ORGANIZATION` or `INTERNAL`** (`RULE.SUPPORT.PRODUCT.054` · MUST · skill:spn-product/shape)
- **A KPI's code is `<PRODUCT>.<WORD>`, and its name, description, direction and unit are required** (`RULE.SUPPORT.PRODUCT.055` · MUST · skill:spn-product/shape)
- **A health measure is an INTERNAL goal that keeps, with a bound as its target, and a node holds one to three of them** (`RULE.SUPPORT.PRODUCT.056` · MUST · skill:spn-product/shape)
- **A workspace KPI is `CATALOGUE.NAME` and names the source it reads, an app measure is a source and its metric, and the two never share a code** (`RULE.SUPPORT.PRODUCT.057` · MUST · skill:spn-product/shape)
- **A product declares its shipped form and its consumers** (`RULE.SUPPORT.PRODUCT.059` · MUST · skill:spn-product/shape)
- **Each consumer is named with its audience** (`RULE.SUPPORT.PRODUCT.060` · MUST · skill:spn-product/shape)
- **A product's goals start from the set for its shipped form, picked from its scorecard, adapted to its purpose and never copied across forms** (`RULE.SUPPORT.PRODUCT.061` · MUST · skill:spn-product/shape)
- **Goals follow the organization's stage** (`RULE.SUPPORT.PRODUCT.062` · MUST · skill:spn-product/shape)
