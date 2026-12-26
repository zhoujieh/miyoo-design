// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {
  FluidContent,
  SharedIndicator,
  springMorph,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
import {useLocale, type LocalizedText} from '../../i18n/LocaleContext';

type PhotoScene = 'kyoto' | 'camp' | 'film';
type DeviceView = 'desktop' | 'mobile';

interface PhotoCollection {
  id: PhotoScene;
  title: LocalizedText;
  countLabel: LocalizedText;
  location: LocalizedText;
  date: string;
}

const COLLECTIONS: PhotoCollection[] = [
  {
    id: 'kyoto',
    title: {'zh-CN': '京都秋日', en: 'Kyoto Autumn'},
    countLabel: {'zh-CN': '48 张', en: '48 photos'},
    location: {'zh-CN': '岚山 · 午后暖光', en: 'Arashiyama · Afternoon'},
    date: '2026.10',
  },
  {
    id: 'camp',
    title: {'zh-CN': '周末露营', en: 'Weekend Camp'},
    countLabel: {'zh-CN': '32 张', en: '32 photos'},
    location: {'zh-CN': '山谷 · 晨雾微光', en: 'Valley · Morning Mist'},
    date: '2026.11',
  },
  {
    id: 'film',
    title: {'zh-CN': '日常胶片', en: 'Daily Film'},
    countLabel: {'zh-CN': '126 张', en: '126 photos'},
    location: {'zh-CN': '街角 · 拱廊光影', en: 'Arcade · Soft Shadows'},
    date: '2026.12',
  },
];

