// Copyright (c) MiYoo.

/** @type {import('@astryxdesign/cli/authoring').ReferenceDoc} */
export const docs = {
  name: 'miyoo-brand',
  title: 'MiYoo Brand Identity & Asset Usage',
  category: 'guide',
  keywords: [
    'brand',
    'logo',
    'wordmark',
    'lockup',
    'MiYoo',
    '米由设计',
    'optical lift',
    'supergraphic',
    'avatar',
    'sticker',
    'mcp',
  ],
  description:
    'Rules, asset manifest, and read-only MCP lookup for MiYoo brand marks, wordmarks, Iris Balanced palette, product illustrations, and 3D buddy assets.',
  sections: [
    {
      id: 'positioning',
      title: 'Positioning & naming',
      content: [
        {
          type: 'prose',
          text: 'MiYoo (米由设计) is an independent design brand and design-system studio. Visual wordmarks may carry the tone accent on the first "o" (MiYóo) or trailing "ó" (MiYoó) to echo 由 (yóu), while technical identifiers, repository names, packages, and domains remain plain MiYoo. Never place the accent on "i".',
        },
        {
          type: 'prose',
          text: 'Mother-brand color Iris Balanced (#764FD1) is strictly decoupled from product UI themes: MiYoo Album (miyooTheme, #3E481D / #F0F0E0) and MiYoo Canvas (canvasTheme, #18181B / #F2F2F4).',
        },
      ],
    },
    {
      id: 'marks-and-rules',
      title: 'Mark selection & optical rules',
      content: [
        {
          type: 'prose',
          text: 'Chinese and English lockups stand independently — never stack or lock ZH + EN together. Use the graphic mark alone in top nav bars and collapsed sidebars (min height 16px), standalone wordmarks in footers (ZH min 16px, EN min 15px), and full lockups in editorial headers and documentation covers.',
        },
        {
          type: 'prose',
          text: 'Inside enclosed containers (App Icon, circular avatar, favicon), lift the graphic mark by +7% of container height instead of bounding-box centering because 94.15% of ink mass sits in the lower 70% capsule body.',
        },
        {
          type: 'prose',
          text: 'Collateral discipline: prefer zero drop shadows, keep container nesting <= 1 level, use neutral warm paper (#F7F3EE) or obsidian plum (#110E15) surfaces with a single Iris focal accent, and place one focal motif per oó supergraphic plate.',
        },
      ],
    },
    {
      id: 'mcp-access',
      title: 'Programmatic & MCP access',
      content: [
        {
          type: 'prose',
          text: 'Fetch the machine-readable manifest at /brand/manifest.json, or call the read-only Streamable HTTP MCP endpoint at /mcp/brand supporting brand_list and brand_get (with optional inline SVG source for vector assets).',
        },
        {
          type: 'code',
          lang: 'json',
          code: '{\n  "jsonrpc": "2.0",\n  "id": 1,\n  "method": "tools/call",\n  "params": {\n    "name": "brand_get",\n    "arguments": { "id": "mark-primary", "variant": "plum", "inlineSvg": true }\n  }\n}',
        },
      ],
    },
  ],
};
