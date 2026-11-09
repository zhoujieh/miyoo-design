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
import {LocalizedFeedback} from '../components/LocalizedFeedback';

afterEach(cleanup);

function DiffSourceSample() {
  const localize = useLocalizedPreview();
  return (
    <div ref={localize} className="astryx-diff-viewer">
      <header>
        <span className="astryx-diff-viewer-path">Save</span>
        <button>Save</button>
      </header>
      <div id="diff-body">
        <span>from</span>
        <span>Save</span>
      </div>
    </div>
  );
}

it('preserves diff source cells while translating the surrounding toolbar', () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <DiffSourceSample />
    </LocaleScope>,
  );
  expect(screen.getByRole('button').textContent).toBe('保存');
  expect(view.container.querySelector('#diff-body')?.textContent).toBe(
    'fromSave',
  );
  expect(
    view.container.querySelector('.astryx-diff-viewer-path')?.textContent,
  ).toBe('Save');
  expect(view.container.querySelectorAll('span')).toHaveLength(3);
});

it('localizes only fallback feedback roots and preserves submitted text from outside them', async () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <LocalizedFeedback />
      <input aria-label="draft" />
      <p>Home</p>
    </LocaleScope>,
  );
  fireEvent.change(screen.getByRole('textbox', {name: 'draft'}), {
    target: {value: 'Home'},
  });
  const fallback = document.createElement('div');
  fallback.dataset.astryxToastFallback = '';
  fallback.innerHTML =
    '<span data-result>Save</span><span data-user>Home</span><button aria-label="Dismiss notification"></button>';
  document.body.append(fallback);
  await waitFor(() =>
    expect(fallback.querySelector('[data-result]')?.textContent).toBe('保存'),
  );
  expect(fallback.querySelector('[data-user]')?.textContent).toBe('Home');
  expect(fallback.querySelector('button')?.getAttribute('aria-label')).toBe(
    '关闭通知',
  );
  expect(view.container.querySelector('p')?.textContent).toBe('Home');
  view.rerender(
    <LocaleScope locale="en">
      <LocalizedFeedback />
      <input aria-label="draft" />
      <p>Home</p>
    </LocaleScope>,
  );
  await waitFor(() =>
    expect(fallback.querySelector('[data-result]')?.textContent).toBe('Save'),
  );
  expect(fallback.querySelector('[data-user]')?.textContent).toBe('Home');
  view.unmount();
  fallback.remove();
});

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

function LocaleContractSample({name}: {name: string}) {
  const localize = useLocalizedPreview(undefined, name);
  return (
    <div ref={localize}>
      <h2>Save</h2>
      <time>Home</time>
      <div role="grid">
        <span>Home</span>
      </div>
      <div data-testid="host">
        <span>Home</span>
      </div>
    </div>
  );
}

it('preserves explicit locale date output even after text mutations', async () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <LocaleContractSample name="Core/Internationalization/Date consistency" />
    </LocaleScope>,
  );
  expect(view.container.querySelector('h2')?.textContent).toBe('保存');
  for (const selector of ['time', '[role="grid"] span']) {
    const node = view.container.querySelector(selector)?.firstChild;
    expect(node?.textContent).toBe('Home');
    if (node) {
      node.textContent = 'Save';
    }
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(node?.textContent).toBe('Save');
  }
});

it('leaves the server-rendered hydration fixture host untouched', async () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <LocaleContractSample name="Core/CalendarHydration" />
    </LocaleScope>,
  );
  const fixture = view.container.querySelector('[data-testid="host"]')!;
  expect(fixture.textContent).toBe('Home');
  fixture.innerHTML = '<button>Save</button>';
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(fixture.textContent).toBe('Save');
  expect(view.container.querySelector('h2')?.textContent).toBe('保存');
});

it('translates global announcement portals and restores their authored words', async () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <LocalizedFeedback />
    </LocaleScope>,
  );
  const region = document.createElement('div');
  region.dataset.astryxLiveRegion = 'polite';
  region.setAttribute('role', 'status');
  region.textContent = '4 results';
  document.body.append(region);
  await waitFor(() => expect(region.textContent).toBe('4 项结果'));
  expect(region.getAttribute('role')).toBe('status');
  view.rerender(
    <LocaleScope locale="en">
      <LocalizedFeedback />
    </LocaleScope>,
  );
  await waitFor(() => expect(region.textContent).toBe('4 results'));
  view.unmount();
  region.remove();
});

it('records untouched English UI nodes before a matching user value is submitted', async () => {
  const view = render(
    <LocaleScope locale="en">
      <EditableSample />
    </LocaleScope>,
  );
  fireEvent.change(screen.getByRole('textbox'), {target: {value: 'Home'}});
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).toBe('Home'),
  );
  view.rerender(
    <LocaleScope locale="zh-CN">
      <EditableSample />
    </LocaleScope>,
  );
  expect(screen.getByTestId('static-label').textContent).toBe('首页');
  expect(screen.getByRole('status').textContent).toBe('Home');
  expect(screen.getByRole('textbox')).toHaveProperty('value', 'Home');
});

function EditableAttributesSample({readOnly}: {readOnly: boolean}) {
  const localize = useLocalizedPreview();
  return (
    <div ref={localize}>
      <textarea
        defaultValue="Home"
        aria-label="Search"
        placeholder="Search..."
      />
      <div
        contentEditable={!readOnly}
        aria-label="Description"
        suppressContentEditableWarning>
        <span title="Home">Home</span>
      </div>
    </div>
  );
}

it('translates textarea and editor UI attributes while preserving editable and read-only model contents', () => {
  const view = render(
    <LocaleScope locale="zh-CN">
      <EditableAttributesSample readOnly={false} />
    </LocaleScope>,
  );
  const field = screen.getByRole('textbox', {
    name: /^搜索$/,
  }) as HTMLTextAreaElement;
  expect(field.placeholder).toBe('搜索…');
  expect(field.value).toBe('Home');
  const content = view.container.querySelector('[contenteditable]')!;
  expect(content.getAttribute('aria-label')).not.toBe('Description');
  expect(content.textContent).toBe('Home');
  expect(content.querySelector('span')?.getAttribute('title')).toBe('Home');
  view.rerender(
    <LocaleScope locale="en">
      <EditableAttributesSample readOnly />
    </LocaleScope>,
  );
  expect(field.placeholder).toBe('Search...');
  expect(field.value).toBe('Home');
  expect(content.getAttribute('aria-label')).toBe('Description');
  expect(content.textContent).toBe('Home');
  view.rerender(
    <LocaleScope locale="zh-CN">
      <EditableAttributesSample readOnly />
    </LocaleScope>,
  );
  expect(content.textContent).toBe('Home');
  expect(content.querySelector('span')?.getAttribute('title')).toBe('Home');
});
