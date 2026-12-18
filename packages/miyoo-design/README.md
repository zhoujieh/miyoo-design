# @zhoujieh/miyoo-design

Apache-2.0-licensed Astryx integration package for MiYoo Design, shipping the default `miyoo` brand theme and the compact neutral `studio` workbench theme.

```tsx
import '@astryxdesign/core/astryx.css';
import '@zhoujieh/miyoo-design/theme.css';
import {MiYooProvider} from '@zhoujieh/miyoo-design';

export function App() {
  return <MiYooProvider>{/* app content */}</MiYooProvider>;
}
```

## Themes

- **`miyoo` (default)**: `themes/miyoo/miyooTheme.ts` — the MiYoo Album brand theme (exported via `./theme`, `./theme.css`, `./themes/miyoo`, `./themes/miyoo.css`).
- **`studio`**: `themes/studio/studioTheme.ts` — a compact neutral workbench theme extending Astryx Neutral for canvas, editor, and default tooling scenarios (exported via `./themes/studio`, `./themes/studio.css`).

```tsx
import '@astryxdesign/core/astryx.css';
import '@zhoujieh/miyoo-design/themes/studio.css';
import {MiYooProvider} from '@zhoujieh/miyoo-design';
import {studioTheme} from '@zhoujieh/miyoo-design/themes/studio';

export function Workbench() {
  return (
    <MiYooProvider theme={studioTheme} mode="system">
      {/* workbench content */}
    </MiYooProvider>
  );
}
```

Both themes inherit unspecified foundation tokens and component defaults from Astryx Neutral (`@astryxdesign/theme-neutral`). Semantic radius tokens own the shape so `@astryxdesign/core` keeps ownership of connected edges and conditional corners.

## Workbench Primitives

`@zhoujieh/miyoo-design` also exports decoupled workbench UI primitives (`PanelShell`, `PanelBody`, `PanelHeader`, `PanelClose`, `SectionHeader`, `ListRow`, `Segmented`, `ToolCapsule`) that preserve semantic `ui-*` class hooks, `data-design-*` attributes, and ARIA semantics while letting host apps supply custom icon or button renderers.

## Peers & CLI

Pin exact matching versions of `@astryxdesign/core` (`0.7.28`), `@astryxdesign/theme-neutral` (`0.7.28`), and optionally `@astryxdesign/cli` (`>=0.7.28`). React and ReactDOM are consumer-owned React 19 peers. Register `@zhoujieh/miyoo-design` in `astryx.config.mjs` to discover themes, components, templates, and docs via `astryx`.

## License

Original MiYoo-authored files are licensed under the Apache License, Version 2.0 (`LICENSE`). Upstream Astryx Neutral MIT notices are retained in `LICENSE.astryx` and `NOTICE`.
