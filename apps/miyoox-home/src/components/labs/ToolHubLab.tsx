// Copyright (c) Meta Platforms, Inc. and affiliates.

import {Button} from '@astryxdesign/core/Button';
import {Theme} from '@astryxdesign/core/theme';
import {
  AnimatedNumber,
  FluidContent,
  MorphStatusLabel,
  SharedIndicator,
  motion,
  springMorph,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
import {useState} from 'react';
import {useLocale, type LocalizedText} from '../../i18n/LocaleContext';
import {portalTheme} from '../../themes/portal';

type ToolHubMode = 'snippets' | 'capture' | 'plugins';

interface ModeOption {
  id: ToolHubMode;
  label: LocalizedText;
  placeholder: LocalizedText;
  latencyMs: string;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    id: 'snippets',
    label: {'zh-CN': '片段快搜', en: 'Snippets'},
    placeholder: {
      'zh-CN': '搜索常用指令、文案或拼音...',
      en: 'Search snippets, commands, or aliases...',
    },
    latencyMs: '18ms',
  },
  {
    id: 'capture',
    label: {'zh-CN': '截图翻译', en: 'Capture'},
    placeholder: {
      'zh-CN': '框选区域 OCR · 即时双语译文',
      en: 'Region OCR · Instant translation',
    },
    latencyMs: '34ms',
  },
  {
    id: 'plugins',
    label: {'zh-CN': '插件中心', en: 'Plugins'},
    placeholder: {
      'zh-CN': '统一管理桌面小工具模块...',
      en: 'Manage modular desktop plugins...',
    },
    latencyMs: '12ms',
  },
];

interface SnippetItem {
  id: string;
  title: LocalizedText;
  alias: string;
  preview: string;
}

const SNIPPETS: SnippetItem[] = [
  {
    id: 'git-clean',
    title: {'zh-CN': '清理已合并本地分支', en: 'Prune merged branches'},
    alias: 'git',
    preview: 'git branch --merged | grep -v main | xargs git branch -d',
  },
  {
    id: 'reply-review',
    title: {'zh-CN': '评审跟进常用回复', en: 'Review follow-up reply'},
    alias: 'hf',
    preview: '已核实改动并补充边界自测，更新提交后请复核。',
  },
  {
    id: 'ssh-check',
    title: {'zh-CN': '本地端口占用快查', en: 'Check local port'},
    alias: 'port',
    preview: 'lsof -nP -iTCP:3000 -sTCP:LISTEN',
  },
];

interface PluginItem {
  id: string;
  name: LocalizedText;
  meta: LocalizedText;
  defaultEnabled: boolean;
}

const PLUGINS: PluginItem[] = [
  {
    id: 'clipboard',
    name: {'zh-CN': '片段与剪贴板', en: 'Snippets & Clipboard'},
    meta: {
      'zh-CN': '本地 SQLite · 极速检索',
      en: 'Local SQLite · Instant search',
    },
    defaultEnabled: true,
  },
  {
    id: 'capture',
    name: {'zh-CN': '截图 OCR 与翻译', en: 'Capture OCR & Translate'},
    meta: {'zh-CN': '选区识别 · 双语对照', en: 'Region OCR · Bilingual view'},
    defaultEnabled: true,
  },
  {
    id: 'ai-polish',
    name: {'zh-CN': 'AI 文本润色', en: 'AI Text Polish'},
    meta: {'zh-CN': '语境改写 · 一键替换', en: 'Tone rewrite · Quick replace'},
    defaultEnabled: true,
  },
  {
    id: 'picker',
    name: {'zh-CN': '屏幕取色与小工具', en: 'Color Picker & Mini Tools'},
    meta: {'zh-CN': '按需挂载 · 统一入口', en: 'Modular · Single launcher'},
    defaultEnabled: false,
  },
];

