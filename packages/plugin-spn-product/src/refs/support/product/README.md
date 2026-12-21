<!-- spn:restates
{
  "docs": [
    {
      "path": "spn-foundation/docs/02-constructs/02-support/01-product/README.md",
      "seen": "1d4d004b"
    },
    {
      "path": "spn-foundation/docs/02-constructs/02-support/01-product/01-shape.md",
      "seen": "37eb536a"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/README.md",
      "seen": "0dbd1fb0"
    },
    {
      "path": "spn-foundation/docs/04-capabilities/02-support/01-product/01-shape/",
      "seen": "58c96e75"
    }
  ]
}
-->

# Product — what a product is, written before any code

Write, read back or check any page of a product. This is the entry to the Product refs. Nothing in the domain runs, and every chapter is planned and not built yet.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Org | `SPOrg` | the company that builds, drawn by its brand |
| Product | `SPProduct` | one thing an org offers, with its brand and where it is found and reached |
| Product page | — | one written decision about a product, kept in the workspace repository |
| Workspace repository | `SPDevExRepoType.WORKSPACE` | the repository that holds an org's pages and names who decides each area |
| Approved page | — | a page the review has accepted; the only kind Build starts from |

## An org holds products, and a product is written as pages

**An org holds its products, and each product is written as a set of pages, one for each kind of decision the Product domain names** (`RULE.SUPPORT.PRODUCT.001` · MUST · skill:spn-product/shape). An org is drawn by its brand, its legal part and how to reach it; a product by its own brand and contacts. Those facts are held once, in the org's node in the estate, and a page reads them.

**A product's purpose lives in its lead repository, and the org's workspace repository holds the organization's purpose and a map of its products** (`RULE.SUPPORT.PRODUCT.002` · MUST · skill:spn-product/shape). A purpose kept beside the code it explains changes in the same pull request as the code. The workspace states what no one product owns: why the organization exists, who it serves and how its products bind. A repository that realizes only part of a product carries a This repository page that links its lead repository.

**Each decision is written at one page and every other page cites it rather than repeating it** (`RULE.SUPPORT.PRODUCT.003` · MUST · skill:spn-product/shape).

## The pages, in the order Ideate decides them

| Page | Ref | Skill that owns it |
| --- | --- | --- |
| purpose | [`purpose.md`](purpose.md) | `brief`, `shape` |
| people | [`people.md`](people.md) | `brief`, `shape` |
| domains | [`domains.md`](domains.md) | `shape` |
| journeys | [`journeys.md`](journeys.md) | `shape` |
| requirements | [`requirements.md`](requirements.md) | `shape` |
| design | [`design.md`](design.md) | `shape`, then the surface plugin's `design` |
| goals | [`goals.md`](goals.md) | `shape` |
| the repository, review and Build's gate | [`ships.md`](ships.md) | `review` |
| trackers and research | [`providers.md`](providers.md) | `brief` |

Each shapes something Build, Test and Measure read without asking again. The Ideate stage is the work that writes them; the Product domain is the model it fills in.

not decided yet: where a product's plans (what each plan unlocks, what is billed) and its category tree and apps are written. The sources name them as parts of Ideate, and no chapter holds them yet.

## A product's pages sit in its lead repository's seats

Each kind of product page has one seat in the product's lead repository, and the workspace holds one Products domain with a construct page for each product. Purpose, goals and the people sit in `01-purpose/` (`03-people.md`), and the domain map in `02-constructs/`. Requirements sit as planned behaviour rows in `03-behaviors/<domain>/`, journeys on the `03-behaviors/` face, and decisions in `registers/decisions.md`. The workspace's `02-constructs/01-products/` maps the products and links each one's purpose. A reader who knows the seats of any repository knows where to look in this one.

## A product's website and its legal pages

**A product's website holds a fixed set of pages, and a founder gets all of them written before launch** (`RULE.SUPPORT.PRODUCT.042` · MUST · skill:spn-product/shape). The set is the home, the product, the pricing, about, contact, and the legal pages: Terms, Privacy, Cookies, Acceptable Use and Security, and a Data Processing Agreement where the product sells to businesses. A founder who is the sole operator is named as a person, as the operator, and no company is invented for the pages.

**The legal pages start from defaults written from the product brief, by industry** (`RULE.SUPPORT.PRODUCT.043` · MUST · skill:spn-product/shape). The brief names which kinds of data the product handles, where it is handled and stored, and who the buyers are; each answer picks the clauses, the processors to list and the retention and breach-notice wording. The shape skill writes these facts to `docs/specs/brief/legal-facts.json`, which the app scaffold reads.

**A legal page is a default for counsel to review, and it invents no fact** (`RULE.SUPPORT.PRODUCT.044` · MUST · skill:spn-product/shape). Each page opens with a review note, an unknown fact stays a named placeholder, and a page that still holds one is refused when the site is published. The pages are read from the product's own file, so every site of the product links the same policies in its footer.

## Where it stops

It does not say how a page is written (the Ideate stage and the three skills of this plugin), what a measure is (`../analytics/measures.md`) nor how a screen is built (the surface plugin).
