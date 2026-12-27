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
    'typography',
    'Google dual-tone',
    'Source Han Sans',
    'Plus Jakarta Sans',
    'MiYoo',
    'MiYoo Canvas',
    'MiYoo Album',
    'MiYoo Memo',
    'MiYoo ToolHub',
    '米由',
    '米由设计',
    '米由设计系统',
    '米由相册',
    '米由妙记',
    '米由工具箱',
    'optical lift',
    'motion',
    'supergraphic',
    'avatar',
    'sticker',
    'mcp',
  ],
  description:
    'Rules, dual-layer ZH/EN logotype construction specification, kinetic identity slots, asset manifest, and read-only MCP lookup for MiYoo brand marks, ecosystem product lockups, Iris Balanced palette, product illustrations, and 3D buddy assets.',
  sections: [
    {
      id: 'positioning',
      title: 'Positioning & ecosystem naming (SSOT)',
      content: [
        {
          type: 'prose',
          text: 'MiYoo (米由) is the master brand spanning MiYoo Canvas (米由设计), MiYoo Design System (米由设计系统 / MiYoo Design), MiYoo Album (米由相册), and MiYoo Memo (米由妙记). Chinese and English titles and lockups must remain strictly separated by locale (never mix ZH + EN in a single title or lockup), and public surfaces never display personal names.',
        },
        {
          type: 'prose',
          text: 'Mother-brand color Iris Balanced (#764FD1) is strictly decoupled from product UI themes: MiYoo Album (miyooTheme, #3E481D / #F0F0E0) and MiYoo Canvas (canvasTheme, #18181B / #F2F2F4).',
        },
      ],
    },
    {
      id: 'typography-construction',
      title: 'Bilingual logotype specification (v2.1 · Google Dual-Tone)',
      content: [
        {
          type: 'prose',
          text: 'Generated deterministically by scripts/generate-brand-wordmarks.swift using macOS CoreText pure-vector <path> output (zero rounding/bevels, zero runtime font dependency). Chinese uses Source Han Sans CN (SIL OFL 1.1): mother brand 米由 interpolates Medium 500 30% toward Bold 700 (~560) with razor-sharp native corners, flattened and baseline-grounded enclosed frames (由 flush with 米 at miBottomY = -81.7u; 相 / 箱 / 目 grounded with invariant stroke thickness), 0.95x architectural horizontal condensation, and -22u tracking; product suffixes (设计系统 / 设计 / 相册 / 妙记 / 工具箱) step down to Regular 400 with a 0.24em gap and dual-tone colors (#5E5368 plum / #B8AEBF reverse / #000000 mono).',
        },
        {
          type: 'prose',
          text: 'English uses Plus Jakarta Sans (SIL OFL 1.1): mother brand MiYoo / MiYoó uses Bold (700) with optical kerning deltas over GPOS (i-Y -12u, Y-o -30u, o-o -24u); only standalone MiYoó / MiYóo carry the exact SG-02 horizontal-edge parallelogram Iris acute slash (w:h:dx = 86:102:116, #764FD1 plum / #B091E2 reverse / #000000 mono). All suffixed product lockups (MiYoo Design, MiYoo Canvas, MiYoo Album, MiYoo Memo, MiYoo ToolHub) use plain unaccented MiYoo plus Regular 400 dual-tone suffixes.',
        },
      ],
    },
    {
      id: 'marks-and-rules',
      title: 'Mark selection, optical lift & kinetic slots',
      content: [
        {
          type: 'prose',
          text: 'Horizontal lockups align wordmark optical center to capsule mass cy = 132.5 (59.4% of mark height) at 0.67H for Chinese / short English and 0.64H for suffixed English lockups. Inside enclosed containers (App Icon, circular avatar, favicon), lift the graphic mark by +7% of container height instead of bounding-box centering because 94.15% of ink mass sits in the lower 70% capsule body.',
        },
        {
          type: 'prose',
          text: 'Kinetic identity slots follow Google Flat Kinetic Geometry with Expressive Technical Drafting under-ink guides (static 2D orthographic view, draw-on & retract construction grid, corner crosshairs, live +7% lift ruler, elastic baseline ticks, light #EFEAE2 / dark #18141F stages): /brand hero runs a 22.7s seamless 5-product loop direct to 3 dots (米由设计系统 / 米由设计 / 米由相册 / 米由妙记 / 米由工具箱 ↔ MiYoo Design System / MiYoo Canvas / MiYoo Album / MiYoo Memo / MiYoo ToolHub), while the homepage #brand-showcase runs a 12.0s pure mother-brand horizontal-to-vertical stacked lockup transition (图形 + 米由 / MiYoo → centered vertical axis & clearance band → stacked hold).',
        },
      ],
    },
    {
      id: 'mcp-access',
      title: 'Programmatic & MCP access',
      content: [
        {
          type: 'prose',
          text: 'Fetch the machine-readable manifest at /brand/manifest.json, or call the read-only Streamable HTTP MCP endpoint at /mcp/brand supporting brand_list and brand_get (including mark-primary, lockup-zh-horizontal, lockup-zh-system, lockup-zh-album, lockup-zh-memo, lockup-en-canvas, lockup-en-system, lockup-en-album, lockup-en-memo, and motion-brand-loop).',
        },
        {
          type: 'code',
          lang: 'json',
          code: '{\n  "jsonrpc": "2.0",\n  "id": 1,\n  "method": "tools/call",\n  "params": {\n    "name": "brand_get",\n    "arguments": { "id": "lockup-zh-memo", "variant": "plum", "inlineSvg": true }\n  }\n}',
        },
      ],
    },
  ],
};
