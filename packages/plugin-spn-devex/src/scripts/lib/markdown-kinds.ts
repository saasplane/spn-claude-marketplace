// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page kind templates
// The chapter is the source of truth. A rule change is edited there first, then here, in the same change.
//
// Every kind of Markdown the agent meets, and what it starts from: the pages of a site by the contract's own page types, then the files.
//
// `restates files write` draws this map into the book's index of its templates and into the plugin's copy of it, so the agent reads one
// table and no page repeats it. A spec holds it to the contract's page types, to the template files on disk and to the Markdown files the
// repositories track.

import { basename } from "node:path";
import { GUIDE_TEMPLATES, RECORD_TEMPLATES, WORKSTREAM_TEMPLATES } from "./page-template.ts";
import { CONSTRUCT_PAGES, POCKET, SEAT, TEMPLATES } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";

/** Who puts the words on a page: a writer, a writer and the records together, or the records alone. */
export type PageWords = "WRITTEN" | "WRITTEN_AND_DRAWN" | "DRAWN";
/** One page type of one site type. `held` is where its words live, or what it is drawn from. */
export type PageKind = { site: string; page: string; type?: string; words: PageWords; held: string; templates: string[] };

const SITE_PAGE = "the `SITE_PAGE` record, `body.md`";
const custom = (site: string): PageKind => ({ site, page: "CUSTOM", words: "WRITTEN", held: SITE_PAGE, templates: [WORKSTREAM_TEMPLATES.CUSTOM] });
const drawn = (site: string, held: string, ...pages: string[]): PageKind[] => pages.map((page) => ({ site, page, words: "DRAWN" as const, held, templates: [] }));
const viewer = (site: string): PageKind[] => drawn(site, "the viewer", "SEARCH", "NOT_FOUND");
const lists = (site: string, ...pages: string[]): PageKind[] => drawn(site, "the site's records", ...pages);
const seat = (type: string, held: string, templates: string[]): PageKind => ({ site: "DOCS", page: "SEAT", type, words: "WRITTEN", held, templates });
const domain = (type: string): PageKind =>
  ({ site: "WORKSTREAMS", page: "DOMAIN", type, words: "WRITTEN_AND_DRAWN", held: "the `SITE_PAGE` record of the page, `body.md`", templates: [WORKSTREAM_TEMPLATES[type]] });

