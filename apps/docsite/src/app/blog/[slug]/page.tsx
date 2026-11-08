// Copyright (c) Meta Platforms, Inc. and affiliates.

// No upstream historical blog posts are published as MiYoo content.
import {notFound} from 'next/navigation';

export const dynamicParams = false;
export function generateStaticParams(): {slug: string}[] {
  return [];
}

export default function ArchivedUpstreamPost() {
  notFound();
}
