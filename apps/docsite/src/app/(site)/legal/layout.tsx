// Copyright (c) MiYoo.

import {pageMetadata} from '../../../lib/pageMetadata';

export const metadata = pageMetadata({
  title: 'Copyright & third-party licenses',
  description: 'Copyright, licenses, and attribution for MiYoo Design.',
  path: '/legal',
});

export default function LegalLayout({children}: {children: React.ReactNode}) {
  return children;
}
