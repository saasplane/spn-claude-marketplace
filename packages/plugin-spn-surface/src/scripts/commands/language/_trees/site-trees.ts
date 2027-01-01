// The drawings of a language's own Surface site: one stored tree for each layout, each case of a page kind, each container and widget kind
// with every case one below another, and each category's media, motion and words (RULE.SUPPORT.SURFACE.643). The pages are the ones
// `samples write` draws; here each is the contract's own tree (`SPSurfaceTree`), which the site's page draws where the kind is written.
import { type Options, screensOf, wrapperOf } from "./draw.ts";
import type { CatKind, Entry, Page, Tree } from "./types.ts";

type FamilyPage = Page & { family: string };

/** One drawing: the category, the part, the kind (`ALL` for a page that shows its part whole), the case, and the tree. */
export type SiteTree = { category: string; part: string; kind: string; case: string; tree: Tree };

const PLACES: Record<string, string> = { column: "COLUMN", row: "ROW", grid: "GRID" };

/** A composed node in the contract's form: words are a TEXT node, a placement is ROW, COLUMN or GRID, a picture's place is SLOT. */
export function contractNode(node: unknown, isChild: boolean): unknown {
  if (typeof node === "string") return isChild ? { unit: "TEXT", props: { text: node }, children: [] } : node;
  if (Array.isArray(node)) return node.map((one) => contractNode(one, isChild));
  if (node === null || typeof node !== "object") return node;
  const held = node as Tree;
  const children = Array.isArray(held.children) ? held.children.filter((one: unknown) => one !== null && one !== undefined && one !== false).map((one: unknown) => contractNode(one, true)) : undefined;
  if (typeof held.unit !== "string" && typeof held.place === "string" && PLACES[held.place]) {
    const { place, children: _children, note, ...props } = held;
    return { unit: PLACES[place as string], props: contractNode(props, false), children: children ?? [], ...(typeof note === "string" ? { note } : {}) };
  }
  if (typeof held.unit !== "string" && typeof held.slot === "string") {
    const { slot, ...props } = held;
    return { unit: "SLOT", props: { id: slot, ...props }, children: [] };
  }
  const out: Tree = {};
  for (const [key, value] of Object.entries(held)) if (key !== "children") out[key] = contractNode(value, false);
  if (typeof held.unit === "string") { out.props ??= {}; out.children = children ?? []; } else if (children) out.children = children;
  return out;
}

const treeOf = (category: string, title: string, sections: Tree[]): Tree => ({ title, category, notes: [], sections: sections.map((one) => contractNode(one, true)) as Tree[] });

const plain = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** The kind an entry draws, by the words its page gives it: the catalogue's title, or the code said as words. */
export const kindOf = (entry: Entry, kinds: CatKind[]): CatKind | undefined => {
  const said = plain(entry.kind.split(" · ")[0]);
  return kinds.find((kind) => plain(kind.title ?? "") === said || plain(kind.code) === said);
};

/** Every drawing of the site's category pages, in the catalogue's order. An entry the design system cannot draw is left out, and `skipped` names it. */
export function siteTrees(pages: FamilyPage[], catalogue: Options["catalogue"]): { trees: SiteTree[]; skipped: string[] } {
  const trees: SiteTree[] = [];
  const skipped: string[] = [];
  for (const page of pages) {
    if (page.category === "SHARED") continue;
    const kinds = (catalogue.categories[page.category]?.[page.part] ?? []).filter((kind) => page.kinds.includes(kind.code));
    const add = (kind: string, one: string, title: string, sections: Tree[]): void => { trees.push({ category: page.category, part: page.part, kind, case: one, tree: treeOf(page.category, title, sections) }); };
    if (page.part === "LAYOUTS" || page.part === "PAGES") {
      for (const screen of screensOf(page)) {
        const isOwnKind = page.part === "LAYOUTS" || page.kinds.length > 1;
        const [kind, one] = isOwnKind && screen.code !== "DEFAULT" ? screen.code.split(".") : [page.kinds[0], screen.code];
        const drawn = screen.entries.filter((entry) => !entry.planned);
        if (!drawn.length) { skipped.push(`${page.category} ${page.part} ${kind} ${one ?? "DEFAULT"}`); continue; }
        add(kind, one ?? "DEFAULT", screen.title, [wrapperOf(page, drawn.map((entry) => entry.node), screen.layout)]);
      }
      continue;
    }
    if (page.part === "CONTAINERS" || page.part === "WIDGETS") {
      for (const entry of page.entries) if (!entry.heading && !kindOf(entry, kinds)) skipped.push(`${page.category} ${page.part} ${entry.kind} ${entry.case} (no kind of the catalogue)`.replace(/ +/g, " "));
      for (const kind of kinds) {
        const mine = page.entries.filter((entry) => kindOf(entry, kinds) === kind);
        const drawn: Entry[] = [];
        mine.forEach((entry, at) => {
          if (entry.heading) { if (mine[at + 1] && !mine[at + 1].planned && !mine[at + 1].heading) drawn.push(entry); return; }
          if (entry.planned) skipped.push(`${page.category} ${page.part} ${kind.code} ${entry.case}`.trim()); else drawn.push(entry);
        });
        const cases = drawn.filter((entry) => !entry.heading);
        if (!cases.length) { if (!mine.length) skipped.push(`${page.category} ${page.part} ${kind.code} (no entry)`); continue; }
        add(kind.code, "ALL", kind.title, (cases.length > 1 ? drawn : cases).map((entry) => entry.node));
      }
      continue;
    }
    const drawn = page.entries.filter((entry) => !entry.planned);
    if (drawn.length) add("ALL", "ALL", page.title, drawn.map((entry) => entry.node));
  }
  return { trees, skipped };
}

/** The pictures the trees name, `<language>/<path>` each once. */
export function picturesOf(trees: SiteTree[]): Array<{ language: string; path: string }> {
  const found = new Map<string, { language: string; path: string }>();
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (!node || typeof node !== "object") return;
    const asset = (node as Tree).asset;
    if (asset && typeof asset.language === "string" && typeof asset.path === "string") found.set(`${asset.language}/${asset.path}`, { language: asset.language, path: asset.path });
    Object.values(node).forEach(walk);
  };
  trees.forEach((one) => walk(one.tree));
  return [...found.values()].sort((a, b) => `${a.language}/${a.path}`.localeCompare(`${b.language}/${b.path}`));
}