/** Every page type of every site type, in the contract's names. */
export const PAGE_KINDS: PageKind[] = [
  ...lists("DOCS", "HOME", "CATEGORY_INDEX"),
  { site: "DOCS", page: "CONCEPT", words: "WRITTEN", held: "`CONCEPT.md`", templates: ["docs/concept/concept-template.md"] },
  { site: "DOCS", page: "CATEGORY", words: "WRITTEN", held: "the folder's `README.md`", templates: ["docs/readmes/section-readme-template.md", "docs/readmes/area-readme-template.md", "docs/readmes/domain-readme-template.md", "docs/readmes/subdomain-readme-template.md"] },
  seat("PURPOSE", `\`docs/${SEAT.purpose}/*.md\``, ["why", "vision", "who", "what", "how", "goals"].map((one) => `docs/purpose/${one}-template.md`)),
  seat("CONSTRUCT", `\`docs/${SEAT.constructs}/**/*.md\``, [`docs/${CONSTRUCT_PAGES}/construct-template.md`]),
  seat("COMPASS", `\`docs/${SEAT.constructs}/compass.md\`, and one for each product`, ["docs/compass/compass-organization-template.md", "docs/compass/compass-product-template.md"]),
  seat("BEHAVIORS", `\`docs/${SEAT.behaviors}/**/*.md\``, ["docs/behaviors/behaviors-template.md"]),
  seat("RULES", `\`docs/${POCKET.registers}/rules.md\``, [`docs/${POCKET.registers}/register-template.md`]),
  seat("DECISIONS", `\`docs/${POCKET.registers}/decisions.md\``, [`docs/${POCKET.registers}/register-template.md`]),
  { site: "DOCS", page: "SEAT", type: "GLOSSARY", words: "DRAWN", held: "the Terms tables of the constructs", templates: [] },
  ...viewer("DOCS"), custom("DOCS"),

  ...lists("GUIDE", "HOME", "CATEGORY_INDEX", "CATEGORY"),
  { site: "GUIDE", page: "TOPIC", words: "WRITTEN", held: "the `GUIDE_TASK` record, `body.md`", templates: GUIDE_TEMPLATES },
  ...viewer("GUIDE"), custom("GUIDE"),

  ...lists("HELP", "HOME", "CATEGORY_INDEX", "CATEGORY"),
  { site: "HELP", page: "TOPIC", words: "WRITTEN", held: "the `HELP_ARTICLE` record, `body.md`", templates: RECORD_TEMPLATES["help-article"] },
  ...viewer("HELP"), custom("HELP"),

  ...lists("CHANGELOG", "HOME", "RELEASE_INDEX"),
  { site: "CHANGELOG", page: "RELEASE", words: "WRITTEN", held: "the `CHANGELOG_RELEASE` record, `body.md`", templates: RECORD_TEMPLATES["changelog-release"] },
  ...viewer("CHANGELOG"), custom("CHANGELOG"),

  ...lists("BLOG", "HOME", "CATEGORY_INDEX", "CATEGORY", "AUTHOR_INDEX", "AUTHOR"),
  { site: "BLOG", page: "POST", words: "WRITTEN", held: "the `BLOG_POST` record, `body.md`", templates: RECORD_TEMPLATES["blog-post"] },
  ...viewer("BLOG"), custom("BLOG"),

  { site: "SURFACE", page: "HOME", words: "WRITTEN_AND_DRAWN", held: SITE_PAGE, templates: [`${POCKET.artifacts}/surface/home-template.md`] },
  ...drawn("SURFACE", "the design language's `spdl.json`", "LANGUAGE"),
  { site: "SURFACE", page: "TOPIC", words: "WRITTEN", held: SITE_PAGE, templates: [`${POCKET.artifacts}/surface/module-template.md`, `${POCKET.artifacts}/surface/app-template.md`, `${POCKET.artifacts}/surface/flow-template.md`] },
  ...drawn("SURFACE", "the code's own units and screens", "UNIT", "SCREEN"),
  ...viewer("SURFACE"), custom("SURFACE"),

  ...drawn("INSIGHTS", "the insights dataset", "HOME", "DASHBOARD", "REPORT"),
  ...viewer("INSIGHTS"), custom("INSIGHTS"),

  ...drawn("DATA", "the datasets the site registers", "HOME", "DATASET", "TYPE", "RECORD", "ASSETS", "ASSET"),
  ...viewer("DATA"), custom("DATA"),

  ...drawn("WORKSTREAMS", "the workstreams' records", "HOME"),
  { site: "WORKSTREAMS", page: "WORKSTREAM", words: "WRITTEN_AND_DRAWN", held: "the `WORKSTREAMS_OVERVIEW` record, `body.md`", templates: [WORKSTREAM_TEMPLATES.OVERVIEW] },
  ...["PRODUCT", "SURFACE", "APPS", "INFRA", "ANALYTICS"].map(domain),
  { site: "WORKSTREAMS", page: "DELIVERY", words: "WRITTEN_AND_DRAWN", held: "each release's note, the `WORKSTREAMS_RELEASE` record, `note.md`", templates: [WORKSTREAM_TEMPLATES.DELIVERY] },
  ...drawn("WORKSTREAMS", "the arc's records; a workstream of the old shape only", "ARC"),
  ...viewer("WORKSTREAMS"), custom("WORKSTREAMS"),

  { site: "CUSTOM", page: "HOME", words: "WRITTEN", held: SITE_PAGE, templates: [WORKSTREAM_TEMPLATES.CUSTOM] },
  custom("CUSTOM"),
  { site: "CUSTOM", page: "SUPPORT", words: "WRITTEN_AND_DRAWN", held: SITE_PAGE, templates: [`${POCKET.artifacts}/common/support-template.md`] },
  ...drawn("CUSTOM", "the viewer", "NOT_FOUND"),
];

