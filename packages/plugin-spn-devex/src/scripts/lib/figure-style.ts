// RESTATES: `docs/04-capabilities/01-devex/05-workspace/04-docs/07-figures.md` § A figure is an asset a site places.
// The chapter is the source of truth; a rule change is edited there first, then here.
//
// The drawing asset: what `docs figure draw` writes for one `dg` block. The drawing itself is the drawer's, unchanged;
// the asset stamps it with its spec's hash and gives it a style that reads on its own.
//
//   address   `<site folder>/assets/figures/<spec-hash>.svg`, the hash being the first 16 hex digits of the sha256 of the spec's
//             JSON with its keys sorted. A site finds the asset from the block alone.
//   style     a `<style data-figure-style="docs">` that carries only the rules for the classes the drawing uses. Every theme
//             variable in it goes through a fallback (`var(--draw-ink, #1b2430)`), and a `prefers-color-scheme: dark` block holds the
//             dark ones, so the file reads as an image on GitHub, where no page variable arrives. A site places the file
//             inline and removes this style: the theme draws it.

import { createHash } from "node:crypto";
import { FIGURE_RULES } from "./figure-rules.ts";

/** The spec with its keys sorted at every level, as compact JSON: one spec, one text, whatever order the author wrote its keys in. */
export function sortedJson(value: unknown): string {
  const sort = (held: unknown): unknown => {
    if (Array.isArray(held)) return held.map(sort);
    if (held !== null && typeof held === "object") {
      const record = held as Record<string, unknown>;
      return Object.fromEntries(Object.keys(record).sort().map((key) => [key, sort(record[key])]));
    }
    return held;
  };
  return JSON.stringify(sort(value));
}

/** The hash a spec's asset is named by and stamped with: 16 hex digits of the sha256 of its sorted JSON. */
export function specHash(spec: unknown): string {
  return createHash("sha256").update(sortedJson(spec)).digest("hex").slice(0, 16);
}

/** The folder, below a site's folder, that holds its figure assets. */
export const FIGURE_ASSET_DIR = "assets/figures";

// ---------------------------------------------------------------------------- the fallback values

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const hex = (c: Rgb): string => "#" + c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
/** `top` over `under` at `pct` percent, in sRGB: the book's own mixes, as flat values. */
const mix = (top: string, pct: number, under: string): string => {
  const a = rgb(top), b = rgb(under);
  return hex(a.map((n, i) => n * (pct / 100) + b[i] * (1 - pct / 100)) as Rgb);
};

type Palette = Record<string, string>;
function palette(dark: boolean): Palette {
  const fg = dark ? "#e8ecf2" : "#1b2430", bg = dark ? "#0f1319" : "#ffffff", card = dark ? "#151a22" : "#ffffff";
  const primary = dark ? "#4a9fd8" : "#084a75", primaryFg = dark ? "#7cc0ee" : "#084a75";
  const muted = dark ? "#a2abba" : "#5b6675", accent = dark ? primaryFg : primary, error = dark ? "#f08a80" : "#b42318";
  const plateEdge = mix(primary, 24, bg);
  return {
    // the theme's roles
    foreground: fg, "muted-foreground": muted, primary, "primary-fg": primaryFg, card, background: bg, border: dark ? "#2c3441" : "#d5dae1",
    error, success: dark ? "#5fd08f" : "#1a7f4b", warning: dark ? "#f59e3a" : "#a55000", info: dark ? "#6cc3de" : "#1b6a86",
    "success-subtle": dark ? "#12301f" : "#dff3e8", "warning-subtle": dark ? "#33200a" : "#fdebd3",
    "info-subtle": dark ? "#12262e" : "#dbeef4", "error-subtle": dark ? "#3a1814" : "#fbe4e1",
    "surface-brand": dark ? "#1f6fa8" : "#084a75", "fg-muted": muted, "fg-quiet": dark ? "#8a94a5" : "#7a8494", "surface-inset": dark ? "#1b212b" : "#eef1f5",
    "radius-sm": "4px", "radius-lg": "10px", "size-xs-radius": "3px", "size-sm-radius": "4px", "size-md-radius": "6px", "size-lg-radius": "8px", "size-xl-radius": "10px",
    "motion-hover": "0.15s",
    // the drawing scale
    "draw-ink": fg, "draw-muted": muted, "draw-accent": accent, "draw-ground": card, "draw-edge": mix(fg, 14, bg),
    "draw-plate": mix(primary, 4.5, bg), "draw-plate-edge": plateEdge, "draw-wire": mix(fg, 30, bg), "draw-warn": error,
    "draw-dash-color": muted, "draw-dot-color": dark ? mix(primaryFg, 40, bg) : plateEdge,
    "draw-dot-strong-color": dark ? mix(primaryFg, 55, bg) : mix(primary, 45, bg),
    "draw-shadow": dark ? "none" : "drop-shadow(0 1px 1px #1b24301f)",
    "draw-plate-on": mix(accent, 12, card), "draw-rule": dark ? "#2c3441" : "#d5dae1",
    "draw-violet": dark ? "#c9a3ee" : "#6d3a9c", "draw-violet-soft": dark ? "#251a30" : "#ece3f5",
    "draw-cyan": dark ? "#6cc3de" : "#1b6a86", "draw-cyan-soft": dark ? "#12262e" : "#dbeef4",
    "draw-pink": dark ? "#e592bd" : "#a0366d", "draw-pink-soft": dark ? "#2c1622" : "#f6e0ec",
    "draw-olive": dark ? "#b9c66a" : "#5a661c", "draw-olive-soft": dark ? "#22260f" : "#edf0d8",
    "draw-orange": dark ? "#f59e3a" : "#a55000", "draw-orange-soft": dark ? "#33200a" : "#fdebd3",
    "draw-stroke-detail": "0.75", "draw-stroke-line": "1", "draw-stroke-focus": "1.25", "draw-dash": "4 4", "draw-dot": "1 3",
    "draw-font-name": "system-ui, -apple-system, 'Segoe UI', sans-serif", "draw-font-mono": "ui-monospace, SFMono-Regular, Menlo, monospace",
    "draw-weight-name": "500", "draw-weight-detail": "400", "draw-weight-label": "600", "draw-track-label": "0.08em",
    "draw-text-name": "12px", "draw-text-detail": "10px", "draw-text-label": "9.5px",
  };
}

