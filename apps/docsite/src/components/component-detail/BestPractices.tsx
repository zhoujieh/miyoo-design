// Copyright (c) Meta Platforms, Inc. and affiliates.

import {LocalizedText} from '../LocaleProvider';
import {Heading} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/Layout';
import {Section} from '@astryxdesign/core/Section';
import {BestPracticesBlock} from '../docs/BestPracticesBlock';
import type {BestPractice} from '../../generated/componentRegistry';

interface BestPracticesProps {
  practices: BestPractice[];
}

export function BestPractices({practices}: BestPracticesProps) {
  if (practices.length === 0) {
    return null;
  }

  return (
    <Section>
      <VStack gap={4}>
        <Heading level={2} type="display-3">
          <LocalizedText>{'Best practices'}</LocalizedText>
        </Heading>
        <BestPracticesBlock items={practices} />
      </VStack>
    </Section>
  );
}
