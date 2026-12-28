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
          text: 'Brand story ("Me & You" / 米由): from quiet craft to shared order — built for me and you (从细微日常生发秩序，让「我」与「你」更顺手地相连). 米由 sounds like "Me & You" (日常细微颗粒生发秩序，在创作者与 AI、家人与工具之间搭桥); the twin-dot capsule oo pairs an independent "me" and "you" in sync; and the 40° rising-tone accent ó nods to the second tone of 由 (yóu) with quiet warmth inside a disciplined system.',
        },
        {
          type: 'prose',
          text: 'Mother-brand color Iris Balanced (#764FD1) is strictly decoupled from product UI themes and independent sub-brands: MiYoo Album (miyooTheme, #3E481D / #F0F0E0), MiYoo Canvas (canvasTheme, #18181B / #F2F2F4), and MiYoo Memo sub-brand v2.0 (warm terracotta #B95B20 light / #D97A42 dark, pebble chat-bubble mark sharing the 40° acute stroke and dual-tone wordmark genes).',
        },
      ],
    },
    {
      id: 'portal-neutral-palette',
      title:
        'Unified web portal color & emphasis standard (miyoox.com / design.miyoox.com / canvas.miyoox.com)',
      content: [
        {
          type: 'prose',
          text: '96%+ neutral monochrome base (1–2% barely perceptible cool violet bias): page grounds, alternating bands, card surfaces, hairlines, typography, and routine hover/active states across miyoox.com, design.miyoox.com, and canvas.miyoox.com must stay crisp neutral black, white, and gray. Light base uses #F8F8FA / #F2F1F5 / #EFEFF3 / #E8E7EC / #FFFFFF with ink #141318 / #52505A / #706E79 and hairline #E4E3E9 (dark alternating bands #111115 / #0D0D11). Dark base uses #0A0A0D / #121217 / #0D0D11 / #111116 with surfaces #18181E / #1F1F26 / #272730 and ink #F5F5F7 / #A3A2AC / #787782.',
        },
        {
          type: 'prose',
          text: 'Iris Balanced (#764FD1 light / #B091E2 dark) is strictly capped at <= 2% as a single focal emphasis accent: reserved exclusively for the hero primary CTA, brand mark / MiYoó / oó 40° acute slash, key progress bars and active topology beams, core Slider/Switch active states, and minimal live status dots. Full-screen purple glows, particles, or aurora backdrops, large purple card plates, and purple-tinted routine nav pills, tabs, or hover states are prohibited.',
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
          text: 'English uses Plus Jakarta Sans (SIL OFL 1.1): mother brand MiYoo uses Bold (700) with optical kerning deltas over GPOS (i-Y -12u, Y-o -30u, o-o -24u). Single-accent focus rule: ONLY standalone MiYoó wordmarks (no graphic mark) carry the unified 40° horizontal-edge parallelogram Iris acute slash anchored to OpticalLensCanvas.tsx oó as the single geometric SSOT (centerX = cx + 0.1846W, bottomY = maxY + 0.0615H, height = 0.2359H, w:h:dx = 0.088:0.092:0.112, #764FD1 plum / #B091E2 reverse / #000000 mono). All graphic+text lockups (horizontal, vertical, product) and suffixed product names (MiYoo Design, MiYoo Canvas, MiYoo Album, MiYoo Memo, MiYoo ToolHub) use plain unaccented MiYoo plus Regular 400 dual-tone suffixes.',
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
