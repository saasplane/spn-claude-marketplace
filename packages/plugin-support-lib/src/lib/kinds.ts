// RESTATES: spn-foundation docs/04-capabilities/02-support/03-apps/06-tests/README.md § Kind decides the tier
// The chapter is the source of truth; a change is made there first, then here, in the same change.

// This table lives once, in the shared support-lib folder; spn-devex and spn-apps each import it by
// relative path. In the builder workspace a case holds it to the toolchain's own kind table, member
// for member.

/** The tiers each kind owes — a floor, never a ceiling. A kind absent here owes nothing this tool can name. */
export const OWED_TIERS: Readonly<Record<string, readonly string[]>> = Object.freeze({
  // PACKAGE is the release-only tier: a node made the way a consumer makes one, built against the packages as released.
  TOOLCHAIN: ["UNIT", "PACKAGE"],
  SUPPORT_UNIVERSAL: ["UNIT"],
  // A contract alone — a module's, Support's or one shared by several — owes unit, like the universal support kind.
  CONTRACT: ["UNIT"],
  // INTEGRATION is carried where the package fronts a resource, and the kind does not owe it.
  SUPPORT_SERVER: ["UNIT"],
  SUPPORT_WEB: ["UNIT", "COMPONENT"],
  MODULE_SERVER: ["UNIT"],
  MODULE_WEB: ["UNIT"],
  // No JOURNEY: a journey is a person at a screen, and an APP_SERVER deploys none.
  APP_SERVER: ["CONTRACT"],
  APP_WEB: ["JOURNEY", "COMPONENT"],
  APP_UTILITY: ["UNIT", "INTEGRATION", "PACKAGE"],
  // Its live-service suite is its service's contract tier, in `tests/contract/`, and reports under that name.
  CLIENT_API: ["CONTRACT"],
});

/** The tier ladder, in the book's order. A measurement lists tiers in this order. */
export const TIERS = Object.freeze(["UNIT", "INTEGRATION", "CONTRACT", "COMPONENT", "JOURNEY", "PACKAGE"]);

/** What a kind owes, or nothing for a kind this table does not name. */
export const owedBy = (kind: string | null): readonly string[] => (kind === null ? [] : OWED_TIERS[kind] ?? []);