/** How a Markdown file comes to be: written from a template, made by a command, or written with none. */
export type FileFrom = "WRITTEN" | "MADE" | "NONE";
/** One kind of Markdown file. `path` reads a path in its repository, first match wins; `from` names its template, its command or why it needs none. */
export type FileKind = { kind: string; lives: string; path: RegExp; how: FileFrom; templates?: string[]; from?: string };

const REFS = "refs/devex/workspace/docs";

/** Every kind of Markdown file, the narrow ones first. */
export const FILE_KINDS: FileKind[] = [
  // What a command or a build makes.
  { kind: "a template's copy, and the two indexes", lives: `the book's \`${TEMPLATES}/\` and the plugin's \`${REFS}/${TEMPLATES}/\``, path: new RegExp(`(?:^|/)(?:docs|repo/${POCKET.artifacts})/${TEMPLATES}/`), how: "MADE", from: "a template is written in the book; `spn-devex restates files write` makes the copies and the indexes" },
  { kind: "a fixture of a test", lives: "`tests/**/fixtures/`, or beside the spec that reads it", path: /(?:^|\/)tests\/(?:(?:.*\/)?fixtures\/|(?:.*\/)?(?!README\.md$)[^/]+\.md$)/, how: "NONE", from: "it holds what its test needs and no more" },
  { kind: "`CLAUDE.md`, and the rules beside it", lives: "a repository's root and `.claude/saasplane/`", path: /(?:^|\/)(?:CLAUDE\.md|\.claude\/saasplane\/rules\.md)$/, how: "MADE", from: "`spnutils repo agent-sync`" },
  { kind: "`SECURITY.md`", lives: "a repository's root", path: /^SECURITY\.md$/, how: "MADE", from: "`spnutils repo agent-sync`" },
  { kind: "third-party notices", lives: "a repository's root or a package's", path: /(?:^|\/)THIRD-PARTY-NOTICES\.md$/, how: "MADE", from: "the build that ships the code of others" },
  { kind: "the workspace's own README", lives: "`.spndevex/README.md`", path: /^\.spndevex\/README\.md$/, how: "MADE", from: "`spnutils workspace init` and `workspace agent-sync`" },
  // Records.
  { kind: "a text of a record", lives: "`data/**/records/<record-type>/<id>/<field>.md`", path: /(?:^|\/)(?:data|content)\/.*\/records\/.+\/(?:body|note)\.md$/, how: "WRITTEN", templates: [], from: "the template of its page type, in the table above; a record type of your own takes the closest one, or the blocks reference alone" },
  { kind: "a message in a sample conversation", lives: "`data/**/records/support-message/<id>/words.md`", path: /\/records\/.+\/words\.md$/, how: "NONE", from: "it is what one person said, in their words" },
  { kind: "a dataset's or a site's README", lives: "`data/datasets/<code>/`, `data/sites/<code>/`", path: /(?:^|\/)data\/(?:.*\/)?README\.md$/, how: "WRITTEN", templates: ["docs/readmes/dataset-readme-template.md"] },
  { kind: "where media came from and its licence", lives: "`LICENSES.md` or `SOURCES.md` beside the files", path: /(?:^|\/)(?:LICENSES?|SOURCES?)\.md$/, how: "NONE", from: "one section for each folder of files: the source, the day its licence was read, and what the licence asks" },
  // The docs tree.
  { kind: "a runbook", lives: "a `runbooks/` folder of the docs tree or of a plugin", path: /(?:^|\/)(?:runbooks?\/.+|[^/]*runbook[^/]*)\.md$/, how: "WRITTEN", templates: ["runbook/runbook-template.md"] },
  { kind: "the concept", lives: "`CONCEPT.md`", path: /(?:^|\/)CONCEPT\.md$/, how: "WRITTEN", templates: ["docs/concept/concept-template.md"], from: "then `spnutils repo docs concept` makes the parts it draws from the Purpose pages" },
  { kind: "the Purpose pages", lives: `\`docs/${SEAT.purpose}/\``, path: /(?:^|\/)docs\/01-[^/]+\/(?!README)[^/]+\.md$/, how: "WRITTEN", templates: ["why", "vision", "who", "what", "how", "goals"].map((one) => `docs/purpose/${one}-template.md`) },
  { kind: "the Purpose README", lives: `\`docs/${SEAT.purpose}/README.md\``, path: /(?:^|\/)docs\/01-[^/]+\/README\.md$/, how: "WRITTEN", templates: ["docs/purpose/readme-template.md", "docs/purpose/starter-template.md"] },
  { kind: "a folder's README in the docs tree", lives: "`docs/<seat>/**/README.md`", path: /(?:^|\/)docs\/0[2-5]-[^/]+\/(?:.*\/)?README\.md$/, how: "WRITTEN", templates: ["docs/readmes/section-readme-template.md", "docs/readmes/area-readme-template.md", "docs/readmes/domain-readme-template.md", "docs/readmes/subdomain-readme-template.md"], from: "by the folder's depth" },
  { kind: "a Compass", lives: `\`docs/${SEAT.constructs}/compass.md\`, and one for each product`, path: /(?:^|\/)docs\/02-[^/]+\/(?:.*\/)?compass\.md$/, how: "WRITTEN", templates: ["docs/compass/compass-organization-template.md", "docs/compass/compass-product-template.md"] },
  { kind: "a construct", lives: `\`docs/${SEAT.constructs}/\``, path: /(?:^|\/)docs\/02-[^/]+\/.+\.md$/, how: "WRITTEN", templates: [`docs/${CONSTRUCT_PAGES}/construct-template.md`, `docs/${CONSTRUCT_PAGES}/design-language-construct-template.md`, `docs/${CONSTRUCT_PAGES}/design-language-reference-template.md`], from: "the last two for a design language's own pages" },
  { kind: "a behaviours file", lives: `\`docs/${SEAT.behaviors}/\``, path: /(?:^|\/)docs\/03-[^/]+\/.+\.md$/, how: "WRITTEN", templates: ["docs/behaviors/behaviors-template.md"] },
  { kind: "a capability chapter", lives: `\`docs/${SEAT.capabilities}/\``, path: /(?:^|\/)docs\/04-[^/]+\/.+\.md$/, how: "WRITTEN", templates: ["docs/capabilities/capability-template.md", "docs/capabilities/standard-template.md", "docs/capabilities/design-language-capability-template.md"], from: "the second for a chapter of rules, the third for a design language's" },
  { kind: "a register", lives: `\`docs/${POCKET.registers}/\``, path: new RegExp(`(?:^|/)docs/${POCKET.registers}/.+\\.md$`), how: "WRITTEN", templates: [`docs/${POCKET.registers}/register-template.md`] },
  { kind: "the docs map", lives: "`docs/README.md`", path: /(?:^|\/)docs\/README\.md$/, how: "NONE", from: "one table: each folder of the tree and the question it answers" },
  // The plugins.
  { kind: "a skill", lives: "`skills/<name>/SKILL.md`", path: /(?:^|\/)skills\/[^/]+\/SKILL\.md$/, how: "WRITTEN", templates: ["plugin/skill-template.md"] },
  { kind: "a step of a skill", lives: "`skills/<name>/steps/<step>.md`", path: /(?:^|\/)skills\/[^/]+\/(?:steps\/.+|[^/]+)\.md$/, how: "WRITTEN", templates: ["plugin/step-template.md"] },
  { kind: "a helper agent", lives: "`agents/<name>.md`", path: /(?:^|\/)agents\/[^/]+\.md$/, how: "WRITTEN", templates: ["plugin/agent-template.md"] },
  { kind: "a lens", lives: "`refs/**/lenses/`", path: /(?:^|\/)refs\/(?:.*\/)?lenses\/.+\.md$/, how: "WRITTEN", templates: ["plugin/lens-template.md"] },
  { kind: "a reference of a plugin", lives: "`refs/`", path: /(?:^|\/)refs\/.+\.md$/, how: "WRITTEN", templates: ["plugin/ref-template.md"] },
  // A workstream's own files.
  { kind: "an arc's plan, a handover, an order", lives: "the arc's notes, in a workstream of the old shape", path: /\/notes\/.+\.md$/, how: "WRITTEN", templates: ["workstream/plan-template.md", "workstream/handover-template.md", "workstream/order-template.md"], from: "a handover is also the reply that ends a window, and an order of the new shape comes from `spn-devex workstream order brief`" },
  { kind: "an arc's record", lives: "`arcs/<arc>/`", path: /\/arcs\/.+\.md$/, how: "MADE", templates: ["workstream/arc-record-template.md"], from: "the `workstream` commands; read the template to know the files" },
  // Beside code.
  { kind: "a repository's, an app's or a package's README", lives: "beside its manifest", path: /(?:^|\/)README\.md$/, how: "MADE", from: "`spnutils apps scaffold`, `infra scaffold` or `workspace init` writes the first one from its own template, and it is yours from then on; keep its headings when you add to it" },
  { kind: "a package's changelog", lives: "`CHANGELOG.md` beside its manifest", path: /(?:^|\/)CHANGELOG\.md$/, how: "NONE", from: "a line under *Unreleased* for each change a consumer meets: what it is, then what they do. A breaking one says so first" },
  { kind: "how to contribute", lives: "`CONTRIBUTING.md`", path: /(?:^|\/)CONTRIBUTING\.md$/, how: "NONE", from: "one page for a repository, and it links the guides and repeats none of them" },
  { kind: "a list a package's code cites", lives: "`packages/<package>/docs/`", path: /(?:^|\/)packages\/[^/]+\/docs\/[^/]+\.md$/, how: "NONE", from: "its first paragraph says what a row is and when one leaves; the code that follows a row names the file" },
  { kind: "a page a command copies out", lives: "`assets/` of the app that ships the command", path: /(?:^|\/)apps\/[^/]+\/assets\/.+\.md$/, how: "NONE", from: "it is written for the person who finds it where the command puts it: what the folder is, and what may be changed in it" },
  { kind: "sample words a showcase draws", lives: "`public/content/`, or beside the showcase's example", path: /(?:^|\/)(?:public\/content|modules\/showcase)\/(?:.*\/)?[^/]+\.md$/, how: "NONE", from: "it shows a block at work, in the words of the sample brand; the template of the page it stands for says how it reads" },
];

