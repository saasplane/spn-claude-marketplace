<!-- spn:plugin
{
  "type": "STEP",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/10-providers/ts/08-web.md",
        "seen": "e020e88e"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/04-apps/03-module/02-web/README.md",
        "seen": "d43c1211"
      }
    ],
    "decisions": [],
    "files": null
  }
}
-->

# Step: ui — `MODULE_WEB` plug-in points and permission gating

Frontend modules are plain packages composed by each app's router — no runtime module registry. Layering: `web-*-ts` app (route table, nav, vite build) → `module-web-<mod>-ts` (pages/components/hooks/URL helpers for ONE module). That module package sits on the shared FE kernel package — app manager, session, auth gates, shell, nav builder. The kernel sits on the web runtime + design system + **API client**. Where a workspace documents its own frontend architecture, that document governs its app composition; this layering is the rule in every case.

**The component standard** is owned by the provider chapter `docs/04-capabilities/02-support/04-apps/10-providers/ts/08-web.md` and restated in this plugin. It covers the wrapper as the public API, the four-step component recipe, and the density hook (never a `size` destructure default). It also covers naming, and the token tiers a component may consume. Apply the restatement; the chapter is provenance, not a file to open, because the book is not delivered to every seat. This step covers where UI code *lives* and how it plugs in, not how a component is written.

> **A client service is not a server service in a browser.** No transaction, no authorization decorator, no cache-build decorator — the server gates every call and owns atomicity. Client-side services belong to the web module's **full form**, which is 🔮 planned and unrealized; today a ui package's data access is hooks over the API client.

## The UI module package (`MODULE_WEB`)

