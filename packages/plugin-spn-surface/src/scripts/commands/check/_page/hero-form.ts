// A HERO FORM IS THE ONE ITS MEDIA CALLS FOR. A scene stands behind the words (BACKDROP), one picture stands at their end (END),
// and a wide picture or two panes stand under them (BOTTOM); a hero in another form crops or crowds its drawing.
import { type Page, refusal } from "./page.ts";

const FORM: Record<string, string> = { scene: "BACKDROP", picture: "END", wide: "BOTTOM", panes: "BOTTOM" };
const SAID: Record<string, string> = { scene: "a scene", picture: "a picture", wide: "a wide picture", panes: "two panes" };

export function refusals(page: Page): string[] {
  const found: string[] = [];
  for (const unit of page.units) {
    // A feature's drawing is its media of the CUSTOM kind, the node the page gives in the media's place.
    const art = unit.props.media as { mtype?: string; node?: { kind?: string } } | undefined;
    const medium = art?.mtype === "CUSTOM" ? art.node : undefined;
    if (unit.name !== "DSFeature" || unit.props.pageLevel !== "PAGE" || !medium) continue;
    const kind = medium.kind ?? "picture";
    const want = FORM[kind];
    if (want && unit.props.mediaPlacement !== want) found.push(refusal("hero-form", unit.path, `${SAID[kind]} calls for mediaPlacement ${want}, the hero says ${String(unit.props.mediaPlacement ?? "none")}`));
  }
  return found;
}
