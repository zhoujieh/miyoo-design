// Copyright (c) MiYoo.

import {createContext, type ReactNode} from 'react';

/** Context carrying a default close-action element for nested PanelHeader components. */
export const PanelClose = createContext<ReactNode>(null);
