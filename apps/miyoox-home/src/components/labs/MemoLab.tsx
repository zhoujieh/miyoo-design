// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {
  AnimatedNumber,
  FluidContent,
  SharedIndicator,
  motion,
  springMorph,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
import {useLocale, type LocalizedText} from '../../i18n/LocaleContext';

interface MemoExample {
  id: string;
  utterance: LocalizedText;
  type: LocalizedText;
  category: LocalizedText;
  amount: number;
  amountPrefix: LocalizedText;
  amountSuffix: LocalizedText;
  formatKind: 'plain' | 'thousands' | 'hour';
  metricLabel: LocalizedText;
  sharePct: number;
  scope: LocalizedText;
  syncedLabel: LocalizedText;
}

const EXAMPLES: MemoExample[] = [
  {
    id: 'books',
    utterance: {
      'zh-CN': '给娃买绘本 68',
      en: 'Picture books for kid ¥68',
    },
    type: {'zh-CN': '支出', en: 'Expense'},
    category: {'zh-CN': '育儿 · 图书绘本', en: 'Family · Books'},
    amount: 68,
    amountPrefix: {'zh-CN': '-¥', en: '-¥'},
    amountSuffix: {'zh-CN': '', en: ''},
    formatKind: 'plain',
    metricLabel: {'zh-CN': '本月育儿预算占比', en: 'Monthly family budget'},
    sharePct: 32,
    scope: {'zh-CN': '夫妻共享账本', en: 'Shared family ledger'},
    syncedLabel: {'zh-CN': '已同步双方', en: 'Synced'},
  },
  {
    id: 'redpacket',
    utterance: {
      'zh-CN': '收到外婆满月红包 2000',
      en: 'Grandma gift envelope ¥2000',
    },
    type: {'zh-CN': '礼金', en: 'Gift'},
    category: {'zh-CN': '孩子红包 · 亲友礼金', en: 'Baby · Gift Ledger'},
    amount: 2000,
    amountPrefix: {'zh-CN': '+¥', en: '+¥'},
    amountSuffix: {'zh-CN': '', en: ''},
    formatKind: 'thousands',
    metricLabel: {'zh-CN': '年度礼金台账进度', en: 'Annual gift ledger'},
    sharePct: 78,
    scope: {'zh-CN': '孩子专属礼金簿', en: 'Baby gift ledger'},
    syncedLabel: {'zh-CN': '已归档同步', en: 'Archived'},
  },
  {
    id: 'checkup',
    utterance: {
      'zh-CN': '周六上午儿保提醒',
      en: 'Sat morning checkup reminder',
    },
    type: {'zh-CN': '提醒', en: 'Routine'},
    category: {'zh-CN': '育儿日程 · 儿保', en: 'Family · Checkup'},
    amount: 9,
    amountPrefix: {'zh-CN': '周六 ', en: 'Sat '},
    amountSuffix: {'zh-CN': ':00', en: ':00'},
    formatKind: 'hour',
    metricLabel: {'zh-CN': '本周家庭日程完成度', en: 'Weekly family routines'},
    sharePct: 60,
    scope: {'zh-CN': '夫妻共享待办', en: 'Shared family tasks'},
    syncedLabel: {'zh-CN': '已同步日历', en: 'Calendar synced'},
  },
];

function formatMemoAmount(value: number, kind: MemoExample['formatKind']) {
  if (kind === 'thousands') {
    return value.toLocaleString('en-US');
  }
  if (kind === 'hour') {
    return String(value).padStart(2, '0');
  }
  return String(value);
}

