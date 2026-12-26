// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {motion, springSheet} from '@zhoujieh/miyoo-design/motion';
import {useLocale, type LocalizedText} from '../../i18n/LocaleContext';

interface PhotoFrame {
  id: string;
  date: string;
  title: LocalizedText;
  accentShape: 'horizon' | 'arch' | 'grid';
}

const FRAMES: PhotoFrame[] = [
  {
    id: 'f1',
    date: '2026.10',
    title: {'zh-CN': '秋日午后暖光', en: 'Autumn afternoon light'},
    accentShape: 'horizon',
  },
  {
    id: 'f2',
    date: '2026.11',
    title: {'zh-CN': '庭院建筑折角', en: 'Courtyard architecture'},
    accentShape: 'arch',
  },
  {
    id: 'f3',
    date: '2026.12',
    title: {'zh-CN': '冬日窗格索引', en: 'Winter window grid'},
    accentShape: 'grid',
  },
];

function MinimalComposition({shape}: {shape: PhotoFrame['accentShape']}) {
  if (shape === 'horizon') {
    return (
      <svg
        width="100%"
        height="100"
        viewBox="0 0 220 100"
        style={{borderRadius: 10, overflow: 'hidden'}}
        aria-hidden="true">
        <rect width="220" height="100" fill="var(--album-canvas)" />
        <rect y="64" width="220" height="36" fill="var(--album-sand)" />
        <line
          x1="0"
          y1="64"
          x2="220"
          y2="64"
          stroke="var(--album-ink)"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <circle
          cx="164"
          cy="36"
          r="16"
          fill="var(--album-ink)"
          fillOpacity="0.88"
        />
      </svg>
    );
  }
  if (shape === 'arch') {
    return (
      <svg
        width="100%"
        height="100"
        viewBox="0 0 220 100"
        style={{borderRadius: 10, overflow: 'hidden'}}
        aria-hidden="true">
        <rect width="220" height="100" fill="var(--album-canvas)" />
        <path
          d="M56 100 V48 A54 54 0 0 1 164 48 V100 Z"
          fill="var(--album-sand)"
        />
        <path
          d="M56 100 V48 A54 54 0 0 1 164 48 V100"
          fill="none"
          stroke="var(--album-ink)"
          strokeOpacity="0.58"
          strokeWidth="1.5"
        />
        <rect
          x="92"
          y="54"
          width="36"
          height="46"
          fill="var(--album-ink)"
          fillOpacity="0.84"
        />
      </svg>
    );
  }
  return (
    <svg
      width="100%"
      height="100"
      viewBox="0 0 220 100"
      style={{borderRadius: 10, overflow: 'hidden'}}
      aria-hidden="true">
      <rect width="220" height="100" fill="var(--album-canvas)" />
      <rect x="147" y="0" width="73" height="50" fill="var(--album-sand)" />
      <rect
        x="0"
        y="50"
        width="73"
        height="50"
        fill="var(--album-ink)"
        fillOpacity="0.16"
      />
      <line
        x1="73"
        y1="0"
        x2="73"
        y2="100"
        stroke="var(--album-ink)"
        strokeOpacity="0.24"
      />
      <line
        x1="147"
        y1="0"
        x2="147"
        y2="100"
        stroke="var(--album-ink)"
        strokeOpacity="0.24"
      />
      <line
        x1="0"
        y1="50"
        x2="220"
        y2="50"
        stroke="var(--album-ink)"
        strokeOpacity="0.24"
      />
      <circle
        cx="183"
        cy="25"
        r="9"
        fill="var(--album-ink)"
        fillOpacity="0.82"
      />
    </svg>
  );
}

export function AlbumLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const {isZh, pick} = useLocale();

  const cycleNext = () => {
    setActiveIndex(prev => (prev + 1) % FRAMES.length);
  };

  return (
    <div className="album-stage">
      <div className="album-stack-viewport" data-cursor="TRY">
        {FRAMES.map((frame, index) => {
          const offset = (index - activeIndex + FRAMES.length) % FRAMES.length;
          const isFront = offset === 0;
          const x = offset === 0 ? 0 : offset === 1 ? 34 : -34;
          const y = offset === 0 ? 0 : 10;
          const rotate = offset === 0 ? 0 : offset === 1 ? 3.5 : -3.5;
          const scale = isFront ? 1 : 0.92;
          const opacity = isFront ? 1 : 0.78;

          return (
            <motion.div
              key={frame.id}
              className="album-photo-card"
              data-front={isFront}
              style={{
                zIndex: isFront ? 3 : 2 - offset,
              }}
              animate={{x, y, rotate, scale, opacity}}
              transition={springSheet}
              onClick={isFront ? cycleNext : () => setActiveIndex(index)}>
              <MinimalComposition shape={frame.accentShape} />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 8,
                  opacity: isFront ? 1 : 0,
                  transition: 'opacity 180ms ease',
                }}>
                <span style={{fontSize: 13, fontWeight: 700}}>
                  {pick(frame.title)}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    color: 'var(--album-muted)',
                  }}>
                  {frame.date}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="album-timeline">
        <input
          type="range"
          min={0}
          max={FRAMES.length - 1}
          step={1}
          value={activeIndex}
          aria-label={isZh ? '相册时间轴游标' : 'Album timeline scrubber'}
          className="editorial-range"
          onChange={e => setActiveIndex(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
