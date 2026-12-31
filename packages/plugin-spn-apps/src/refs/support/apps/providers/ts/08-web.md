<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/08-web.md",
        "seen": "8bcaec7f"
      }
    ]
  }
}
-->

# Web — the canonical component, hook and screen

**Source of truth:** the foundation's `10-providers/ts/08-web.md`. Read this as the restatement; that chapter governs.

**One canonical component shape, written so the next one is written the same way.** Read the chapter as the standard rather than as a catalogue: it is not a list of components you may use, it is the shape yours must take.

**The wrapper is the public API.** A generated primitive is never hand-edited and never exported directly — the wrapper around it is what the rest of the application sees, and what absorbs a regeneration.

**No file under `_shadcn/` is edited by hand.** The shadcn CLI emits or copies every file there: the primitives, and the hooks and helpers beside them. The rule covers the whole folder. Make the change a component needs in its `DS*` wrapper. Run the CLI again to refresh a file. Re-point the tokens to change a look, because an edited primitive loses the edit at the next regeneration.

**Three prop names are shared, and each one means one thing.** `variant` is the surface treatment, `color` is the hue, and `size` is the density step. A component takes `variant` and `color` independently, and never folds the two into one prop. The spn-surface plugin's entry ref, `refs/support/surface/README.md`, routes to the three names with their values.

**A name is the book's, and TypeScript adds only its form.** The Surface construct states the name of a component, of a prop and of a closed value. This stack adds the form and nothing else: `DS` + PascalCase for a component, `I` + that name + `Props` for its props, a `Type` suffix for an enum, and `DS_` + UPPER_SNAKE for a constant map. A prop the book renames takes the book's name.

**A unit composes its classes from the constant maps** — padding, radius, background, foreground, gap, icon size and typography each have a map keyed by the size or color enum — never from ad-hoc strings. No look is written beside a unit: the design library reads a unit's look from the running showcase.

**A hook names its context.** A hook of the design system reads as `useDS` + the context + the value, such as `useDSSize` and `useDSOverlayConfirm`. The spn-surface plugin's entry ref, `refs/support/surface/README.md`, routes to the rule and to the contexts realized — the app context, the design-system context, the size context and the page-level context, the default size and the tokens a component may consume — which this package's own interior realizes.

**Every web app declares the same scripts, and a separate preview script is not among them** — it was the start script under another name and is retired. **The test bundle is a flavour of the build, never a second script.**

**The dev server accepts the host the estate serves it on**, because the name a browser reaches it by comes from the estate's coordinates rather than from localhost. The estate settles the port and the hosts; the app's env file carries the copy under `<PREFIX>_UI_PORT` and `<PREFIX>_UI_ALLOWED_HOSTS`, the factory feeds both to server and preview `allowedHosts`, and `infra app up` refuses a copy that differs.

**A stylesheet's asset paths are relative to the stylesheet**, not to the page that loads it. The design system's own fonts (Geist, Geist Mono and Schibsted Grotesk, each a variable `woff2` file) are reached this way by the `@font-face` rules of `DSDefaultText`, `DSDefaultDisplay` and `DSDefaultCode`, so an app importing the design system's styles serves those files beside them.

**A web app has no asset origin to configure.** It serves its own files from its own hostname, and no asset-base key exists. A component writes a root-relative path, never an origin. The design system's `transformImageUrl` seam is where an app would write another origin for its images, if one were ever needed.

## Routes, overlays and the session a container reads

**The overlay with an address is built in the Support stack, and the pages constant, the app's mounts and the universal links are planned.** `@saasplane/support-web-ds-ts` holds the overlay, and the Platform's pages show an entry with `useDSOverlayRoute`. The Platform's web modules still declare routes until the Support major version, which removes `prepareModuleRoutes`, the route keys, the URL builders and `ISPRoute` with no deprecation window. **The provider a partner mounts and `usePlatformSession` are built in the Platform's `@saasplane/support-web-ui-ts`.** The callback after a save is built on the Platform's entry containers as a required prop, `onSaved`. No test proves any of these yet. Read the installed package before you use a name: a package you installed may be older than this ref. The rules behind the names are in `../../shape.md` and `../../module/README.md` in this plugin.

