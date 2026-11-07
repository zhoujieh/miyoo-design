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

Import Astryx Core's base stylesheet in the consuming app as well as this package's theme stylesheet. The theme currently extends Astryx's official Neutral theme as a temporary baseline. MiYoo design tokens have not been provided or approved. Replace the
`extends` source in `themes/miyoo/miyooTheme.ts` when an approved theme direction is
available. This package intentionally adds no product components.

The provisional theme uses the supported system-font fallback until brand fonts are agreed. Generated theme artifacts retain the upstream notice in `LICENSE.astryx`.
