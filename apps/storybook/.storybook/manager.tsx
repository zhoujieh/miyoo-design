// Copyright (c) MiYoo.

import {addons, useGlobals} from 'storybook/manager-api';
import {createElement} from 'react';
import {translate} from '../../docsite/src/lib/i18n/previewMessages';
import {preservedStoryReason} from '../../docsite/src/lib/i18n/storybookPolicy.mjs';
import {resolveLocale} from '../../docsite/src/lib/i18n/locale';

function StoryLabel({name}: {name: string}) {
  const [globals] = useGlobals();
  return translate(name, resolveLocale(globals.siteLocale));
}

// Supported display-label API: story IDs, component paths and exports stay intact.
addons.setConfig({
  sidebar: {
    renderLabel: item =>
      item.type === 'story' && !preservedStoryReason(item)
        ? createElement(StoryLabel, {name: item.name})
        : item.name,
  },
});
