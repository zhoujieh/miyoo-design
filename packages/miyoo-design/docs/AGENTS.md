# Documentation authoring rules

- Write discoverable reference documents as `*.doc.mjs` files.
- Type each exported document with the matching type from
  `@astryxdesign/cli/authoring` (for example, `ReferenceDoc`).
- Keep package paths, commands, and public imports grounded in the repository's
  current CLI and package contracts.
- Mark unapproved or temporary design decisions as pending; do not infer brand
  choices from playground examples or theme picker state.
- Do not document product-specific components until they exist in this package.
