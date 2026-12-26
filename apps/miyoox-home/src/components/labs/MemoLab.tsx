// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {
  AnimatedNumber,
  FluidContent,
  springMorph,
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
  scope: LocalizedText;
  note: LocalizedText;
  schedule: LocalizedText;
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
    scope: {'zh-CN': '夫妻共享账本', en: 'Shared family ledger'},
    note: {
      'zh-CN': '自动归入本月育儿支出并同步给另一半',
      en: 'Categorized under monthly family spend and synced to your partner',
    },
    schedule: {'zh-CN': '已记入今日家庭收支', en: 'Logged to daily expenses'},
  },
  {
    id: 'redpacket',
    utterance: {
      'zh-CN': '收到外婆满月红包 2000',
      en: 'Grandma gift envelope ¥2000',
    },
    type: {'zh-CN': '礼金收入', en: 'Gift'},
    category: {'zh-CN': '孩子红包 · 亲友礼金', en: 'Baby · Gift Ledger'},
    amount: 2000,
    amountPrefix: {'zh-CN': '+¥', en: '+¥'},
    amountSuffix: {'zh-CN': '', en: ''},
    scope: {'zh-CN': '孩子专属礼金簿', en: 'Baby gift ledger'},
    note: {
      'zh-CN': '记录来往人情来源「外婆」，便于后续回礼查询',
      en: 'Tagged gift giver "Grandma" for future reciprocal tracking',
    },
    schedule: {'zh-CN': '已归档至礼金台账', en: 'Archived to gift book'},
  },
  {
    id: 'checkup',
    utterance: {
      'zh-CN': '周六上午儿保提醒',
      en: 'Sat morning checkup reminder',
    },
    type: {'zh-CN': '家庭待办', en: 'Routine'},
    category: {'zh-CN': '育儿日程 · 提醒', en: 'Family · Reminder'},
    amount: 9,
    amountPrefix: {'zh-CN': '周六 ', en: 'Sat '},
    amountSuffix: {'zh-CN': ':00', en: ':00'},
    scope: {'zh-CN': '夫妻共享待办', en: 'Shared family tasks'},
    note: {
      'zh-CN': '自动创建双人共享日程，提前 1 小时微信提醒',
      en: 'Created a shared calendar event with a 1-hour WeChat reminder',
    },
    schedule: {
      'zh-CN': '待完成 · 已同步日历',
      en: 'Scheduled · Calendar synced',
    },
  },
];

export function MemoLab() {
  const [selectedId, setSelectedId] = useState<string>(EXAMPLES[0].id);
  const {isZh, pick} = useLocale();
  const current = EXAMPLES.find(item => item.id === selectedId) ?? EXAMPLES[0];

  return (
    <div>
      <div
        className="memo-prompt-row"
        role="group"
        aria-label={isZh ? '自然语言输入例句' : 'Natural-language examples'}>
        {EXAMPLES.map(item => (
          <button
            key={item.id}
            type="button"
            className="memo-prompt-btn"
            data-active={item.id === selectedId}
            onClick={() => setSelectedId(item.id)}>
            {isZh ? `「${pick(item.utterance)}」` : `"${pick(item.utterance)}"`}
          </button>
        ))}
      </div>

      <div className="memo-output-surface">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: 12,
            paddingBottom: 14,
            marginBottom: 14,
          }}>
          <div style={{minWidth: 0, flex: 1}}>
            <FluidContent
              contentKey={`${current.id}-${isZh ? 'zh' : 'en'}`}
              transition={springMorph}
              offset={4}
              animateHeight={false}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--iris-text)',
                    flexShrink: 0,
                  }}>
                  {pick(current.type)}
                </span>
                <span style={{fontSize: 13, fontWeight: 700}}>
                  {pick(current.category)}
                </span>
              </div>
            </FluidContent>
          </div>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              flexShrink: 0,
            }}>
            <AnimatedNumber
              value={current.amount}
              prefix={pick(current.amountPrefix)}
              suffix={pick(current.amountSuffix)}
            />
          </span>
        </div>

        <FluidContent
          contentKey={`${current.id}-${isZh ? 'zh' : 'en'}`}
          transition={springMorph}
          offset={6}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                fontWeight: 300,
                color: 'var(--ink-secondary)',
              }}>
              <span>{isZh ? '归属账本' : 'Ledger'}</span>
              <span style={{color: 'var(--ink-primary)', fontWeight: 600}}>
                {pick(current.scope)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                fontWeight: 300,
                color: 'var(--ink-secondary)',
              }}>
              <span>{isZh ? '处理状态' : 'Status'}</span>
              <span style={{fontFamily: 'var(--font-mono)', fontSize: 12}}>
                {pick(current.schedule)}
              </span>
            </div>
            <p
              style={{
                margin: '6px 0 0',
                fontSize: 13,
                fontWeight: 300,
                color: 'var(--ink-muted)',
              }}>
              {pick(current.note)}
            </p>
          </div>
        </FluidContent>
      </div>
    </div>
  );
}
