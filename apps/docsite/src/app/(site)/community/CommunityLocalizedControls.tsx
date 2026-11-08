'use client';

import type {ReactNode} from 'react';
import * as stylex from '@stylexjs/stylex';
import {Button} from '@astryxdesign/core/Button';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Heading, Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/Layout';
import {useLocale} from '../../../components/LocaleProvider';

const styles = stylex.create({
  blockCard: {
    height: '100%',
    overflow: 'hidden',
    backgroundColor: 'var(--astryx-marketing-feature-card-bg)',
  },
  blockCardStack: {height: '100%'},
  blockCardImage: {
    marginTop: 'auto',
    paddingTop: 16,
    marginBottom: 'calc(var(--spacing-5) * -1)',
    marginInlineStart: 'calc(var(--spacing-5) * -1)',
    marginInlineEnd: 'calc(var(--spacing-5) * -1)',
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  blockCardImageImg: {width: '100%', height: 'auto', display: 'block'},
  blockCardPreview: {
    marginTop: 'auto',
    paddingTop: 16,
    alignSelf: 'stretch',
    width: '100%',
    minWidth: 0,
  },
});

export function CommunityButton({
  label,
  href,
  variant,
}: {
  label: string;
  href: string;
  variant: 'primary' | 'secondary';
}) {
  const {t} = useLocale();
  return <Button label={t(label)} href={href} variant={variant} size="md" />;
}

interface CommunityBlockCardProps {
  label: string;
  description: string;
  href: string;
  badge?: string;
  image?: {src: string; alt: string};
  preview?: ReactNode;
}

export function CommunityBlockCard({
  label,
  description,
  href,
  badge,
  image,
  preview,
}: CommunityBlockCardProps) {
  const {t} = useLocale();
  const hasPreview = preview != null;
  const hasImage = !hasPreview && image != null;
  const hasMedia = hasPreview || hasImage;

  return (
    <ClickableCard
      label={t('Open {label}', {label: t(label)})}
      href={href}
      variant="transparent"
      padding={5}
      xstyle={styles.blockCard}>
      <VStack
        gap={1}
        align="start"
        xstyle={hasMedia ? styles.blockCardStack : undefined}>
        <Heading level={3} color="primary">
          {t(label)}
        </Heading>
        <Text type="body" color="primary">
          {t(description)}
        </Text>
        {badge && (
          <Text type="supporting" color="secondary">
            {t(badge)}
          </Text>
        )}
        {hasPreview && (
          <div {...stylex.props(styles.blockCardPreview)}>{preview}</div>
        )}
        {hasImage && image && (
          <div {...stylex.props(styles.blockCardImage)}>
            <img
              src={image.src}
              alt={t(image.alt)}
              {...stylex.props(styles.blockCardImageImg)}
            />
          </div>
        )}
      </VStack>
    </ClickableCard>
  );
}
