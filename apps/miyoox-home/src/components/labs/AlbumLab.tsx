// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState, type CSSProperties} from 'react';
import {motion, springSheet, springSnappy} from '@zhoujieh/miyoo-design/motion';
import {useLocale, type LocalizedText} from '../../i18n/LocaleContext';

type PhotoScene = 'autumn' | 'mist' | 'arcade';

interface PhotoFrame {
  id: string;
  date: string;
  title: LocalizedText;
  scene: PhotoScene;
}

const FRAMES: PhotoFrame[] = [
  {
    id: 'autumn',
    date: '2026.10',
    title: {'zh-CN': '秋日午后暖光', en: 'Autumn Afternoon'},
    scene: 'autumn',
  },
  {
    id: 'mist',
    date: '2026.11',
    title: {'zh-CN': '鸢尾云海晨雾', en: 'Iris Morning Mist'},
    scene: 'mist',
  },
  {
    id: 'arcade',
    date: '2026.12',
    title: {'zh-CN': '冬日拱廊光影', en: 'Winter Arcade'},
    scene: 'arcade',
  },
];

function GalleryPhotography({scene}: {scene: PhotoScene}) {
  if (scene === 'autumn') {
    return (
      <svg
        className="album-photo-svg"
        viewBox="0 0 280 176"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true">
        <defs>
          <linearGradient id="autumn-wall" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF5EC" />
            <stop offset="52%" stopColor="#F0E3D1" />
            <stop offset="100%" stopColor="#D7C3AE" />
          </linearGradient>
          <linearGradient id="autumn-beam-1" x1="0%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#F3E1C8" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#EBD8BF" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient
            id="autumn-shadow"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%">
            <stop offset="0%" stopColor="#C9B5A0" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#AE9682" stopOpacity="0.22" />
          </linearGradient>
          <radialGradient id="autumn-glow" cx="76%" cy="22%" r="58%">
            <stop offset="0%" stopColor="#FFFBF4" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#F2DFC5" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#EBD8BF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm cream plaster wall */}
        <rect width="280" height="176" fill="url(#autumn-wall)" />

        {/* Architectural left recessed wall plane */}
        <polygon points="0,0 82,0 64,176 0,176" fill="url(#autumn-shadow)" />

        {/* Diffuse warm bounce glow */}
        <rect width="280" height="176" fill="url(#autumn-glow)" />

        {/* Slanted afternoon windowpane light shafts */}
        <polygon
          points="96,0 172,0 124,148 52,148"
          fill="url(#autumn-beam-1)"
        />
        <polygon
          points="182,0 256,0 206,148 134,148"
          fill="url(#autumn-beam-1)"
          opacity="0.86"
        />

        {/* Soft horizontal window mullion shadow band */}
        <polygon
          points="66,64 238,54 234,63 63,73"
          fill="#C9B5A0"
          opacity="0.34"
        />

        {/* Quiet warm floor ledge & soft sunlight spill */}
        <rect y="146" width="280" height="30" fill="#E4D4C0" />
        <polygon
          points="52,146 124,146 108,176 34,176"
          fill="#F8F2E7"
          opacity="0.7"
        />
        <polygon
          points="134,146 206,146 190,176 116,176"
          fill="#F8F2E7"
          opacity="0.56"
        />
      </svg>
    );
  }

  if (scene === 'mist') {
    return (
      <svg
        className="album-photo-svg"
        viewBox="0 0 280 176"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true">
        <defs>
          <linearGradient id="mist-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F6F3FB" />
            <stop offset="56%" stopColor="#E6DDF6" />
            <stop offset="100%" stopColor="#D4C6EC" />
          </linearGradient>
          <radialGradient id="mist-sun" cx="72%" cy="28%" r="44%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="38%" stopColor="#EFE9FA" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#D8CCF0" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mist-veil" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F4F0FA" stopOpacity="0" />
            <stop offset="38%" stopColor="#F4F0FA" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#D8CCF0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mist-ridge-mid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8A79A4" />
            <stop offset="100%" stopColor="#65567D" />
          </linearGradient>
          <linearGradient
            id="mist-ridge-near"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%">
            <stop offset="0%" stopColor="#463858" />
            <stop offset="100%" stopColor="#2B2238" />
          </linearGradient>
        </defs>

        {/* Milky iris dawn sky */}
        <rect width="280" height="176" fill="url(#mist-sky)" />
        <rect width="280" height="176" fill="url(#mist-sun)" />
        <circle cx="202" cy="48" r="14" fill="#FFFFFF" opacity="0.88" />

        {/* Far misty mountain range */}
        <path
          d="M0 112 C42 84, 88 92, 134 102 C178 112, 224 76, 280 94 L280 176 L0 176 Z"
          fill="#BCAED6"
          opacity="0.74"
        />

        {/* Soft cloud mist ribbon */}
        <path
          d="M0 116 C64 104, 132 126, 210 112 C242 106, 264 108, 280 112 L280 148 L0 148 Z"
          fill="url(#mist-veil)"
        />

        {/* Mid twilight plum ridge */}
        <path
          d="M0 132 C54 114, 104 96, 156 118 C202 138, 238 112, 280 120 L280 176 L0 176 Z"
          fill="url(#mist-ridge-mid)"
        />

        {/* Lower valley haze */}
        <path
          d="M0 132 C68 120, 140 142, 218 128 C248 122, 266 126, 280 130 L280 164 L0 164 Z"
          fill="url(#mist-veil)"
          opacity="0.7"
        />

        {/* Foreground deep plum silhouette */}
        <path
          d="M0 154 C48 138, 96 146, 150 156 C206 166, 244 134, 280 144 L280 176 L0 176 Z"
          fill="url(#mist-ridge-near)"
        />
      </svg>
    );
  }

  return (
    <svg
      className="album-photo-svg"
      viewBox="0 0 280 176"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true">
      <defs>
        <linearGradient id="arcade-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8F5F0" />
          <stop offset="60%" stopColor="#EAE3DA" />
          <stop offset="100%" stopColor="#D7CEC4" />
        </linearGradient>
        <linearGradient id="arcade-light" x1="12%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.86" />
          <stop offset="62%" stopColor="#F3ECE3" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#DDD5CA" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="arcade-pillar" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#342B39" />
          <stop offset="100%" stopColor="#4B4052" />
        </linearGradient>
        <linearGradient id="arcade-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#DDD5CA" />
          <stop offset="100%" stopColor="#C8BFB8" />
        </linearGradient>
      </defs>

      {/* Plaster gallery background */}
      <rect width="280" height="176" fill="url(#arcade-bg)" />

      {/* Floor plane */}
      <rect y="138" width="280" height="38" fill="url(#arcade-floor)" />

      {/* Deepest receding arch */}
      <path
        d="M174 138 V78 A44 44 0 0 1 262 78 V138 Z"
        fill="#B6ACB6"
        opacity="0.62"
      />
      <path
        d="M190 138 V84 A28 28 0 0 1 246 84 V138 Z"
        fill="#F6F2EC"
        opacity="0.88"
      />

      {/* Mid modernist arch */}
      <path
        d="M92 138 V62 A58 58 0 0 1 208 62 V138 Z"
        fill="#9E939F"
        opacity="0.72"
      />
      <path d="M112 138 V68 A38 38 0 0 1 188 68 V138 Z" fill="#EFEAE2" />

      {/* Foreground plum-ink architectural arch frame */}
      <path
        d="M0 0 H280 V138 H148 V64 A62 62 0 0 0 24 64 V138 H0 Z"
        fill="url(#arcade-pillar)"
        opacity="0.92"
      />

      {/* Soft diagonal skylight wash */}
      <polygon points="36,0 136,0 186,176 74,176" fill="url(#arcade-light)" />

      {/* Inverted subtle arch reflection on terrazzo floor */}
      <ellipse
        cx="116"
        cy="158"
        rx="58"
        ry="10"
        fill="#FAF7F2"
        opacity="0.46"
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

  const rangePct = `${Math.round((activeIndex / (FRAMES.length - 1)) * 100)}%`;

  return (
    <div className="album-stage">
      {/* Minimal gallery status chrome (zero numbering) */}
      <div className="album-top-bar">
        <div
          className="album-dot-nav"
          role="tablist"
          aria-label={isZh ? '精选相册卡片' : 'Curated gallery cards'}>
          {FRAMES.map((frame, index) => {
            const isActive = index === activeIndex;
            return (
              <motion.button
                key={frame.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={pick(frame.title)}
                className="album-dot-btn"
                data-active={isActive}
                animate={{width: isActive ? 20 : 6}}
                transition={springSnappy}
                onClick={() => setActiveIndex(index)}
              />
            );
          })}
        </div>

        <span className="album-sync-pill">
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true">
            <path
              d="M4.6 12H11.8A2.7 2.7 0 0 0 12.1 6.62A3.9 3.9 0 0 0 4.55 5.4A3.1 3.1 0 0 0 4.6 12Z"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{isZh ? '原图云端同步' : 'Originals synced'}</span>
        </span>
      </div>

      {/* Layered Warm-Paper Gallery Stack */}
      <div className="album-stack-viewport" data-cursor="TRY">
        {FRAMES.map((frame, index) => {
          const offset = (index - activeIndex + FRAMES.length) % FRAMES.length;
          const isFront = offset === 0;
          const x = offset === 0 ? 0 : offset === 1 ? 74 : -74;
          const y = offset === 0 ? 0 : 12;
          const rotate = offset === 0 ? 0 : offset === 1 ? 5 : -5;
          const scale = isFront ? 1 : 0.88;
          const opacity = isFront ? 1 : 0.68;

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
              <div className="album-photo-frame">
                <GalleryPhotography scene={frame.scene} />
              </div>

              <div className="album-card-meta" data-visible={isFront}>
                <span className="album-card-title">{pick(frame.title)}</span>
                <span className="album-card-date">{frame.date}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Minimal Iris Thin-Track Timeline Scrubber */}
      <div className="album-timeline">
        <input
          type="range"
          min={0}
          max={FRAMES.length - 1}
          step={1}
          value={activeIndex}
          style={{'--range-pct': rangePct} as CSSProperties}
          aria-label={isZh ? '相册时间轴游标' : 'Album timeline scrubber'}
          className="editorial-range"
          onChange={e => setActiveIndex(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
