// RESTATES: RULE.SUPPORT.SURFACE.601 — spn-surface carries a copy of the book's token spec beside the catalogue
// (`src/refs/specs/surface/tokens/sptokens.json`), and what reads a token's name reads that copy alone.
//
// The token spec, typed as the contract's `SPSurfaceTokens` types it: families, each `{ code, title, tier, pattern, tokens }`,
// and each token `{ name, valueType, use, value, light, dark }`. A token has one name, in small letters with dashes and
// no prefix; the web spells it `--name`. A tier says where a family sits: SEED, RAMPS, ROLES, SCALE or ALIAS, and a block
// reads the roles and the scale, never the seed or a ramp. ALIAS is web only.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

export type TokenTier = "SEED" | "RAMPS" | "ROLES" | "SCALE" | "ALIAS";
export type Token = { name: string; valueType: string; use: string | null; value: unknown; light: unknown; dark: unknown };
export type TokenFamily = { code: string; title: string; tier: TokenTier; pattern: string | null; tokens: Token[] };
export type TokenSpec = { families: TokenFamily[] };

export const TOKENS_FILE = join("tokens", "sptokens.json");

/** The folder the copies of the book's specs sit in, `refs/specs/surface/`, unless a test names another. */
export function specsFolder(): string {
  return process.env.SPN_SURFACE_CATALOGUE_ROOT ?? resolve(import.meta.dirname, "..", "..", "refs", "specs", "surface");
}

/** The token spec this plugin carries, or null where this release carries none. */
export function readTokenSpec(folder: string = specsFolder()): TokenSpec | null {
  const file = join(folder, TOKENS_FILE);
  if (!existsSync(file)) return null;
  const read = JSON.parse(readFileSync(file, "utf8")) as Partial<TokenSpec>;
  return Array.isArray(read.families) ? { families: read.families } : null;
}

/** Every token of the spec by its name, with the family that holds it. */
export function tokensByName(spec: TokenSpec): Map<string, { token: Token; family: TokenFamily }> {
  const out = new Map<string, { token: Token; family: TokenFamily }>();
  for (const family of spec.families) for (const token of family.tokens) out.set(token.name, { token, family });
  return out;
}

/** The web spelling of a token's name: `--name`. */
export const webName = (name: string): string => `--${name}`;

/** The names a block may read: the roles and the scale, never the seed, a ramp or an alias. */
export function readableNames(spec: TokenSpec): string[] {
  return spec.families.filter((family) => family.tier === "ROLES" || family.tier === "SCALE").flatMap((family) => family.tokens.map((token) => token.name));
}