- Layout: `src/entry/ui/{components/<group>, hooks/<group>, pages/<group>, utils/url}` + generated root barrel — the browser is a transport, so the UI is the web module's **entry** (`RULE.SUPPORT.APPS.031` · MUST · skill:spn-apps/implement); `assets/` sits beside `entry/`, never inside. **Use named exports only** — no defaults anywhere; the app's `React.lazy` imports do the `{ default: m.Page }` mapping, the one sanctioned place it exists.
- A ui package owns feature UI for its module and **never** owns the router, the address of a page, nav placement, or session handling — apps own composition. A module names its pages once, as data: one constant, `<MOD>_WEB_PAGES` (`SPWebPages`, `{ code, pages: { [pageKey]: SPWebPage } }`), its keys the enum `<Mod>PageType` (`IAMPageType.PRINCIPAL_LIST`), each key in capitals and matching its value (`RULE.SUPPORT.APPS.203` · MUST · skill:spn-apps/implement). An `SPWebPage` is `{ load, needs: { authz, enablements }, params, surface }`: `load` is `null` for a page designed and not built, and `surface` (description, page kind, records, suggested) is required, because a page is designed before it is built. The module ships no address, no menu entry and no route key; `prepareModuleRoutes`, the route keys, the URL builders and the `ISPRoute` list are removed. 🚧 Planned until the Support major version: the Platform's modules still declare routes today, so read the installed package first; `refs/support/apps/providers/ts/08-web.md` has the names.
- **Name every unit for what it is** (`RULE.SUPPORT.APPS.202` · MUST · skill:spn-apps/implement): a page ends in `Page`, a container in `Container`, a widget in `Widget`, a dialog in `Dialog`, a form in `Form`. A unit that follows a common pattern carries that pattern's word, such as `Autocomplete` or `Picker`. A hook starts with `use`. Only a plain component needs no suffix. `refs/support/apps/providers/ts/02-naming.md` has the table.
- **Assemble a page from containers** (`RULE.SUPPORT.APPS.182` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.183` · MUST · skill:spn-apps/implement). The page reads the address and places containers under `entry/ui/containers/`. A container takes its data or an id as props and holds no path. A SaaS Plane container takes data only (`RULE.SUPPORT.APPS.185` · MUST · skill:spn-apps/implement). `refs/support/apps/support.md` has the table of what each knows and takes.
- **A public page of a web app sets its own head when it loads, through the stack's one head hook, and writes no head code and imports no head library** (`RULE.SUPPORT.APPS.269` · MUST · skill:spn-apps/implement). The shell (`index.html`) holds the default head: the language, the viewport, a default title and description, the theme colours, the icons and the manifest, the share preview with its 1200 × 630 image, `robots` written by the build, the content policy written by the build, and the structured data. It holds **no canonical link and no share-preview address**, because one address in the shell would name every page as the home page. Each page sets its title (ending in the app's name), its description, its canonical link built from the app's public origin and the page's path, its share preview, and `noindex` where a search engine must not list it. A public site also ships `robots.txt` naming its `sitemap.xml`, which lists canonical addresses and no redirect, and a privacy notice where it states a privacy commitment. The book's chapter is `docs/04-capabilities/02-support/04-apps/05-app/02-web/03-public-pages.md`, section 9.
- Data access goes through the module's own hooks calling the **API client** — there is never a hand-written client. `src/generated/` in the client package is untouchable (regenerate the client from the emitted document instead). **Import each operation from its module's entry, `@saasplane/client-<x>-api-ts/<code>`** (the module's code in lower case), named exactly as the contract's method: `import { searchRoles } from '@saasplane/client-platform-api-ts/iam'` (`RULE.SUPPORT.APPS.314` · MUST · skill:spn-apps/implement). Types and enums stay on the package root; a flat function name from the root is a deprecated alias that goes at the next major.

## Plug-in points — wiring a module into an app (per app)

The app owns every address. A module names its pages and stands nowhere; the app lists the pages it serves, where each stands, and what its menu says. Nothing has a default, and a page the app does not list is not mounted.

| Touch point | File | What |
| --- | --- | --- |
| Dependency | app `package.json` | the ui package as `workspace:*` |
| Mounts | the app's pages file | `APP_MOUNTS = [{ mount: IAM_WEB_PAGES, path: 'people' }]` — one entry for each module the app mounts, the base a plain word the app picks (`RULE.SUPPORT.APPS.289` · MUST · skill:spn-apps/implement) |
| Pages | the app's pages file | `prepareAppPages(translate)` writes every page the app serves as one full row `{ page, path, label, icon, load? }`: the page by key, its full address under its mount's base, a translate call for the label, an icon, and optionally the app's own `load` (the module's `needs` still hold). No default path, label or icon is filled in (`RULE.SUPPORT.APPS.290` · MUST · skill:spn-apps/implement) |
| Menu | the app's pages file | `prepareAppNav(translate)` is the app's own groups and entries, each entry naming a page by key, and only a page the app lists; **only leaf entries carry permission codes** |
| Links | the app's pages file | `APP_LINKS = { [recordCode]: { page?, actions?: { [verb]: pageKey \| null } } }` maps each record and each verb of a mounted module to a page, or declines it with `null` (`RULE.SUPPORT.APPS.295` · MUST · skill:spn-apps/implement) |
| Build chunking | `vite.config.ts` | a `manualChunks` claim per ui package, plus `server.warmup` / `optimizeDeps.include` kept in step with the lazy imports |
| Tailwind scan | `tailwind.config.js` | the package's `src/**/*.{js,ts,jsx,tsx}` glob in `content` |

- **The app stops at start-up** when a row misses a value, when it lists a page whose `load` is `null`, when a verb of a mounted module is neither mapped nor declined, or when its rows break one of six fixed rules (`RULE.SUPPORT.APPS.291` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.292` · MUST · skill:spn-apps/implement): module pages sit under their mount's base; no two mounts share a base; no page of the app's own sits under a mount's base; no two pages share an address; the gate is the module's `needs` plus what the app adds, never less; `/link` is reserved. An address that changes keeps a redirect from its old `path`.
- **Labels are translate calls** (`RULE.SUPPORT.APPS.300` · MUST · skill:spn-apps/implement): a generic word is a `COMMON.<VALUE>` label, a phrase of the app's own is in the app's scope, and a module's `suggested.label` and `description` are never drawn. The app's router wraps each group of rows that share a category once in `DSPageCategory`; a page and a module never name a category.
- **A link names a record, never a page.** Write a link's address only through the one builder `getLinkAddress(host, link)`, with `SPLinkType { RECORD, RECORD_ACTION }`, `SPRecordLink` and `SPRecordActionLink { action, token, values }`; the address is `/link/<record-code>/<id>` (open) or `/link/<record-code>/<id>/<verb>#token=…` (act). The token rides after `#`, the page sends it in a body after one click and never acts on load, `values` are display only, and the sign-in return address is `/link` alone (`RULE.SUPPORT.APPS.293` · MUST · skill:spn-apps/implement) (`RULE.SUPPORT.APPS.294` · MUST · skill:spn-apps/implement). Record codes, verbs and value names are never renamed or reused (`RULE.SUPPORT.APPS.296` · MUST · skill:spn-apps/implement). A notification template writes `{{link.<name>}}`, never an address (`RULE.SUPPORT.APPS.297` · MUST · skill:spn-apps/implement).
- **Web types come from the generated API client and never from the contract package**, because the two make conflicting TypeScript enums.