export function MemoLab() {
  const [selectedId, setSelectedId] = useState<string>(EXAMPLES[0].id);
  const {isZh, pick} = useLocale();
  const current = EXAMPLES.find(item => item.id === selectedId) ?? EXAMPLES[0];

  return (
    <div className="memo-lab-root">
      {/* Top Soft Borderless Prompt Pills with SharedIndicator */}
      <div
        className="memo-prompt-row"
        role="tablist"
        aria-label={isZh ? '自然语言输入例句' : 'Natural-language examples'}>
        {EXAMPLES.map(item => {
          const isActive = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className="memo-prompt-btn"
              data-active={isActive}
              onClick={() => setSelectedId(item.id)}>
              {isActive ? (
                <SharedIndicator
                  layoutId="memo-prompt-indicator"
                  className="memo-prompt-indicator"
                  transition={springSnappy}
                />
              ) : null}
              <span className="memo-prompt-label">
                {isZh
                  ? `「${pick(item.utterance)}」`
                  : `"${pick(item.utterance)}"`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Middle Conversation Stream + Structured Agent Receipt Panel */}
      <div className="memo-stream-surface">
        {/* Right-aligned User Natural-Language Speech Bubble */}
        <div className="memo-user-row">
          <div className="memo-user-bubble">
            <FluidContent
              contentKey={`user-${current.id}-${isZh ? 'zh' : 'en'}`}
              transition={springMorph}
              offset={4}
              animateHeight={false}>
              <span>{pick(current.utterance)}</span>
            </FluidContent>
          </div>
        </div>

        {/* Left-aligned MiYoo Memo Agent Structured Receipt Card */}
        <div className="memo-receipt-card">
          {/* Top Row: Type Pill + Category + Bold Monospace AnimatedNumber */}
          <div className="memo-receipt-head">
            <div className="memo-receipt-meta">
              <FluidContent
                contentKey={`head-${current.id}-${isZh ? 'zh' : 'en'}`}
                transition={springMorph}
                offset={4}
                animateHeight={false}>
                <div className="memo-receipt-tags">
                  <span className="memo-type-pill">{pick(current.type)}</span>
                  <span className="memo-category-label">
                    {pick(current.category)}
                  </span>
                </div>
              </FluidContent>
            </div>

            <span className="memo-amount-readout">
              <AnimatedNumber
                value={current.amount}
                format={v => formatMemoAmount(v, current.formatKind)}
                prefix={pick(current.amountPrefix)}
                suffix={pick(current.amountSuffix)}
              />
            </span>
          </div>

          {/* Middle Row: Dynamic Spring Category Share / Progress Bar */}
          <div className="memo-metric-block">
            <div className="memo-metric-row">
              <FluidContent
                contentKey={`metric-${current.id}-${isZh ? 'zh' : 'en'}`}
                transition={springMorph}
                offset={3}
                animateHeight={false}>
                <span className="memo-metric-label">
                  {pick(current.metricLabel)}
                </span>
              </FluidContent>
              <span className="memo-metric-pct">
                <AnimatedNumber value={current.sharePct} suffix="%" />
              </span>
            </div>

            <div className="memo-bar-track" aria-hidden="true">
              <motion.div
                className="memo-bar-fill"
                initial={false}
                animate={{width: `${current.sharePct}%`}}
                transition={springMorph}
              />
            </div>
          </div>

          {/* Bottom Row: Overlapping Couple Shared Avatars + Ledger Scope + Checkmark */}
          <div className="memo-shared-footer">
            <div className="memo-shared-left">
              <svg
                className="memo-couple-avatars"
                width="36"
                height="22"
                viewBox="0 0 36 22"
                fill="none"
                aria-hidden="true">
                <circle cx="11" cy="11" r="9.5" fill="#F7F3EE" />
                <circle cx="11" cy="8.8" r="2.7" fill="#261F33" />
                <path
                  d="M6.4 16.4C7.2 13.8 9 12.6 11 12.6C13 12.6 14.8 13.8 15.6 16.4"
                  fill="#261F33"
                />
                <circle
                  cx="24"
                  cy="11"
                  r="9.5"
                  fill="#B091E2"
                  stroke="#261F33"
                  strokeWidth="2"
                />
                <circle cx="24" cy="8.8" r="2.7" fill="#181320" />
                <path
                  d="M19.4 16.4C20.2 13.8 22 12.6 24 12.6C26 12.6 27.8 13.8 28.6 16.4"
                  fill="#181320"
                />
              </svg>

              <FluidContent
                contentKey={`scope-${current.id}-${isZh ? 'zh' : 'en'}`}
                transition={springMorph}
                offset={3}
                animateHeight={false}>
                <span className="memo-scope-label">{pick(current.scope)}</span>
              </FluidContent>
            </div>

            <span className="memo-sync-badge">
              <svg
                width="11"
                height="11"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true">
                <path
                  d="M2.2 6.2L4.8 8.8L9.8 3.4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <FluidContent
                contentKey={`sync-${current.id}-${isZh ? 'zh' : 'en'}`}
                transition={springMorph}
                offset={3}
                animateHeight={false}>
                <span>{pick(current.syncedLabel)}</span>
              </FluidContent>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
