// Copyright (c) Meta Platforms, Inc. and affiliates.

// Do not publish the upstream blog as a MiYoo RSS feed.
export function GET() {
  return new Response(null, {status: 404});
}
