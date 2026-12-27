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
    'C1',
    'MiYoo',
    'MiYoo Canvas',
    'MiYoo Album',
    'MiYoo Memo',
    '米由',
    '米由设计',
    '米由设计系统',
    '米由相册',
    '米由妙记',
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
      title: 'Bilingual logotype construction specification (v1.2)',
      content: [
        {
          type: 'prose',
          text: 'Chinese custom logotypes follow the C1 Engraved Humanist system (雕版骨力人文体) governed by a strict two-layer rulebook (brand/logos/TYPOGRAPHY-CONSTRUCTION-SPEC.md): (1) Skeleton layer — every character maps onto the Mainland China GF 0011-2009 / GB 18030 standard skeleton (Source Han Sans SC 1000 UPM) inside a 910x910 master box to enforce correct stroke topology (e.g., hookless upright vertical in 少/妙, left-extended / right-tucked +28u horizontal nib in 女, and 1:2.07 compact-top / spacious-bowl ratio in 记-己); (2) C1 parametric layer — 1:1.80 stroke weight contrast (108–120u pillars, 66–74u beams, 84–88u dense crossing diagonals), +-4.2u concave waists, -4.6 deg slanted pillar caps, 8 deg sculpted 横折 shoulders, +38u seal/pillar feet, verbatim radical reuse, and zero-overlap boolean-unioned single contours.',
        },
        {
          type: 'prose',
          text: 'English logotypes use outlined Plus Jakarta Sans Bold (700) tightened by -0.05em (-0.045em on product suffixes). Only standalone mother-brand wordmarks may carry the tone accent (MiYoó horizontally or MiYóo vertically; never on "i"). Product and system lockups (MiYoo Canvas, MiYoo Design, MiYoo Album, MiYoo Memo) always use plain unaccented MiYoo.',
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
          text: 'Kinetic identity slots follow Google Flat Kinetic Geometry with Expressive Technical Drafting under-ink guides (static 2D orthographic view, draw-on & retract construction grid, corner crosshairs, live +7% lift ruler, elastic baseline ticks, light #EFEAE2 / dark #18141F stages): /brand hero runs a 22.7s seamless 5-product loop direct to 3 dots (米由设计系统 / 米由设计 / 米由相册 / 米由妙记 / 米由工具箱 ↔ MiYoo Design System / MiYoo Canvas / MiYoo Album / MiYoo Memo / ToolHub), while the homepage #brand-showcase runs a 12.0s pure mother-brand horizontal-to-vertical stacked lockup transition (图形 + 米由 / MiYoo → centered vertical axis & clearance band → stacked hold).',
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