/** The kind of a Markdown file by its path in its repository; null where the map does not know it. */
export function markdownKindOf(path: string): FileKind | null {
  const norm = path.split("\\").join("/");
  return norm.endsWith(".md") ? FILE_KINDS.find((one) => one.path.test(norm)) ?? null : null;
}

/** A record a command writes whole that still has a template: the file is JSON, so no path of the map reaches it. */
const COMMAND_RECORDS = [{ write: "the organization record", template: `${POCKET.artifacts}/data/organization-record-template.md` }];

/** Every template the map names, by its file below the templates folder. */
export function namedTemplates(): string[] {
  return [...new Set([...[...PAGE_KINDS, ...FILE_KINDS].flatMap((one) => one.templates ?? []), ...COMMAND_RECORDS.map((one) => one.template)])].sort();
}

const WORDS: Record<PageWords, string> = { WRITTEN: "written", WRITTEN_AND_DRAWN: "written and drawn", DRAWN: "drawn" };
const HOW: Record<FileFrom, string> = { WRITTEN: "written", MADE: "made", NONE: "written, no template" };
const code = (names: string[]): string => names.map((one) => `\`${one}\``).join(" · ");

/** The map as Markdown, for an index that sits beside the templates. `files` are the names below the templates folder. */
export function renderKinds(files: string[]): string[] {
  const samples = (templates: string[]): string => code(templates.map((one) => one.replace(/-template\.md$/, "-sample.md")).filter((one) => files.includes(one)).map((one) => basename(one)));
  // Page types of one site that are drawn from the same thing share a row.
  const pages: PageKind[][] = [];
  for (const one of PAGE_KINDS) {
    const same = one.words === "DRAWN" && !one.type ? pages.find(([first]) => first.site === one.site && first.words === "DRAWN" && !first.type && first.held === one.held) : undefined;
    if (same) same.push(one); else pages.push([one]);
  }
  // A row that every site repeats is told once.
  const cells = pages.map((row) => ({ site: row[0].site, rest: `${row.map((one) => `\`${one.page}\`${one.type ? `, \`${one.type}\`` : ""}`).join(" · ")} | ${WORDS[row[0].words]} | ${row[0].held} | ${code(row[0].templates)} | ${samples(row[0].templates)}` }));
  const all = [...new Set(PAGE_KINDS.map((one) => one.site))];
  const shared = new Map<string, string[]>();
  for (const { site, rest } of cells) shared.set(rest, [...(shared.get(rest) ?? []), site]);
  const everySite = (sites: string[]): boolean => sites.length >= all.length - 1;
  const rows = [
    ...cells.filter(({ rest }) => !everySite(shared.get(rest) ?? [])).map(({ site, rest }) => `| \`${site}\` | ${rest} |`),
    ...[...shared].filter(([, sites]) => everySite(sites)).map(([rest, sites]) => {
      const without = all.filter((one) => !sites.includes(one));
      return `| every site${without.length ? ` but ${code(without)}` : ""} | ${rest} |`;
    }),
  ];
  return [
    "## A page of a site",
    "",
    "The site owns the layout: the head, the rail, the drawn sections and their order. A writer owns the words of the written part and nothing else. *Written and drawn* means the page adds what its records hold beside your words, so you never type a status, a count or a list the records already have. A sample stands beside its template.",
    "",
    "| Site | Page | Its words | Where they live, or what it is drawn from | Template | Sample |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
    "## Every other Markdown file",
    "",
    "Written means you write it, from its template where it has one. Made means a command writes it, so an edit by hand is lost at the next run, unless the note says the file is yours after the first.",
    "",
    "| File | Lives | How it comes to be | Template | Sample | Note |",
    "| --- | --- | --- | --- | --- | --- |",
    ...FILE_KINDS.map((one) => `| ${one.kind} | ${one.lives} | ${HOW[one.how]} | ${code(one.templates ?? [])} | ${samples(one.templates ?? [])} | ${one.from ?? ""} |`),
    "",
    "## A record written by a command",
    "",
    "A command writes the record, so there is no page to copy. Its template shows every member and what to ask before writing it.",
    "",
    "| You write | Template |",
    "| --- | --- |",
    ...COMMAND_RECORDS.map((one) => `| ${one.write} | \`${one.template}\` |`),
    "",
    "## Samples with no template",
    "",
    "Records and showcase cases are data, so they have no page to copy. Each has a finished sample that shows how full a set should be.",
    "",
    "| You write | Sample |",
    "| --- | --- |",
    `| the records of one type | \`${POCKET.artifacts}/data/records-sample.md\` |`,
    `| the showcase cases of one unit | \`${POCKET.artifacts}/surface/cases-sample.md\` |`,
    "",
  ];
}
