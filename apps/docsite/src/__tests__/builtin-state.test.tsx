// Copyright (c) MiYoo.
// @vitest-environment jsdom

import React, {StrictMode} from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {LocaleScope} from '../components/LocaleProvider';
import {useBuiltinState} from '../components/useBuiltinState';
import type {SiteLocale} from '../lib/i18n/locale';

afterEach(cleanup);
function Sample() {
  const [value, setValue] = useBuiltinState<string>(
    'Original sample',
    '内置示例',
  );
  return (
    <input
      aria-label="draft"
      value={value}
      onChange={event => setValue(event.target.value)}
    />
  );
}
function scope(locale: SiteLocale, ready = true) {
  return (
    <StrictMode>
      <LocaleScope locale={locale} ready={ready}>
        <Sample />
      </LocaleScope>
    </StrictMode>
  );
}
it('seeds once and preserves typed text across both language switches', () => {
  const view = render(scope('zh-CN'));
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
    '内置示例',
  );
  fireEvent.change(screen.getByRole('textbox'), {
    target: {value: 'User Home Apple'},
  });
  view.rerender(scope('en'));
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
    'User Home Apple',
  );
  view.rerender(scope('zh-CN'));
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
    'User Home Apple',
  );
});
it('waits for the saved initial language after hydration without resetting early edits', async () => {
  const view = render(scope('zh-CN', false));
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
    'Original sample',
  );
  view.rerender(scope('en', true));
  await waitFor(() =>
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
      'Original sample',
    ),
  );
  view.rerender(scope('zh-CN', true));
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
    'Original sample',
  );
});
it('does not overwrite typing that arrives before locale initialization', () => {
  const view = render(scope('zh-CN', false));
  fireEvent.change(screen.getByRole('textbox'), {
    target: {value: 'early user input'},
  });
  view.rerender(scope('zh-CN', true));
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe(
    'early user input',
  );
});
