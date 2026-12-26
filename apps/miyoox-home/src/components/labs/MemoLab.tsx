// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {
  AnimatedNumber,
  FluidContent,
  springMorph,
} from '@zhoujieh/miyoo-design/motion';

interface MemoExample {
  id: string;
  utterance: string;
  type: '支出' | '礼金收入' | '家庭待办';
  category: string;
  amount: number;
  amountPrefix: string;
  amountSuffix: string;
  scope: string;
  note: string;
  schedule: string;
}

const EXAMPLES: MemoExample[] = [
  {
    id: 'books',
    utterance: '给娃买绘本 68',
    type: '支出',
    category: '育儿 · 图书绘本',
    amount: 68,
    amountPrefix: '-¥',
    amountSuffix: '',
    scope: '夫妻共享账本',
    note: '自动归入本月育儿支出并同步给另一半',
    schedule: '已记入今日家庭收支',
  },
  {
    id: 'redpacket',
    utterance: '收到外婆满月红包 2000',
    type: '礼金收入',
    category: '孩子红包 · 亲友礼金',
    amount: 2000,
    amountPrefix: '+¥',
    amountSuffix: '',
    scope: '孩子专属礼金簿',
    note: '记录来往人情来源「外婆」，便于后续回礼查询',
    schedule: '已归档至礼金台账',
  },
  {
    id: 'checkup',
    utterance: '周六上午儿保提醒',
    type: '家庭待办',
    category: '育儿日程 · 提醒',
    amount: 9,
    amountPrefix: '周六 ',
    amountSuffix: ':00',
    scope: '夫妻共享待办',
    note: '自动创建双人共享日程，提前 1 小时微信提醒',
    schedule: '待完成 · 已同步日历',
  },
];

export function MemoLab() {
  const [selectedId, setSelectedId] = useState<string>(EXAMPLES[0].id);
  const current = EXAMPLES.find(item => item.id === selectedId) ?? EXAMPLES[0];

  return (
    <div>
      <div
        className="memo-prompt-row"
        role="group"
        aria-label="自然语言输入例句">
        {EXAMPLES.map(item => (
          <button
            key={item.id}
            type="button"
            className="memo-prompt-btn"
            data-active={item.id === selectedId}
            onClick={() => setSelectedId(item.id)}>
            「{item.utterance}」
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
              contentKey={current.id}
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
                  {current.type}
                </span>
                <span style={{fontSize: 13, fontWeight: 700}}>
                  {current.category}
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
              prefix={current.amountPrefix}
              suffix={current.amountSuffix}
            />
          </span>
        </div>

        <FluidContent
          contentKey={current.id}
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
              <span>归属账本</span>
              <span style={{color: 'var(--ink-primary)', fontWeight: 600}}>
                {current.scope}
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
              <span>处理状态</span>
              <span style={{fontFamily: 'var(--font-mono)', fontSize: 12}}>
                {current.schedule}
              </span>
            </div>
            <p
              style={{
                margin: '6px 0 0',
                fontSize: 13,
                fontWeight: 300,
                color: 'var(--ink-muted)',
              }}>
              {current.note}
            </p>
          </div>
        </FluidContent>
      </div>
    </div>
  );
}
