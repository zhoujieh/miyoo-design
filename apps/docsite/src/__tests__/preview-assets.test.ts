// Copyright (c) MiYoo.

import {expect, it, vi} from 'vitest';
import ts from 'typescript';
import {
  createPreviewAssetLoader,
  inlinePreviewAssets,
  previewAssetPaths,
} from '../app/playground/previewAssets';

it('limits authenticated fetches to local template images', () => {
  const source = [
    "'/template-assets/photo.png'",
    "'/template-assets/photo.png'",
    "'/template-assets/sub/photo@2x.webp'",
    "'/api/private.png'",
    "'https://example.com/template-assets/remote.png'",
    "'/template-assets/../../api/private.png'",
    "'/template-assets/script.js'",
    "'/template-assets/photo.png?redirect=https://example.com'",
  ].join(';');
  expect(previewAssetPaths(source)).toEqual([
    '/template-assets/photo.png',
    '/template-assets/sub/photo@2x.webp',
  ]);
});

it('loads with the host session and caches image bytes, never cookies or HTML', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
    new Response(new Uint8Array([1, 2, 3]), {
      headers: {'content-type': 'image/png'},
    }),
  );
  const load = createPreviewAssetLoader(fetcher);
  const result = await load("src: '/template-assets/photo.png'");
  expect(result).toEqual({
    '/template-assets/photo.png': 'data:image/png;base64,AQID',
  });
  expect(fetcher).toHaveBeenCalledWith('/template-assets/photo.png', {
    credentials: 'same-origin',
    redirect: 'error',
  });
  await load("src: '/template-assets/photo.png'");
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it('rejects authentication responses and retries failed loads', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(
    async () =>
      new Response('<html>Sign in</html>', {
        headers: {'content-type': 'text/html'},
      }),
  );
  const load = createPreviewAssetLoader(fetcher);
  await expect(load("'/template-assets/photo.png'")).rejects.toThrow(
    'Preview image unavailable',
  );
  await expect(load("'/template-assets/photo.png'")).rejects.toThrow();
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it('substitutes image string values only in compiled output, keeping editor source and remote URLs intact', () => {
  const source = `const image = '/template-assets/photo.png';
    const background = 'url(/template-assets/photo.png)';
    const remote = 'https://example.com/template-assets/photo.png';
    const element = <img src="/template-assets/photo.png" />;`;
  const data = 'data:image/png;base64,AQID';
  const compiled = ts.transpileModule(source, {
    compilerOptions: {jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020},
    transformers: {
      before: [inlinePreviewAssets(ts, {'/template-assets/photo.png': data})],
    },
  }).outputText;
  const result = new Function(
    'React',
    `${compiled};return {image,background,remote,element};`,
  )({
    createElement: (_tag: string, props: unknown) => props,
  });
  expect(result).toEqual({
    image: data,
    background: `url(${data})`,
    remote: 'https://example.com/template-assets/photo.png',
    element: {src: data},
  });
  expect(source).toContain('src="/template-assets/photo.png"');
});
