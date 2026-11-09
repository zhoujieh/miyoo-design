// Copyright (c) MiYoo.
// @vitest-environment jsdom

import React, {StrictMode, useState} from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {LocaleScope} from '../components/LocaleProvider';
import {useLocalizedPreview} from '../components/LocalizedPreview';

afterEach(cleanup);

function Preview({template, enabled}: {template?: string; enabled?: boolean}) {
  const localize = useLocalizedPreview<HTMLElement>(
    undefined,
    template,
    enabled,
  );
  const [saved, setSaved] = useState(false);
  return (
    <main ref={localize} data-testid="host">
      <h1>Where should we start?</h1>
      <span data-testid="home">Home</span>
      <p>That&apos;s a test</p>
      <button onClick={() => setSaved(!saved)}>{saved ? 'No' : 'Yes'}</button>
      <img src="/template-assets/photo.png" alt="Moody home interior" />
      <code>Where should we start?</code>
      <textarea defaultValue="Where should we start?" />
      <div contentEditable suppressContentEditableWarning>
        Where should we start?
      </div>
    </main>
  );
}

it('preserves direct children, source URLs and editable/code content while switching languages', async () => {
  const view = render(
    <StrictMode>
      <LocaleScope locale="zh-CN">
        <Preview />
      </LocaleScope>
    </StrictMode>,
  );
  const host = screen.getByTestId('host');
  expect(view.container.firstElementChild).toBe(host);
  expect(host.firstElementChild?.tagName).toBe('H1');
  expect(screen.getByRole('heading').textContent).toBe('我们从哪里开始？');
  expect(host.querySelector('img')?.getAttribute('alt')).toBe('温馨家居');
  expect(host.querySelector('img')?.getAttribute('src')).toBe(
    '/template-assets/photo.png',
  );
  expect(host.querySelector('code')?.textContent).toBe(
    'Where should we start?',
  );
  expect(host.querySelector('textarea')?.value).toBe('Where should we start?');
  expect(host.querySelector('[contenteditable]')?.textContent).toBe(
    'Where should we start?',
  );

  fireEvent.click(screen.getByRole('button'));
  await waitFor(() =>
    expect(screen.getByRole('button').textContent).toBe('否'),
  );
  view.rerender(
    <StrictMode>
      <LocaleScope locale="en">
        <Preview />
      </LocaleScope>
    </StrictMode>,
  );
  expect(screen.getByRole('heading').textContent).toBe(
    'Where should we start?',
  );
  expect(screen.getByRole('button').textContent).toBe('No');
  expect(host.querySelector('img')?.getAttribute('alt')).toBe(
    'Moody home interior',
  );
  view.rerender(
    <StrictMode>
      <LocaleScope locale="zh-CN">
        <Preview />
      </LocaleScope>
    </StrictMode>,
  );
  expect(screen.getByRole('heading').textContent).toBe('我们从哪里开始？');
  expect(screen.getByRole('button').textContent).toBe('否');
});

it('keeps gallery categories distinct from homepage navigation', () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <Preview template="classic-gallery" />
    </LocaleScope>,
  );
  expect(screen.getByTestId('home').textContent).toBe('家居');
  view.rerender(
    <LocaleScope locale="en">
      <Preview template="classic-gallery" />
    </LocaleScope>,
  );
  expect(screen.getByTestId('home').textContent).toBe('Home');
  view.rerender(
    <LocaleScope locale="zh-CN">
      <Preview />
    </LocaleScope>,
  );
  expect(screen.getByTestId('home').textContent).toBe('首页');
});

it('leaves custom rendered copy and its subsequent updates in the authored language', async () => {
  render(
    <LocaleScope locale="zh-CN">
      <Preview enabled={false} />
    </LocaleScope>,
  );
  expect(screen.getByRole('heading').textContent).toBe(
    'Where should we start?',
  );
  expect(screen.getByRole('button').textContent).toBe('Yes');
  expect(
    screen.getByTestId('host').querySelector('img')?.getAttribute('alt'),
  ).toBe('Moody home interior');
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() =>
    expect(screen.getByRole('button').textContent).toBe('No'),
  );
});

function EditableSample() {
  const localize = useLocalizedPreview<HTMLElement>();
  const [draft, setDraft] = useState('');
  const [submitted, setSubmitted] = useState<string | null>(null);
  return (
    <section ref={localize}>
      <span data-testid="static-label">Home</span>
      <input
        aria-label="Draft"
        value={draft}
        onChange={event => setDraft(event.target.value)}
      />
      <button onClick={() => setSubmitted(draft)}>Add</button>
      {submitted !== null && <output>{submitted}</output>}
      <span translate="no" data-testid="authored-original">
        Save
      </span>
    </section>
  );
}

it('preserves submitted user values even when they match an interface translation', async () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <EditableSample />
    </LocaleScope>,
  );
  fireEvent.change(screen.getByRole('textbox'), {target: {value: 'Home'}});
  fireEvent.click(screen.getByRole('button'));
  await Promise.resolve();
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).toBe('Home'),
  );
  expect(screen.getByTestId('static-label').textContent).toBe('首页');
  expect(screen.getByTestId('authored-original').textContent).toBe('Save');
  view.rerender(
    <LocaleScope locale="en">
      <EditableSample />
    </LocaleScope>,
  );
  expect(screen.getByRole('status').textContent).toBe('Home');
  view.rerender(
    <LocaleScope locale="zh-CN">
      <EditableSample />
    </LocaleScope>,
  );
  expect(screen.getByRole('status').textContent).toBe('Home');
  expect(screen.getByTestId('static-label').textContent).toBe('首页');
});
