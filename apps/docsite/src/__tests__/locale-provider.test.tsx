// @vitest-environment jsdom

import React, {act, useState} from 'react';
import {renderToString} from 'react-dom/server';
import {hydrateRoot, type Root} from 'react-dom/client';
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {useLocale as useComponentLocale} from '@astryxdesign/core/i18n';
import {
  LocaleProvider,
  LocaleScope,
  useLocale,
} from '../components/LocaleProvider';
import {setBrowserLocale} from '../lib/i18n/localeStore';
import {LOCALE_STORAGE_KEY} from '../lib/i18n/locale';

function Probe() {
  const {locale, setLocale, t} = useLocale();
  const componentLocale = useComponentLocale();
  const [draft, setDraft] = useState('');
  return (
    <>
      <h1>{t('Get started')}</h1>
      <output data-testid="locale">
        {locale}/{componentLocale}
      </output>
      <input
        aria-label="Draft"
        value={draft}
        onChange={event => setDraft(event.target.value)}
      />
      <button onClick={() => setLocale(locale === 'zh-CN' ? 'en' : 'zh-CN')}>
        Switch language
      </button>
    </>
  );
}

beforeEach(() => {
  setBrowserLocale('zh-CN');
  window.localStorage.clear();
  document.documentElement.lang = 'zh-CN';
});
afterEach(cleanup);

describe('language provider', () => {
  it('switches site and component labels together without losing typed state', () => {
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    );
    fireEvent.change(screen.getByLabelText('Draft'), {
      target: {value: 'Keep my edits'},
    });
    fireEvent.click(screen.getByText('Switch language'));
    expect(screen.getByRole('heading').textContent).toBe('Get started');
    expect(screen.getByTestId('locale').textContent).toBe('en/en');
    expect((screen.getByLabelText('Draft') as HTMLInputElement).value).toBe(
      'Keep my edits',
    );
    expect(document.documentElement.lang).toBe('en');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en');
    fireEvent.click(screen.getByText('Switch language'));
    expect(screen.getByRole('heading').textContent).toBe('开始使用');
    expect(document.documentElement.lang).toBe('zh-CN');
  });

  it('hydrates Chinese HTML then restores English without a hydration error', async () => {
    setBrowserLocale('en');
    const node = (
      <LocaleProvider>
        <Probe />
      </LocaleProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(node);
    expect(container.textContent).toContain('开始使用');
    document.body.appendChild(container);
    const onRecoverableError = vi.fn();
    let root: Root | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, node, {onRecoverableError});
      });
      expect(container.querySelector('h1')?.textContent).toBe('Get started');
      expect(onRecoverableError).not.toHaveBeenCalled();
    } finally {
      await act(async () => root?.unmount());
      container.remove();
    }
  });

  it('updates an isolated preview scope without reading storage or replacing its state', () => {
    const {rerender} = render(
      <LocaleScope locale="zh-CN">
        <Probe />
      </LocaleScope>,
    );
    fireEvent.change(screen.getByLabelText('Draft'), {
      target: {value: 'Preview state'},
    });
    rerender(
      <LocaleScope locale="en">
        <Probe />
      </LocaleScope>,
    );
    expect(screen.getByTestId('locale').textContent).toBe('en/en');
    expect((screen.getByLabelText('Draft') as HTMLInputElement).value).toBe(
      'Preview state',
    );
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBeNull();
  });
});
