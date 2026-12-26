// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {motion, springSheet} from '@zhoujieh/miyoo-design/motion';

interface PhotoFrame {
  id: string;
  date: string;
  title: string;
  accentShape: 'horizon' | 'arch' | 'grid';
}

const FRAMES: PhotoFrame[] = [
  {
    id: 'f1',
    date: '2026.10',
    title: '秋日午后暖光',
    accentShape: 'horizon',
  },
  {
    id: 'f2',
    date: '2026.11',
    title: '庭院建筑折角',
    accentShape: 'arch',
  },
  {
    id: 'f3',
    date: '2026.12',
    title: '冬日窗格索引',
    accentShape: 'grid',
  },
];

function MinimalComposition({shape}: {shape: PhotoFrame['accentShape']}) {
  if (shape === 'horizon') {
    return (
      <svg width="100%" height="100" viewBox="0 0 220 100" aria-hidden="true">
        <rect width="220" height="100" fill="rgba(62, 72, 29, 0.06)" />
        <line
          x1="0"
          y1="66"
          x2="220"
          y2="66"
          stroke="#3E481D"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <circle cx="164" cy="36" r="16" fill="#3E481D" fillOpacity="0.82" />
      </svg>
    );
  }
  if (shape === 'arch') {
    return (
      <svg width="100%" height="100" viewBox="0 0 220 100" aria-hidden="true">
        <rect width="220" height="100" fill="rgba(62, 72, 29, 0.06)" />
        <path
          d="M56 100 V48 A54 54 0 0 1 164 48 V100"
          fill="none"
          stroke="#3E481D"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <rect
          x="92"
          y="52"
          width="36"
          height="48"
          fill="#3E481D"
          fillOpacity="0.22"
        />
      </svg>
    );
  }
  return (
    <svg width="100%" height="100" viewBox="0 0 220 100" aria-hidden="true">
      <rect width="220" height="100" fill="rgba(62, 72, 29, 0.06)" />
      <line
        x1="73"
        y1="0"
        x2="73"
        y2="100"
        stroke="#3E481D"
        strokeOpacity="0.24"
      />
      <line
        x1="147"
        y1="0"
        x2="147"
        y2="100"
        stroke="#3E481D"
        strokeOpacity="0.24"
      />
      <line
        x1="0"
        y1="50"
        x2="220"
        y2="50"
        stroke="#3E481D"
        strokeOpacity="0.24"
      />
      <rect
        x="147"
        y="0"
        width="73"
        height="50"
        fill="#3E481D"
        fillOpacity="0.18"
      />
    </svg>
  );
}

export function AlbumLab() {
  const [activeIndex, setActiveIndex] = useState(0);

  const cycleNext = () => {
    setActiveIndex(prev => (prev + 1) % FRAMES.length);
  };

  return (
    <div className="album-stage">
      <div className="album-stack-viewport" data-cursor="TRY">
        {FRAMES.map((frame, index) => {
          const offset = (index - activeIndex + FRAMES.length) % FRAMES.length;
          const isFront = offset === 0;
          const x = offset === 0 ? 0 : offset === 1 ? 36 : -36;
          const y = offset === 0 ? 0 : 12;
          const rotate = offset === 0 ? 0 : offset === 1 ? 3.5 : -3.5;
          const scale = isFront ? 1 : 0.92;
          const opacity = isFront ? 1 : 0.72;

          return (
            <motion.div
              key={frame.id}
              className="album-photo-card"
              style={{
                backgroundColor: 'var(--surface-lifted)',
                color: 'var(--ink-primary)',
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
                }}>
                <span style={{fontSize: 13, fontWeight: 600}}>
                  {frame.title}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    opacity: 0.6,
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
          aria-label="相册时间轴游标"
          className="editorial-range"
          onChange={e => setActiveIndex(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
