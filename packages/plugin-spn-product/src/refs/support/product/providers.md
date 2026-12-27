<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/01-product/10-providers.md",
        "seen": "7664b34f"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/01-product/10-providers/",
        "seen": "0543b644"
      }
    ]
  }
}
-->

# Providers — trackers and research sources

A product's pages say what to build. They do not care which tool the team tracks work in nor which report it read to learn its industry; those are providers and can change without the pages changing.

## Terms

| Term | Contract term | What it means |
| --- | --- | --- |
| Tracker | — | where cards, issues and project items live |
| Research source | — | a named report, study or site a page leans on, with its date |
| Operating tool | — | a tool that runs part of the business, such as payments or a CRM, connected as a provider through a seam |

## Trackers

**Work is tracked through a provider. GitHub issues and projects come first, and any other tracker is added behind the same seat** (`RULE.SUPPORT.PRODUCT.026` · MUST · skill:spn-product/shape). Each open card is an issue and each arc a project item; Jira, Linear and others are planned, each as a provider behind the same seat.

**A page names no tracker's own words above the provider line** (`RULE.SUPPORT.PRODUCT.027` · MUST · skill:spn-product/shape).

## Tools that operate

A product's business is run by tools made for it, such as payments and a CRM. Each connects as a provider through a seam and returns readings with their source, and the provider type stays open, so any payment provider fits. SaaS Plane decides and records the business and never operates it (`offer.md`), and what comes back is read as `readings.md` says. The seams are payments, books, CRM, campaigns, legal and the support desk.

## Research

**An industry fact on a page cites a research source by name and the date it was read** (`RULE.SUPPORT.PRODUCT.028` · MUST · skill:spn-product/brief). A source is a name, what it said and the date it was read; a page never states an industry fact without one.

not decided yet: the first named research sources, and how a page lists them.
