// Copyright (c) Meta Platforms, Inc. and affiliates.

/** Agent-facing guidance for the independently maintained design system. */
export function GET() {
  const body = `# MiYoo Design · 米由设计系统

MiYoo Design is a private design system for real product work.
It provides themes, reusable components, templates, and development guidance.
The current product consumer is MiYoo Album (React 19).

Before generating UI, read the current project's AGENTS.md and use the
installed MiYoo asset package's manifest, components, and documentation.
The underlying Astryx CLI is a technical dependency, not this site's brand.
Query the actual installed-version APIs with:

    npx @astryxdesign/cli component --list
    npx @astryxdesign/cli component Button
    npx @astryxdesign/cli docs theme

Keep actual @astryxdesign/* import paths and other technical identifiers.
Do not invent MiYoo replacements for upstream API paths.
Upstream historical blogs and marketing are not MiYoo documentation.
`;
  return new Response(body, {
    headers: {'content-type': 'text/plain; charset=utf-8'},
  });
}
