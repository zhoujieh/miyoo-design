// Copyright (c) MiYoo.

import {expect, it} from 'vitest';
import {
  localizeEditorModel,
  localizeReplySubject,
} from '../components/BuiltinModel';

it('localizes reviewed editor fields without changing IDs, enums, source assets or names', () => {
  const original = [
    {
      id: 'home',
      type: 'button',
      label: 'Button',
      props: {
        heading: 'Settings',
        description: 'Your latest account activity.',
        name: 'Blue Bottle Coffee',
        variant: 'primary',
        date: 'Oct 12',
        src: '/Home/image.png',
      },
    },
  ];
  const localized = localizeEditorModel(original, 'zh-CN');
  expect(localized[0].label).toBe('按钮');
  expect(localized[0].props.heading).toBe('设置');
  for (const key of ['name', 'variant', 'date', 'src'] as const) {
    expect(localized[0].props[key]).toBe(original[0].props[key]);
  }
  expect(localized[0].id).toBe('home');
  expect(localized[0].type).toBe('button');
  expect(original[0].label).toBe('Button');
  expect(localizeEditorModel(original, 'en')).toBe(original);
});
it('localizes a builtin reply subject while keeping the email reply prefix and arbitrary input', () => {
  expect(
    localizeReplySubject('Re: Checkout returns 502 for EU customers', 'zh-CN'),
  ).toBe('Re: 欧盟客户结账时返回 502');
  expect(localizeReplySubject('Re: My custom Home Apple', 'zh-CN')).toBe(
    'Re: My custom Home Apple',
  );
  expect(localizeReplySubject('Re: Settings', 'en')).toBe('Re: Settings');
});
