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

type MemoScenarioKind = 'expense' | 'gift' | 'routine';

interface MemoExample {
  id: string;
  kind: MemoScenarioKind;
  utterance: LocalizedText;
  type: LocalizedText;
  category: LocalizedText;
  amount: number;
  amountPrefix: LocalizedText;
  amountSuffix: LocalizedText;
  formatKind: 'plain' | 'thousands' | 'hour';
  metricLabel: LocalizedText;
  sharePct: number;
  detailPrimaryLabel: LocalizedText;
  detailPrimaryValue: LocalizedText;
  detailSecondaryLabel: LocalizedText;
  detailSecondaryValue: LocalizedText;
  scope: LocalizedText;
  syncedLabel: LocalizedText;
}

const EXAMPLES: MemoExample[] = [
  {
    id: 'books',
    kind: 'expense',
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
    detailPrimaryLabel: {'zh-CN': '归类', en: 'Category'},
    detailPrimaryValue: {'zh-CN': '自动归入育儿账本', en: 'Auto-filed'},
    detailSecondaryLabel: {'zh-CN': '本月剩余', en: 'Remaining'},
    detailSecondaryValue: {'zh-CN': '¥1,360', en: '¥1,360'},
    scope: {'zh-CN': '夫妻共享账本', en: 'Shared family ledger'},
    syncedLabel: {'zh-CN': '已同步双方', en: 'Synced'},
  },
  {
    id: 'redpacket',
    kind: 'gift',
    utterance: {
      'zh-CN': '收到外婆满月红包 2000',
      en: 'Grandma gift envelope ¥2000',
    },
    type: {'zh-CN': '礼金', en: 'Gift'},
    category: {'zh-CN': '孩子红包 · 亲友往来', en: 'Baby · Gift Ledger'},
    amount: 2000,
    amountPrefix: {'zh-CN': '+¥', en: '+¥'},
    amountSuffix: {'zh-CN': '', en: ''},
    formatKind: 'thousands',
    metricLabel: {'zh-CN': '年度礼金台账', en: 'Annual gift ledger'},
    sharePct: 78,
    detailPrimaryLabel: {'zh-CN': '亲友来源', en: 'From'},
    detailPrimaryValue: {'zh-CN': '外婆 · 满月礼金', en: 'Grandma · Milestone'},
    detailSecondaryLabel: {'zh-CN': '宝宝账户累计', en: 'Total saved'},
    detailSecondaryValue: {'zh-CN': '¥12,800', en: '¥12,800'},
    scope: {'zh-CN': '孩子专属礼金簿', en: 'Baby gift ledger'},
    syncedLabel: {'zh-CN': '已归档同步', en: 'Archived'},
  },
  {
    id: 'checkup',
    kind: 'routine',
    utterance: {
      'zh-CN': '周六上午儿保提醒',
      en: 'Sat morning checkup reminder',
    },
    type: {'zh-CN': '日程', en: 'Routine'},
    category: {'zh-CN': '育儿提醒 · 常规儿保', en: 'Family · Checkup'},
    amount: 9,
    amountPrefix: {'zh-CN': '周六 ', en: 'Sat '},
    amountSuffix: {'zh-CN': ':00', en: ':00'},
    formatKind: 'hour',
    metricLabel: {'zh-CN': '双人提醒', en: 'Dual alert'},
    sharePct: 100,
    detailPrimaryLabel: {'zh-CN': '提前提醒', en: 'Alert'},
    detailPrimaryValue: {
      'zh-CN': '周六 08:30 微信推送',
      en: 'Sat 08:30 WeChat',
    },
    detailSecondaryLabel: {'zh-CN': '通知成员', en: 'Members'},
    detailSecondaryValue: {'zh-CN': '爸爸 & 妈妈', en: 'Mom & Dad'},
    scope: {'zh-CN': '夫妻共享待办', en: 'Shared family tasks'},
    syncedLabel: {'zh-CN': '已同步日程', en: 'Synced'},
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
      {/* Top Soft Borderless Natural-Language Prompt Switcher */}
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

      {/* WeChat Mini-Program Family Space Stream + Tailored Structured Card */}
      <div className="memo-stream-surface">
        <div className="memo-wx-bar">
          <span className="memo-wx-identity">
            <img
              src={
                isZh
                  ? '/brand/kit/logos/subbrands/memo/lockup-zh-reverse.svg'
                  : '/brand/kit/logos/subbrands/memo/lockup-en-reverse.svg'
              }
              alt={isZh ? '米由妙记' : 'MiYoo Memo'}
              className="memo-wx-lockup"
            />
          </span>
          <span className="memo-wx-status">
            <i className="memo-wx-dot" aria-hidden="true" />
            <span>{isZh ? '夫妻实时同步' : 'Couple synced'}</span>
          </span>
        </div>

        {/* Right-aligned User Natural-Language Speech Bubble */}
        <div className="memo-user-row">
          <div className="memo-user-bubble">
            <FluidContent
              contentKey={`msg-${current.id}-${isZh ? 'zh' : 'en'}`}
              transition={springMorph}
              offset={4}
              animateHeight={false}>
              <span>{pick(current.utterance)}</span>
            </FluidContent>
          </div>
        </div>

        {/* Left-aligned Structured Agent Card */}
        <div className="memo-receipt-card">
          <div className="memo-receipt-head">
            <div className="memo-receipt-meta">
              <img
                src="/brand/kit/logos/subbrands/memo/avatar-circle.svg"
                alt=""
                aria-hidden="true"
                className="memo-agent-avatar"
              />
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

          {/* Differentiated Scenario Block: Budget Bar vs Gift Archive vs Dual Schedule */}
          <FluidContent
            contentKey={`body-${current.id}-${isZh ? 'zh' : 'en'}`}
            transition={springMorph}
            offset={4}
            animateHeight={false}>
            {current.kind === 'expense' ? (
              <div className="memo-metric-block">
                <div className="memo-metric-row">
                  <span className="memo-metric-label">
                    {pick(current.metricLabel)}
                  </span>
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
            ) : (
              <div className="memo-detail-grid">
                <div className="memo-detail-cell">
                  <span className="memo-detail-key">
                    {pick(current.detailPrimaryLabel)}
                  </span>
                  <span className="memo-detail-val">
                    {pick(current.detailPrimaryValue)}
                  </span>
                </div>
                <div className="memo-detail-cell">
                  <span className="memo-detail-key">
                    {pick(current.detailSecondaryLabel)}
                  </span>
                  <span className="memo-detail-val">
                    {pick(current.detailSecondaryValue)}
                  </span>
                </div>
              </div>
            )}
          </FluidContent>

          {/* Bottom Row: Overlapping Couple Shared Avatars + Scope + Synced Badge */}
          <div className="memo-shared-footer">
            <div className="memo-shared-left">
              <svg
                className="memo-couple-avatars"
                width="36"
                height="22"
                viewBox="0 0 36 22"
                fill="none"
                aria-hidden="true">
                <circle cx="11" cy="11" r="9.5" fill="#F5F5F7" />
                <circle cx="11" cy="8.8" r="2.7" fill="#1D1D24" />
                <path
                  d="M6.4 16.4C7.2 13.8 9 12.6 11 12.6C13 12.6 14.8 13.8 15.6 16.4"
                  fill="#1D1D24"
                />
                <circle
                  cx="24"
                  cy="11"
                  r="9.5"
                  fill="#52505A"
                  stroke="#1D1D24"
                  strokeWidth="2"
                />
                <circle cx="24" cy="8.8" r="2.7" fill="#F5F5F7" />
                <path
                  d="M19.4 16.4C20.2 13.8 22 12.6 24 12.6C26 12.6 27.8 13.8 28.6 16.4"
                  fill="#F5F5F7"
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