App-local modules (a feature owned by one app) live under `apps/<app>/src/modules/<code>/ui/` with the same components/hooks/pages layout and their own chunk claim; their pages are listed in the app's rows like any module's.

## The two contexts — read them, never re-derive them

The surface has exactly two contexts and they point opposite ways (the foundation book's Surface app chapter, *The contexts*). Every Surface rule this step meets, the contexts, the levels of a page, the names, the containers, what a page writes for each unit and the choice tables, is reached through one file: `refs/support/surface/README.md`, the entry ref of the spn-surface plugin, by its route 3, *Build a screen*.

**If spn-surface's entry ref is not in the session**, the repository's wiring comes from an older spnutils: update spnutils, run `spnutils repo agent-sync`, and open a new window.

**A page is built from its tree, never from a picture.** Where the partner brings a design of the page or a page to follow, the design skill's given-design mode makes the tree first, and the build follows it, kept lines included.

- **App context** — session, permission codes, the reader's locale facts (language, country, timezone, currency, date/number/time formats), the `translate` implementation, and the unauthenticated policy. Read it with the DS app-context hook; the app supplies it.
- **DS context** — live theme and its setter, device, `navigate`, and image transformation with placeholder/error. Read it with the DS context hook; `DSApp` supplies it.
- **The default size is the theme's `size`.** A component with no `size` takes the size of the nearest block above it that sets one, and then the theme's `size`. 🚧 Not yet realized: the context holds it as `defaultComponentSize` today, so read the installed package first.

Three rules fall out, all enforced in review:

- **Never format by hand.** Dates, numbers, and currency render through the DS format components/helpers, which are the only thing holding the reader's preferences. An absent optional preference falls back to the vocabulary default, never to the browser locale.
- **Never own routing in a component.** Movement goes through the `navigate` seam; a page hands components destinations, and no component builds a path or imports the router.
- **Never thread context facts as props.** Permissions, locale, and theme are read where they are needed; threading them creates a second copy of something the surface already resolved.

## Reads and writes

- **Reads wrap in the DS service executor**: it returns `T | undefined`, where undefined means a handled failure. A 401 tears down the session — the auth gate renders login, never a toast per failed call — and anything else toasts. Detail hooks return `{ details, loading, reload }`.
- **Writes** are DS forms calling the API client mutation through the same executor; after a mutation on a detail page call the hook's `reload()` — never patch fetched state by hand.
- **Client vs contract types are never assignable** (the API client re-emits unions and nominal enums). Add a **bridge file** where a value crosses that boundary — one file per type, `toContract<Type>` / `fromContract<Type>`. The cast exists exactly once, placed in the package that owns the type; never cast at the call site.

## Permission gating — three layers, none of which enforces

1. **Nav filtering** — the nav builder drops leaves the session's permission codes can't see.
2. **DS component gating** — actionable DS components take a `permissions` prop (codes like `IAM_ACCESS_VIEW`) with a denied mode (hide/disable); table row actions carry the same key.
3. **The server enforces** — every route is gated server-side by its authz tier; the client layers only keep dead links out of the UI. Never treat client gating as security.

Auth surfaces: business apps never implement login — the auth gate hands off to the identity hub with the app-site id and waits for the silent session bootstrap before deciding.

## Regenerate

- Run `spnutils apps gen-barrel module-web-<mod>-ts` after adding/removing files.
- If the BE contract changed: regenerate the API client (`spnutils apps codegen api-client <client>`, which emits the service's document first) **before** consuming it.
- Write a module page's label in its stored form, `translate('<SCOPE>.<KEY>', 'Fallback')`, with a dotted scope and a snake_case leaf (`COMMON.*` flat, mirrors its value; module keys may add one subscope); only the design system writes lower case. An enum value's label is `translateEnumLabel(translate, '<ContractEnumName>', value)`, which builds `ENUM.<ENUMNAME>.<VALUE>`; never write an enum key by hand. `spnutils apps gen-labels <pkg>` builds the label manifest at build/prerelease (a `dist` artifact — not committed, not a pre-commit step).
- Verify with the FE builds — `npx nx run-many -t build -p '<ui-pkg>,web-*'`.
