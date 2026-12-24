// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * @file Read-only Streamable HTTP MCP endpoint for MiYoo brand assets.
 *
 * Exposes `brand_list` and `brand_get` backed by `public/brand/manifest.json`
 * so AI agents can query rules, dimensions, recommended scenes, download URLs,
 * and inline SVG sources without modifying upstream `@astryxdesign/cli`.
 */

import {readFile} from 'node:fs/promises';
import path from 'node:path';

interface BrandAssetRecord {
  id: string;
  category: string;
  locale: string;
  scenes: string[];
  titleZh: string;
  titleEn: string;
  minHeightPx?: number;
  aspectRatio?: string;
  opticalLift?: string;
  files: Record<string, string>;
}

interface BrandManifest {
  name: string;
  version: string;
  rules: string[];
  tokens: {css: string; json: string};
  assets: BrandAssetRecord[];
}

const PUBLIC_ROOT = path.join(process.cwd(), 'public');
const MANIFEST_PATH = path.join(PUBLIC_ROOT, 'brand', 'manifest.json');

const TOOLS = [
  {
    name: 'brand_list',
    description:
      'List MiYoo brand assets filtered by category, usage scene, or locale, along with global brand usage rules.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description:
            'Optional category filter: mark, lockup-horizontal, lockup-vertical, wordmark, endorsement, container, favicon, illustration, supergraphic, 3d, collateral.',
        },
        scene: {
          type: 'string',
          description:
            'Optional usage scene filter (e.g. top-nav, footer, favicon, app-icon, poster, empty-state).',
        },
        locale: {
          type: 'string',
          description: 'Optional locale filter: zh-CN, en, or neutral.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'brand_get',
    description:
      'Get metadata, download URLs, aspect ratio, minimum size, and optional inline SVG markup for a MiYoo brand asset by id.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {type: 'string', description: 'Asset id from brand_list.'},
        variant: {
          type: 'string',
          description:
            'Optional file variant key (e.g. plum, reverse, mono, layered, svg, light, dark).',
        },
        inlineSvg: {
          type: 'boolean',
          description:
            'If true and the resolved file is an SVG under public/, include its raw SVG markup.',
        },
      },
      required: ['id'],
      additionalProperties: false,
    },
  },
] as const;

async function loadManifest(): Promise<BrandManifest> {
  const raw = await readFile(MANIFEST_PATH, 'utf8');
  return JSON.parse(raw) as BrandManifest;
}

function jsonRpcResponse(id: unknown, result: unknown, status = 200) {
  return Response.json(
    {jsonrpc: '2.0', id: id ?? null, result},
    {status, headers: {'Cache-Control': 'no-store'}},
  );
}

function jsonRpcError(
  id: unknown,
  code: number,
  message: string,
  status = 200,
) {
  return Response.json(
    {jsonrpc: '2.0', id: id ?? null, error: {code, message}},
    {status, headers: {'Cache-Control': 'no-store'}},
  );
}

export async function POST(request: Request): Promise<Response> {
  let body: {id?: unknown; method?: string; params?: Record<string, unknown>};
  try {
    body = await request.json();
  } catch {
    return jsonRpcError(null, -32700, 'Invalid JSON', 400);
  }

  const {id, method, params = {}} = body;

  if (method === 'initialize') {
    return jsonRpcResponse(id, {
      protocolVersion: '2025-03-26',
      serverInfo: {name: 'miyoo-brand-mcp', version: '1.0.0'},
      capabilities: {tools: {}},
    });
  }

  if (method === 'tools/list') {
    return jsonRpcResponse(id, {tools: TOOLS});
  }

  if (method === 'tools/call') {
    const name = typeof params.name === 'string' ? params.name : '';
    const args = (params.arguments ?? {}) as Record<string, unknown>;
    const manifest = await loadManifest();

    if (name === 'brand_list') {
      const category =
        typeof args.category === 'string' ? args.category : undefined;
      const scene = typeof args.scene === 'string' ? args.scene : undefined;
      const locale = typeof args.locale === 'string' ? args.locale : undefined;

      const items = manifest.assets.filter(item => {
        if (category && item.category !== category) {
          return false;
        }
        if (scene && !item.scenes.includes(scene)) {
          return false;
        }
        if (locale && item.locale !== locale && item.locale !== 'neutral') {
          return false;
        }
        return true;
      });

      return jsonRpcResponse(id, {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                version: manifest.version,
                tokens: manifest.tokens,
                rules: manifest.rules,
                count: items.length,
                assets: items,
              },
              null,
              2,
            ),
          },
        ],
      });
    }

    if (name === 'brand_get') {
      const assetId = typeof args.id === 'string' ? args.id : '';
      const asset = manifest.assets.find(item => item.id === assetId);
      if (!asset) {
        return jsonRpcResponse(id, {
          isError: true,
          content: [{type: 'text', text: `Unknown brand asset id: ${assetId}`}],
        });
      }

      const variantKey =
        typeof args.variant === 'string' && args.variant in asset.files
          ? args.variant
          : Object.keys(asset.files)[0];
      const fileUrl = variantKey ? asset.files[variantKey] : undefined;

      let svg: string | undefined;
      if (args.inlineSvg === true && fileUrl && fileUrl.endsWith('.svg')) {
        const resolved = path.resolve(PUBLIC_ROOT, `.${fileUrl}`);
        if (resolved.startsWith(PUBLIC_ROOT + path.sep)) {
          svg = await readFile(resolved, 'utf8');
        }
      }

      return jsonRpcResponse(id, {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                asset,
                selectedVariant: variantKey,
                url: fileUrl,
                ...(svg ? {svg} : {}),
                rules: manifest.rules,
              },
              null,
              2,
            ),
          },
        ],
      });
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${String(method)}`);
}

export function GET(): Response {
  return new Response('Method Not Allowed', {
    status: 405,
    headers: {Allow: 'POST'},
  });
}

export function DELETE(): Response {
  return new Response('Method Not Allowed', {
    status: 405,
    headers: {Allow: 'POST'},
  });
}
