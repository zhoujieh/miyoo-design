// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/theme-neutral/theme.css';
import '@zhoujieh/miyoo-design/themes/miyoo.css';
import {MiYooProvider} from '@zhoujieh/miyoo-design';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MiYooProvider mode="system">
      <App />
    </MiYooProvider>
  </StrictMode>,
);
