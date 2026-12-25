<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/specs/surface/tokens/README.md",
        "section": null,
        "seen": "90cd7204"
      }
    ]
  }
}
-->

# The token spec

`sptokens.json` is every token the design system's blocks may read: each one by its family and its tier, with its job and its default values. It sits beside the catalogue (`../catalogue/`) and the design languages (`../languages/`), and it is data, so a tool reads it and nobody writes a token twice.

- **A token has one name**, in small letters with dashes, such as `surface-raised`, and no prefix. Each stack spells it by one fixed rule of its language (the web `--surface-raised`, a native stack `surfaceRaised`), and each stack's check refuses a name this file lacks.
- **A family** holds tokens that share a first word and a job (`size`, `surface`, `level`), with its `pattern` where its names are made by one (`size-<step>-<measure>`).
- **A tier** says where a family sits: `SEED`, `RAMPS`, `ROLES`, `SCALE`, or `ALIAS`. A block reads the roles and the scale, never the seed or a ramp. `ALIAS` is web only: the names a borrowed component reads, each pointing at a role.
- **A colour role** holds `light` and `dark`; any other token holds `value`. The values are the default theme's, and a stack computes its own from the seed and the temperature.

The shape is the Support contract's `SPSurfaceTokens`. The book's rules for it are in [the token spec](../../../04-capabilities/02-support/03-surface/02-architecture/01-core/01-common/02-token-spec.md) and [the tokens](../../../04-capabilities/02-support/03-surface/02-architecture/01-core/01-common/01-tokens.md).