export function ToolHubLab() {
  const {isZh, pick} = useLocale();
  const [mode, setMode] = useState<ToolHubMode>('snippets');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [polished, setPolished] = useState(false);
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PLUGINS.map(item => [item.id, item.defaultEnabled])),
  );

  const activeMode =
    MODE_OPTIONS.find(item => item.id === mode) ?? MODE_OPTIONS[0];

  const normalizedQuery = query.trim().toLowerCase();
  const filteredSnippets = normalizedQuery
    ? SNIPPETS.filter(
        item =>
          item.alias.includes(normalizedQuery) ||
          item.preview.toLowerCase().includes(normalizedQuery) ||
          item.title['zh-CN'].toLowerCase().includes(normalizedQuery) ||
          item.title.en.toLowerCase().includes(normalizedQuery),
      )
    : SNIPPETS;

  const enabledCount = PLUGINS.filter(item => enabledMap[item.id]).length;

  const handleCopySnippet = async (snippet: SnippetItem) => {
    try {
      await navigator.clipboard.writeText(snippet.preview);
    } catch {
      // Clipboard may be unavailable
    }
    setCopiedId(snippet.id);
    window.setTimeout(() => {
      setCopiedId(prev => (prev === snippet.id ? null : prev));
    }, 1600);
  };

  const togglePlugin = (id: string) => {
    setEnabledMap(prev => ({...prev, [id]: !prev[id]}));
  };

  return (
    <div className="toolhub-lab-root">
      {/* Top Mode Switcher — nowrap + shrink-0 so labels never truncate */}
      <div
        className="toolhub-mode-row"
        role="tablist"
        aria-label={isZh ? '米由工具箱桌面模式切换' : 'ToolHub mode switch'}>
        {MODE_OPTIONS.map(item => {
          const isActive = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-active={isActive}
              className="toolhub-mode-btn"
              onClick={() => setMode(item.id)}>
              {isActive ? (
                <SharedIndicator
                  layoutId="toolhub-mode-indicator"
                  className="toolhub-mode-indicator"
                  transition={springSnappy}
                />
              ) : null}
              <span className="toolhub-mode-label">{pick(item.label)}</span>
            </button>
          );
        })}
      </div>

      {/* macOS Command Palette / Launcher Surface (Single-layer, borderless, zero-shadow) */}
      <div className="toolhub-launcher">
        <div className="toolhub-search-bar">
          <svg
            className="toolhub-search-icon"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true">
            <circle
              cx="7"
              cy="7"
              r="4.75"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M10.5 10.5L13.5 13.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="text"
            className="toolhub-search-input"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              if (mode !== 'snippets') {
                setMode('snippets');
              }
            }}
            placeholder={pick(activeMode.placeholder)}
            aria-label={isZh ? '米由工具箱快捷搜索' : 'ToolHub quick search'}
          />
          <span className="toolhub-latency-badge">{activeMode.latencyMs}</span>
          <kbd className="toolhub-hotkey-kbd">⌘⇧Space</kbd>
        </div>

        <FluidContent
          contentKey={`${mode}-${isZh ? 'zh' : 'en'}`}
          transition={springMorph}
          offset={5}
          animateHeight={false}>
          {mode === 'snippets' ? (
            <div className="toolhub-list">
              {(filteredSnippets.length > 0 ? filteredSnippets : SNIPPETS).map(
                snippet => {
                  const isCopied = copiedId === snippet.id;
                  return (
                    <div key={snippet.id} className="toolhub-snippet-row">
                      <div className="toolhub-snippet-copy">
                        <div className="toolhub-snippet-head">
                          <span className="toolhub-snippet-title">
                            {pick(snippet.title)}
                          </span>
                          <span className="toolhub-snippet-alias">
                            {snippet.alias}
                          </span>
                        </div>
                        <code className="toolhub-snippet-code">
                          {snippet.preview}
                        </code>
                      </div>
                      <Theme theme={portalTheme} mode="dark">
                        <Button
                          variant="secondary"
                          size="sm"
                          label={
                            isCopied
                              ? isZh
                                ? '已快贴'
                                : 'Pasted'
                              : isZh
                                ? '快贴'
                                : 'Paste'
                          }
                          onClick={() => handleCopySnippet(snippet)}>
                          <MorphStatusLabel
                            statusKey={`${isCopied ? 'pasted' : 'idle'}-${isZh ? 'zh' : 'en'}`}
                            label={
                              isCopied
                                ? isZh
                                  ? '已快贴'
                                  : 'Pasted'
                                : isZh
                                  ? '快贴'
                                  : 'Paste'
                            }
                          />
                        </Button>
                      </Theme>
                    </div>
                  );
                },
              )}
            </div>
          ) : null}

          {mode === 'capture' ? (
            <div className="toolhub-capture-pane">
              <div className="toolhub-capture-grid">
                <div className="toolhub-capture-block">
                  <span className="toolhub-capture-tag">OCR · English</span>
                  <p className="toolhub-capture-text">
                    Keep frequently used utilities behind one shortcut instead
                    of scattering windows across the desktop.
                  </p>
                </div>
                <div className="toolhub-capture-block toolhub-capture-result">
                  <span className="toolhub-capture-tag">
                    {polished
                      ? isZh
                        ? 'AI 润色 · 更自然'
                        : 'AI Polish · Refined'
                      : isZh
                        ? '即时译文 · 直译'
                        : 'Translation · Literal'}
                  </span>
                  <FluidContent
                    contentKey={`polish-${polished ? 'on' : 'off'}-${isZh ? 'zh' : 'en'}`}
                    transition={springMorph}
                    offset={3}
                    animateHeight={false}>
                    <p className="toolhub-capture-text">
                      {polished
                        ? isZh
                          ? '把高频小工具收进一个快捷键入口，告别满屏散落的窗口。'
                          : 'Keep everyday tools inside one shortcut launcher instead of scattered windows.'
                        : isZh
                          ? '将常用的实用工具保留在一个快捷键后面，而不是把窗口分散在桌面上。'
                          : 'Retain frequently used utilities behind one shortcut rather than scattering windows across the desktop.'}
                    </p>
                  </FluidContent>
                </div>
              </div>
              <div className="toolhub-capture-actions">
                <span className="toolhub-capture-meta">
                  {isZh
                    ? '截图选区已识别 · 15 词'
                    : 'Region recognized · 15 words'}
                </span>
                <Theme theme={portalTheme} mode="dark">
                  <Button
                    variant="secondary"
                    size="sm"
                    label={
                      polished
                        ? isZh
                          ? '查看直译'
                          : 'Literal'
                        : isZh
                          ? 'AI 润色'
                          : 'AI Polish'
                    }
                    onClick={() => setPolished(prev => !prev)}
                  />
                </Theme>
              </div>
            </div>
          ) : null}

          {mode === 'plugins' ? (
            <div className="toolhub-plugins-pane">
              <div className="toolhub-plugins-head">
                <span className="toolhub-plugins-label">
                  {isZh ? '模块化插件主机' : 'Modular Plugin Host'}
                </span>
                <span className="toolhub-plugins-count">
                  <AnimatedNumber
                    value={enabledCount}
                    suffix={`/${PLUGINS.length}`}
                  />
                  <span>{isZh ? ' 已启用' : ' Active'}</span>
                </span>
              </div>
              <div className="toolhub-list">
                {PLUGINS.map(plugin => {
                  const enabled = Boolean(enabledMap[plugin.id]);
                  return (
                    <div key={plugin.id} className="toolhub-plugin-row">
                      <div className="toolhub-plugin-info">
                        <span className="toolhub-plugin-name">
                          {pick(plugin.name)}
                        </span>
                        <span className="toolhub-plugin-meta">
                          {pick(plugin.meta)}
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={pick(plugin.name)}
                        data-checked={enabled}
                        className="toolhub-switch"
                        onClick={() => togglePlugin(plugin.id)}>
                        <motion.span
                          className="toolhub-switch-thumb"
                          initial={false}
                          animate={{x: enabled ? 14 : 0}}
                          transition={springSnappy}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </FluidContent>

        <div className="toolhub-footer">
          <span className="toolhub-footer-tech">Electron · React · SQLite</span>
          <span className="toolhub-footer-status">
            {isZh ? 'macOS · 演进中' : 'macOS · In progress'}
          </span>
        </div>
      </div>
    </div>
  );
}
