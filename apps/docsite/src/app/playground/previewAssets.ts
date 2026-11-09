// Copyright (c) MiYoo.

import type * as TS from 'typescript';

export type PreviewAssets = Readonly<Record<string, string>>;

// Only bundled demo images. Never accept API paths, remote URLs or traversal.
const ASSET_PATH =
  /(?<![\w/:.?%#-])\/template-assets\/(?:[\w-]+\/)*[\w@.-]+\.(?:png|jpe?g|webp|gif|svg|avif|ico)(?![\w./?%#-])/gi;

export function previewAssetPaths(source: string): string[] {
  return [...new Set(source.match(ASSET_PATH) ?? [])];
}

/** The authenticated host loads demo images; the opaque iframe receives bytes only. */
export function createPreviewAssetLoader(fetcher: typeof fetch = fetch) {
  const cache = new Map<string, Promise<string>>();
  return async (source: string): Promise<PreviewAssets> => {
    const entries = await Promise.all(
      previewAssetPaths(source).map(async path => {
        let pending = cache.get(path);
        if (!pending) {
          pending = (async () => {
            const response = await fetcher(path, {
              credentials: 'same-origin',
              redirect: 'error',
            });
            const type = response.headers.get('content-type')?.split(';')[0];
            if (!response.ok || !type?.startsWith('image/')) {
              throw new Error(
                `Preview image unavailable: ${path} (${response.status})`,
              );
            }
            const bytes = new Uint8Array(await response.arrayBuffer());
            let binary = '';
            for (let offset = 0; offset < bytes.length; offset += 8192) {
              binary += String.fromCharCode(
                ...bytes.subarray(offset, offset + 8192),
              );
            }
            return `data:${type};base64,${btoa(binary)}`;
          })();
          cache.set(path, pending);
          pending.catch(() => cache.delete(path));
        }
        return [path, await pending] as const;
      }),
    );
    return Object.fromEntries(entries);
  };
}

/** Substitute only string values during compilation; editor/export source is untouched. */
export function inlinePreviewAssets(
  ts: typeof TS,
  assets: PreviewAssets,
): TS.TransformerFactory<TS.SourceFile> {
  return context => source => {
    const visit: TS.Visitor = node => {
      if (
        ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node)
      ) {
        const value = node.text.replace(
          ASSET_PATH,
          path => assets[path] ?? path,
        );
        if (value !== node.text) {
          return ts.isStringLiteral(node)
            ? context.factory.createStringLiteral(value)
            : context.factory.createNoSubstitutionTemplateLiteral(value);
        }
      }
      return ts.visitEachChild(node, visit, context);
    };
    return ts.visitNode(source, visit, ts.isSourceFile)!;
  };
}
