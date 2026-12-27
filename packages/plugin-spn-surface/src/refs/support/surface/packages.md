<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/02-support/03-surface/03-packages/README.md",
        "seen": "6c527e82"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/03-surface/03-packages/",
        "seen": "16f6f1e9"
      },
      {
        "path": "spn-foundation/docs/02-constructs/02-support/03-surface/01-standards/05-names.md",
        "section": "Families — The names of the data and content units",
        "seen": "db667851"
      }
    ]
  }
}
-->

# Packages — Where a Unit Is Published

Source of truth: the foundation's Packages construct (`docs/02-constructs/02-support/03-surface/03-packages/`) and its capability chapters (`docs/04-capabilities/02-support/03-surface/03-packages/`).

Read this before you look for a unit, or before you decide where a new one belongs. **The thing to unlearn: a package is not a seventh layer.** A package gathers the units of one subject in one place; each of its units is still an app, a page, a container, a widget or a component, and is held to its layer's rules.

## Terms

| Term | What it means |
| --- | --- |
| Package | a published set of design-system units kept in the six layers. There is one for the units every surface uses, Base, and one for each family that draws one subject of the contract whole: Data, Analytics, Content and Artifacts. A package adds no layer |
| Pack | a folder group inside a package's `ui/` that repeats the layer folders for one part of its subject, such as a site type in Artifacts. A pack holds only what is its own, never uses a sibling pack, and exists only when it holds something |
| Base | the package every other package builds on. It holds the component groups, the card widget, the containers, the layouts and the app, and uses no package |
| Shared | the first section of Artifacts: the units a page of any site type places |

## The five packages

| Package | TS package | What it holds | Uses |
| --- | --- | --- | --- |
| Base | `support-web-ds-ts` | the component groups from Typography to Utility, `DSCardWidget`, the containers that frame a part of a page, the layouts, the app | none |
| Data | `support-web-ds-data-ts` | the form of a record and of its fields, and the builders of a field, a field definition, a record schema and a filter; components only | Base |
| Analytics | `support-web-ds-analytics-ts` | a figure with its change, a widget and a container that ask for their own answers, the analytics blocks and the page of blocks | Data, Base |
| Content | `support-web-ds-content-ts` | a page-body block and its drawers, the registry of an app's own drawers, the rail beside the text, the page and the doors between pages | Analytics, Base |
| Artifacts | `support-web-ds-artifacts-ts` | the units that draw a repository's own sites: Shared, then a pack for each site type | Analytics, Content, Data, Base |

**A package uses only the packages before it, and Base never uses a package.** A content page may draw an analytics block, and an artifact page may draw a content page; nothing flows the other way. The surface tree is Base's, so an app hands it a package's units through `DSSurfaceUnits`.

## The Artifacts packs

Artifacts has Shared first, then one pack for each site type that holds units of its own: `docs`, `guides`, `help`, `blog`, `changelog`, `insights`, `workstreams`, `surface` and `custom`. A pack uses its package's layers and never a sibling pack; anything two site types use moves to Shared.

## Where the units are named

`DSData*`, `DSAnalytics*`, `DSContent*` and `DSArtifact*` mark the family, so a unit is found by its first word. A unit of a package is shown under `<Package>/<Layer>` in that package's own sidebar in the showcase, not under Components. An Artifacts unit follows its layer's suffix: a page ends `Page`, a container `Container` (`DSArtifact<Thing>Container`, never `…SectionContainer` or `…PanelContainer`; Base's `DSSectionContainer` and `DSPanelContainer` stay), a widget `Widget` only when it is built on `DSCardWidget`, and a unit built on `DSCard` is a component with a `Card` suffix. Lists and bars are components named `…List` and `…Bar`, and a record's forms are `…Item` and `…Feature`. The unit that loads a site is `DSArtifactSite`.

## Where the book keeps it

The book's Surface construct reads in five groups: standards (core, interaction, the catalogue, patterns, names), architecture (core, components, widgets, containers, layouts, app), packages (Base, Data, Analytics, Content, Artifacts), language (the design language and the Surface site) and delivery (the library, the showcase, the providers). File names carry no number prefix in a ref. The layer refs of this folder, `architecture-components.md`, `architecture-widgets.md`, `architecture-containers.md`, `architecture-layouts.md` and `architecture-app.md`, each end with the packages that hold units of their layer.