function GalleryPhotography({scene}: {scene: PhotoScene}) {
  if (scene === 'kyoto') {
    return (
      <svg
        className="album-photo-svg"
        viewBox="0 0 280 176"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true">
        <defs>
          <linearGradient id="kyoto-wall" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF5EC" />
            <stop offset="52%" stopColor="#EFE1CE" />
            <stop offset="100%" stopColor="#D7C3AE" />
          </linearGradient>
          <linearGradient id="kyoto-beam" x1="0%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#F3E1C8" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#EBD8BF" stopOpacity="0.06" />
          </linearGradient>
          <radialGradient id="kyoto-glow" cx="76%" cy="22%" r="58%">
            <stop offset="0%" stopColor="#FFFBF4" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#F2DFC5" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#EBD8BF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="280" height="176" fill="url(#kyoto-wall)" />
        <polygon points="0,0 82,0 64,176 0,176" fill="#C9B5A0" opacity="0.45" />
        <rect width="280" height="176" fill="url(#kyoto-glow)" />
        <polygon points="96,0 172,0 124,148 52,148" fill="url(#kyoto-beam)" />
        <polygon
          points="182,0 256,0 206,148 134,148"
          fill="url(#kyoto-beam)"
          opacity="0.84"
        />
        <polygon
          points="66,64 238,54 234,63 63,73"
          fill="#C9B5A0"
          opacity="0.32"
        />
        <rect y="146" width="280" height="30" fill="#E4D4C0" />
        <polygon
          points="52,146 124,146 108,176 34,176"
          fill="#F8F2E7"
          opacity="0.7"
        />
      </svg>
    );
  }

  if (scene === 'camp') {
    return (
      <svg
        className="album-photo-svg"
        viewBox="0 0 280 176"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true">
        <defs>
          <linearGradient id="camp-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F6F3FB" />
            <stop offset="56%" stopColor="#E6DDF6" />
            <stop offset="100%" stopColor="#D4C6EC" />
          </linearGradient>
          <radialGradient id="camp-sun" cx="72%" cy="28%" r="44%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="40%" stopColor="#EFE9FA" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#D8CCF0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="280" height="176" fill="url(#camp-sky)" />
        <rect width="280" height="176" fill="url(#camp-sun)" />
        <path
          d="M0 126 Q72 86 146 112 T280 98 V176 H0 Z"
          fill="#C2B4DC"
          opacity="0.58"
        />
        <path
          d="M0 144 Q94 114 176 134 T280 122 V176 H0 Z"
          fill="#8E7EA9"
          opacity="0.52"
        />
        <path
          d="M0 158 Q88 142 184 152 T280 146 V176 H0 Z"
          fill="#55495C"
          opacity="0.46"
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
        <linearGradient id="film-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F6F1EA" />
          <stop offset="100%" stopColor="#DFD5CA" />
        </linearGradient>
        <linearGradient id="film-pillar" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B3143" />
          <stop offset="100%" stopColor="#584C63" />
        </linearGradient>
      </defs>
      <rect width="280" height="176" fill="url(#film-bg)" />
      <rect y="138" width="280" height="38" fill="#E6DDD2" />
      <path d="M112 138 V68 A38 38 0 0 1 188 68 V138 Z" fill="#EFEAE2" />
      <path
        d="M0 0 H280 V138 H148 V64 A62 62 0 0 0 24 64 V138 H0 Z"
        fill="url(#film-pillar)"
        opacity="0.9"
      />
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
  const [activeId, setActiveId] = useState<PhotoScene>('kyoto');
  const [device, setDevice] = useState<DeviceView>('desktop');
  const {isZh, pick} = useLocale();

  const current =
    COLLECTIONS.find(item => item.id === activeId) ?? COLLECTIONS[0];

  return (
    <div className="album-stage">
      {/* Top Bar: Collection Selector + Desktop / Mobile View Toggle */}
      <div className="album-top-bar">
        <div
          className="album-collection-tabs"
          role="tablist"
          aria-label={isZh ? '精选相册合集' : 'Photo collections'}>
          {COLLECTIONS.map(item => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-active={isActive}
                className="album-col-btn"
                onClick={() => setActiveId(item.id)}>
                {isActive ? (
                  <SharedIndicator
                    layoutId="album-collection-indicator"
                    className="album-col-indicator"
                    transition={springSnappy}
                  />
                ) : null}
                <span className="album-col-label">{pick(item.title)}</span>
              </button>
            );
          })}
        </div>

        <div
          className="album-device-switch"
          role="tablist"
          aria-label={isZh ? '浏览设备切换' : 'Device preview switch'}>
          {(
            [
              {id: 'desktop', label: isZh ? '桌面画廊' : 'Desktop'},
              {id: 'mobile', label: isZh ? '移动随身看' : 'Mobile'},
            ] as const
          ).map(item => {
            const isActive = device === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-active={isActive}
                className="album-dev-btn"
                onClick={() => setDevice(item.id)}>
                {isActive ? (
                  <SharedIndicator
                    layoutId="album-device-indicator"
                    className="album-dev-indicator"
                    transition={springSnappy}
                  />
                ) : null}
                <span className="album-dev-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Warm-Paper Real Multi-Device Gallery Stage */}
      <FluidContent
        contentKey={`${device}-${current.id}-${isZh ? 'zh' : 'en'}`}
        transition={springMorph}
        offset={5}
        animateHeight={false}>
        {device === 'desktop' ? (
          <div className="album-paper-desktop">
            <div className="album-desktop-hero">
              <div className="album-desktop-frame">
                <GalleryPhotography scene={current.id} />
              </div>
              <div className="album-desktop-meta">
                <div className="album-desktop-title-row">
                  <span className="album-card-title">
                    {pick(current.title)}
                  </span>
                  <span className="album-count-pill">
                    {pick(current.countLabel)}
                  </span>
                </div>
                <span className="album-card-loc">
                  {pick(current.location)} · {current.date}
                </span>
              </div>
            </div>

            <div className="album-desktop-rail">
              <span className="album-rail-label">
                {isZh ? '全部合集' : 'Collections'}
              </span>
              <div className="album-thumb-list">
                {COLLECTIONS.map(item => {
                  const isSelected = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="album-thumb-item"
                      data-active={isSelected}
                      onClick={() => setActiveId(item.id)}>
                      <span className="album-thumb-preview">
                        <GalleryPhotography scene={item.id} />
                      </span>
                      <span className="album-thumb-info">
                        <span className="album-thumb-name">
                          {pick(item.title)}
                        </span>
                        <span className="album-thumb-count">
                          {pick(item.countLabel)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="album-paper-mobile-wrap">
            <div className="album-mobile-device">
              <div className="album-mobile-top">
                <span className="album-mobile-brand">
                  {isZh ? '米由相册' : 'MiYoo Album'}
                </span>
                <span className="album-mobile-sync">
                  {isZh ? '已同步' : 'Synced'}
                </span>
              </div>

              <div className="album-mobile-photo">
                <GalleryPhotography scene={current.id} />
              </div>

              <div className="album-mobile-info">
                <div className="album-desktop-title-row">
                  <span className="album-card-title">
                    {pick(current.title)}
                  </span>
                  <span className="album-count-pill">
                    {pick(current.countLabel)}
                  </span>
                </div>
                <span className="album-card-loc">
                  {pick(current.location)} · {current.date}
                </span>
              </div>
            </div>
          </div>
        )}
      </FluidContent>
    </div>
  );
}