/** What the drawing's own `--sds-*` names read: each is the drawing token of the same meaning. */
const SDS: Record<string, string> = {
  dash: "draw-dash", "dash-color": "draw-dash-color", dot: "draw-dot", "dot-color": "draw-dot-color", "dot-strong": "draw-dot-strong-color",
  focus: "draw-accent", "font-mono": "draw-font-mono", "font-name": "draw-font-name", ground: "draw-ground", hair: "draw-plate-edge",
  ink: "draw-ink", plate: "draw-plate", "plate-on": "draw-plate-on", rule: "draw-rule", "stroke-detail": "draw-stroke-detail",
  "track-label": "draw-track-label", "text-label": "draw-text-label", "weight-label": "draw-weight-label", muted: "draw-muted",
  shadow: "draw-shadow", "stroke-focus": "draw-stroke-focus", "stroke-line": "draw-stroke-line", "text-detail": "draw-text-detail",
  "text-name": "draw-text-name", "tile-edge": "draw-edge", warn: "draw-warn", "weight-detail": "draw-weight-detail",
  "weight-name": "draw-weight-name", wire: "draw-wire",
};
/** Names a drawing's own `.dl-svg *` rule sets for what it holds, so they are read as they stand. */
const SET_INSIDE = new Set(["foreground", "card", "primary", "muted-foreground", "s-ink", "s-accent", "color-error-400", "color-info-300"]);

/**
 * The style a drawing carries: the rules for the classes it uses, every theme variable behind a fallback, and the dark values
 * under `prefers-color-scheme`. The text is one line a rule, and the same for the same drawing.
 */
export function figureStyle(svg: string): string {
  const used = new Set<string>();
  for (const m of svg.matchAll(/\bclass="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) used.add(c);
  const chosen = FIGURE_RULES.filter(([classes, css]) => {
    if (classes.length) return classes.some((c) => used.has(c));
    const attr = /\[data-corner='([a-z]+)'\]/g;
    const corners = [...css.matchAll(attr)].map((m) => m[1]);
    return corners.length === 0 || corners.some((c) => svg.includes(`data-corner="${c}"`));
  });
  const body = chosen.map(([, css]) => css).join("\n");
  const outside = new Set<string>();
  const rewritten = body.replace(/var\(--([a-z0-9-]+)/g, (all, name: string) => {
    if (name.startsWith("sds-") || SET_INSIDE.has(name)) return all;
    outside.add(name);
    return `var(--dlf-${name}`;
  });
  const names = [...new Set([...Object.keys(SDS).map((k) => SDS[k]), ...outside])].sort();
  const light = palette(false), dark = palette(true);
  const defs = (p: Palette): string => names.map((n) => `--dlf-${n}:var(--${n},${p[n] ?? "initial"})`).join(";");
  const sds = Object.keys(SDS).sort().map((k) => `--sds-${k}:var(--dlf-${SDS[k]})`).join(";");
  const differs = names.filter((n) => light[n] !== dark[n]);
  const darkDefs = differs.map((n) => `--dlf-${n}:var(--${n},${dark[n]})`).join(";");
  return [
    `.dl-svg{${defs(light)};${sds};display:block;width:100%;height:auto;margin:0}`,
    `@media (prefers-color-scheme:dark){.dl-svg{${darkDefs}}}`,
    rewritten,
  ].join("\n");
}

/**
 * The asset for one drawing: the drawer's `<svg>` as it is, given the namespace a file needs, the spec's hash and the style.
 * The root keeps its own attributes in their own order.
 */
export function figureAsset(svg: string, hash: string): string {
  const open = svg.match(/^<svg\b/);
  if (!open) throw new Error("a drawing starts with <svg");
  const rootEnd = svg.indexOf(">");
  const root = svg.slice(0, rootEnd).replace(/^<svg\b/, `<svg xmlns="http://www.w3.org/2000/svg" data-spec-hash="${hash}"`);
  return `${root}>\n<style data-figure-style="docs">\n${figureStyle(svg)}\n</style>${svg.slice(rootEnd + 1)}\n`;
}

/** The hash an asset file is stamped with, or null where it carries none. */
export function assetHash(text: string): string | null {
  return /^<svg\b[^>]*\bdata-spec-hash="([0-9a-f]+)"/.exec(text)?.[1] ?? null;
}