**A module's pages as data** live in the Support web kit, `@saasplane/support-web-ts`, with no router inside (`RULE.SUPPORT.APPS.186` · MUST · skill:spn-apps/implement). The kit holds a function, so these types are the kit's and not the contract's.

```ts
SPWebPage  { key: CDTString; load: SPWebPageLoad | null; needs: { authz: CDTString | null; enablements: CDTString[] }; params: CDTString[]; surface: SPSurfacePage }
SPWebUnits { code: CDTString; pages: SPWebPage[]; containers?; widgets?; components? }
SPSurfacePage { description; page: SPSurfacePageKindType; records: CDTString[]; suggested: { kind; path; label; icon: CDTString | null } }
```

| What | TypeScript |
| --- | --- |
| A module's pages | `<MOD>_WEB_UNITS`, an `SPWebUnits`, its page keys the enum `<Mod>PageType` |
| The app's mounts | `APP_MOUNTS = [{ mount: IAM_WEB_UNITS, path: 'people' }]` |
| The app's rows and menu | `prepareAppPages(translate)` and `prepareAppNav(translate)`; a row is `{ page, path, label, icon, load? }` |
| The app's links | `APP_LINKS = { [recordCode]: { page?, actions?: { [verb]: pageKey \| null } } }` |
| A universal link | `SPLinkType { RECORD, RECORD_ACTION }`, `SPLink { mtype; record; id }`, `SPRecordLink` and `SPRecordActionLink { mtype: RECORD_ACTION; action; token; values }`, and the one builder `getLinkAddress(host, link)` |
| At or under | `isRouteUrlUnder(url, currentUrl)`. It compares whole parts of the path, and leaves out the query and the part after `#` |
| The entry in view | `getRouteUrlInView(urls, currentUrl)` (`RULE.SUPPORT.APPS.191` · MUST · skill:spn-apps/implement) |

`needs`, `params` and the page keys are published, with the contract's evolution rules; `surface` is advisory and no code draws it. A page with `load: null` is designed and not built, and an app that lists one stops at start-up.

None of these imports a router or reads `window.location`. The app hands them the current address.

**An overlay with an address** is in `@saasplane/support-web-ds-ts`.

| What | TypeScript | State |
| --- | --- | --- |
| Shown through the overlay context | `DSOverlayContext.showComponent(component)`. It hands back the function that removes what it showed (`RULE.SUPPORT.APPS.195` · MUST · skill:spn-apps/implement) | decided |
| Shown while the address matches | `useDSOverlayRoute(match, renderer, onClose)`. It shows the overlay while `match` is not `null`, removes it when `match` turns to `null`, and calls `onClose` when the person closes it (`RULE.SUPPORT.APPS.196` · MUST · skill:spn-apps/implement). The match comes from the app's own router | proposed |
| The part after `#` | the app's own `navigate`: an address that begins with `#/` goes to the router's reader of that part, a fragment with no slash, such as `#company-app`, names a place on the page and the browser jumps to it, and every other address goes to its reader of the path (`RULE.SUPPORT.APPS.197` · MUST · skill:spn-apps/implement) | proposed |

**An edit container's callback after a save** is the prop `onSaved?`. It is proposed (`RULE.SUPPORT.APPS.184` · MUST · skill:spn-apps/implement). The Platform's entry containers take `onSaved` as a required prop, so the page that places one always decides the next move.

**The provider a partner mounts** is the platform's, in `@saasplane/support-web-ui-ts`, because it calls the platform's client. There `AppRoot` mounts it with both design-system contexts beneath it (`RULE.SUPPORT.APPS.199` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.200` · MUST · skill:spn-apps/implement).

| What | TypeScript | State |
| --- | --- | --- |
| The one small provider | `SPPlatformProvider`. The developer uses the name and has not ruled on it | the provider is decided; the name and the package are proposed |
| What a partner passes | `sessionType`, `orgAppSite?` and `onSignInRequired?`. With no `orgAppSite`, the provider finds the site by the host | proposed |
| The service's client | not a prop. The app calls `initClient(config)` once at its start | proposed |
| Where it stands | outside `DSApp` | proposed |
| What a container and the app read | `usePlatformSession()`: the signed-in person or `null`, `isAuthenticated` and `authLoading`, with the `permissions`, the `enablements` and `handleUnauthenticated` the app passes to the design system's app context | proposed |

The names of a web module's own units are in `02-naming.md`, beside this file.
