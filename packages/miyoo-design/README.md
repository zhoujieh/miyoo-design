# @zhoujieh/miyoo-design

Minimal Astryx integration package for MiYoo Design.

```tsx
import '@astryxdesign/core/astryx.css';
import '@zhoujieh/miyoo-design/theme.css';
import {MiYooProvider} from '@zhoujieh/miyoo-design';

export function App() {
  return <MiYooProvider>{/* app content */}</MiYooProvider>;
}
```

Import Astryx Core's base stylesheet and this package's theme stylesheet in the consuming app. Version `0.1.0-rc.1` applies the user-provided `miyoo-theme.ts` as the MiYoo Album theme, preserving its light/dark colors, fonts, shadows, motion and component overrides. Foundation tokens and component defaults not included in the export inherit from Astryx Neutral.

The single authoring source is `themes/miyoo/miyooTheme.ts`; rebuild the package after editing it. `MiYooProvider` accepts `light`, `dark`, or `system` and defaults to `system`. The theme declares the supplied font stacks without adding remote font downloads. Generated artifacts retain the upstream notice in `LICENSE.astryx`. This package adds no product-specific components.

Theme-export normalization: internal pre-tempo variables use public duration tokens plus `motion.tempo`; field and chat-composer radii use `borderRadius`. The values stay unchanged. Font families and the exported display line-height remain consistent in inherited touch typography rules.

The first RC retains the theme radius cascade fix from `8bff37bf6933f95e8511a1363a8161f1ed9bb072`: semantic radius tokens remain in place while Core owns connected edges and conditional corners for buttons, fields, dialogs and other surfaces. Delivery remains a private versioned tgz; React and ReactDOM are consumer-owned React 19 peers. Build checks and browser smoke checks do not replace product visual acceptance.
