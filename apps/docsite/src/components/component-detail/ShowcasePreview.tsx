// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {LocalizedText, useLocale} from '../LocaleProvider';
import {MIYOO_WORKBENCH_SHOWCASES} from '../MiyooWorkbenchShowcases';
import {MIYOO_MOTION_SHOWCASES} from '../MiyooMotionShowcases';
import {ButtonGroupShowcaseZhCN} from './ButtonGroupShowcaseZhCN';
import {useEffect, useState, type ComponentType} from 'react';
import * as stylex from '@stylexjs/stylex';
import {Center} from '@astryxdesign/core/Center';
import {Text} from '@astryxdesign/core/Text';
import {Spinner} from '@astryxdesign/core/Spinner';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {spacingVars} from '@astryxdesign/core/theme/tokens.stylex';
import {showcaseRegistry} from '../../generated/showcaseRegistry';
import {preventPreviewNavigation} from './previewNavigation';
import {useLocalizedPreview} from '../LocalizedPreview';
import {useZeroSizeRecovery} from './zeroSizeRecovery';

const styles = stylex.create({
  stage: {
    '::before': {
      content: '""',
      flexGrow: 0,
      flexShrink: 0.5,
      flexBasis: spacingVars['--spacing-4'],
      minWidth: 0,
    },
    '::after': {
      content: '""',
      flexGrow: 0,
      flexShrink: 0.5,
      flexBasis: spacingVars['--spacing-4'],
      minWidth: 0,
    },
  },
});

interface ShowcasePreviewProps {
  name: string;
}

const MIYOO_SHOWCASES: Record<string, ComponentType> = {
  ...MIYOO_WORKBENCH_SHOWCASES,
  ...MIYOO_MOTION_SHOWCASES,
};

export function ShowcasePreview({name}: ShowcasePreviewProps) {
  const MiyooComponent = MIYOO_SHOWCASES[name] ?? null;
  const [loaded, setLoaded] = useState<{
    name: string;
    Component: ComponentType;
  } | null>(null);
  const [error, setError] = useState(false);
  const {locale} = useLocale();
  const localizePreview = useLocalizedPreview(undefined, name);
  const isSmall = useMediaQuery('(max-width: 768px)');
  const Component = MiyooComponent ?? loaded?.Component ?? null;
  const {frameRef, recovered} = useZeroSizeRecovery(
    MiyooComponent != null
      ? {name, Component: MiyooComponent}
      : loaded?.name === name
        ? loaded
        : null,
    isSmall,
  );

  useEffect(() => {
    if (MIYOO_SHOWCASES[name] != null) {
      setError(false);
      return;
    }
    const loader = showcaseRegistry[name];
    if (!loader) {
      setError(true);
      return;
    }
    setError(false);
    loader()
      .then(mod => setLoaded({name, Component: mod.default}))
      .catch(() => setError(true));
  }, [name]);

  const previewNavigationProps =
    name === 'SideNav' ? {onClickCapture: preventPreviewNavigation} : {};

  const placeholderStyle = isSmall
    ? {minHeight: 160, width: '100%'}
    : {aspectRatio: '16 / 9', width: '100%'};

  const LocalizedComponent =
    locale === 'zh-CN' && name === 'ButtonGroup'
      ? ButtonGroupShowcaseZhCN
      : null;
  const DisplayedComponent = LocalizedComponent ?? Component;

  if (error && !DisplayedComponent) {
    return (
      <Center style={placeholderStyle}>
        <Text type="supporting" color="secondary">
          <LocalizedText>{'Preview not available'}</LocalizedText>
        </Text>
      </Center>
    );
  }

  if (!DisplayedComponent) {
    return (
      <Center style={placeholderStyle}>
        <Spinner size="md" />
      </Center>
    );
  }

  if (isSmall) {
    return (
      <div
        ref={node => {
          localizePreview(node);
          return frameRef(node);
        }}
        {...stylex.props(styles.stage)}
        style={{
          width: '100%',
          overflow: 'auto',
          minHeight: 160,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'safe center',
        }}
        {...previewNavigationProps}>
        <div
          style={{
            minWidth: 'min-content',
            flexShrink: 1000,
            width: MiyooComponent != null || recovered ? '100%' : undefined,
          }}>
          <DisplayedComponent />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={node => {
        localizePreview(node);
        return frameRef(node);
      }}
      {...stylex.props(styles.stage)}
      style={{
        width: '100%',
        aspectRatio: '16 / 9',
        overflow: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'safe center',
      }}
      {...previewNavigationProps}>
      {name.startsWith('SideNav') ? (
        <div style={recovered ? {width: '100%'} : undefined}>
          <DisplayedComponent />
        </div>
      ) : MiyooComponent != null || recovered ? (
        <div style={{width: '100%'}}>
          <DisplayedComponent />
        </div>
      ) : (
        <DisplayedComponent />
      )}
    </div>
  );
}
