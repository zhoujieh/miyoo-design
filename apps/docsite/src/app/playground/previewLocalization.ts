// Copyright (c) MiYoo.

import sourceHashes from '../../generated/previewLocalizationSources.json';
import {stripCodeExampleCopyrightHeader} from '../../lib/codeExamples';

const builtInSources = new Set(sourceHashes);

/** Source matching is a copy/localization boundary, not a security decision. */
export async function isBuiltInPreviewSource(source: string): Promise<boolean> {
  const normalized = stripCodeExampleCopyrightHeader(source)
    .replace(/\r\n?/g, '\n')
    .trim();
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(normalized),
  );
  const hash = Array.from(new Uint8Array(bytes), byte =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  return builtInSources.has(hash);
}
