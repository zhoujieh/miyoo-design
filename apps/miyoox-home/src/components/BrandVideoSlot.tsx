// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {IconButton} from '@astryxdesign/core/IconButton';
import {Theme} from '@astryxdesign/core/theme';
import {springSheet} from '@zhoujieh/miyoo-design/motion';
import {motion, useReducedMotion} from 'motion/react';
import {useEffect, useRef, useState} from 'react';
import type {BrandVideoSlotConfig} from '../data/brandVideos';
import {useLocale} from '../i18n/LocaleContext';
import {portalTheme} from '../themes/portal';

export interface BrandVideoSlotProps {
  config: BrandVideoSlotConfig;
  className?: string;
  /** Skip scroll entrance animation when already above the fold (e.g. /brand top). */
  eager?: boolean;
}

function PlayGlyph({size = 16}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true">
      <path d="M6.4 4.35a.9.9 0 0 1 1.36-.77l8.6 5.15a.9.9 0 0 1 0 1.54l-8.6 5.15a.9.9 0 0 1-1.36-.77V4.35Z" />
    </svg>
  );
}

function PauseGlyph({size = 15}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true">
      <rect x="5" y="4" width="3.5" height="12" rx="1.2" />
      <rect x="11.5" y="4" width="3.5" height="12" rx="1.2" />
    </svg>
  );
}

function VolumeMutedGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M3.5 8h3l4-3.2v10.4L6.5 12h-3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <path d="m14 8 3 4M17 8l-3 4" />
    </svg>
  );
}

function VolumeOnGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M3.5 8h3l4-3.2v10.4L6.5 12h-3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <path d="M13.5 7.4a3.6 3.6 0 0 1 0 5.2" />
      <path d="M15.8 5.2a6.4 6.4 0 0 1 0 9.6" />
    </svg>
  );
}

export function BrandVideoSlot({
  config,
  className = '',
  eager = false,
}: BrandVideoSlotProps) {
  const prefersReduced = useReducedMotion();
  const {isZh, pick} = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);

  const hasVideo = Boolean(config.src || config.webmSrc);
  const [isPlaying, setIsPlaying] = useState(!prefersReduced);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!hasVideo || !video) {
      return;
    }
    if (prefersReduced) {
      video.pause();
      setIsPlaying(false);
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [hasVideo, prefersReduced, config.src, config.webmSrc]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const titleText = pick(config.title);
  const subtitleText = pick(config.subtitle);
  const statusText = pick(config.statusLabel);

  const stageAspectClass =
    config.aspectRatio === '21 / 9'
      ? 'brand-video-stage brand-video-stage-cinema'
      : 'brand-video-stage brand-video-stage-wide';

  const mergedClass = `${stageAspectClass}${className ? ` ${className}` : ''}`;

  const entranceProps =
    prefersReduced || eager
      ? {}
      : {
          initial: {opacity: 0, y: 20},
          whileInView: {opacity: 1, y: 0},
          viewport: {once: true, amount: 0.16},
          transition: springSheet,
        };

  if (hasVideo) {
    return (
      <motion.div
        className={mergedClass}
        data-video-slot={config.id}
        data-video-mode="live"
        {...entranceProps}>
        <video
          ref={videoRef}
          className="brand-video-element"
          autoPlay={!prefersReduced}
          muted={isMuted}
          loop
          playsInline
          preload="metadata"
          poster={config.poster}
          aria-label={titleText}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}>
          {config.webmSrc ? (
            <source src={config.webmSrc} type="video/webm" />
          ) : null}
          {config.src ? <source src={config.src} type="video/mp4" /> : null}
        </video>

        <Theme theme={portalTheme} mode="dark">
          {!isPlaying ? (
            <div className="brand-video-center-play-wrap">
              <IconButton
                variant="secondary"
                size="lg"
                onClick={togglePlayback}
                label={isZh ? `播放 ${titleText}` : `Play ${titleText}`}
                icon={<PlayGlyph size={20} />}
              />
            </div>
          ) : null}

          <div className="brand-video-controls">
            <IconButton
              variant="secondary"
              size="sm"
              onClick={togglePlayback}
              label={
                isPlaying
                  ? isZh
                    ? '暂停影片'
                    : 'Pause film'
                  : isZh
                    ? '播放影片'
                    : 'Play film'
              }
              icon={isPlaying ? <PauseGlyph /> : <PlayGlyph size={14} />}
            />

            <IconButton
              variant="secondary"
              size="sm"
              onClick={toggleMute}
              label={
                isMuted
                  ? isZh
                    ? '开启声音'
                    : 'Unmute film'
                  : isZh
                    ? '静音'
                    : 'Mute film'
              }
              icon={isMuted ? <VolumeMutedGlyph /> : <VolumeOnGlyph />}
            />
          </div>
        </Theme>
      </motion.div>
    );
  }

  // Borderless, zero-shadow deep-plum optical cinema curtain (v2.2 compliant)
  return (
    <motion.figure
      className={mergedClass}
      data-video-slot={config.id}
      data-video-mode="teaser"
      aria-label={`${titleText} — ${statusText}`}
      {...entranceProps}>
      {/* Slow-breathing monochromatic Iris optical aura */}
      <div className="brand-video-aura" aria-hidden="true" />

      {/* Centered whisper-low oó supergraphic optical silhouette (Plus Jakarta Sans Bold + 40° Iris acute) */}
      <div className="brand-video-supergraphic-wrap" aria-hidden="true">
        <svg
          className="brand-video-supergraphic"
          viewBox="0 0 240 200"
          fill="none">
          <path
            fill="#F7F3EE"
            fillOpacity="0.068"
            fillRule="nonzero"
            d="M60.7 190Q45 190 32.1 182.7Q19.1 175.4 11.5 162.8Q4 150.2 4 134Q4 117.8 11.5 105.2Q19.1 92.6 32 85.3Q44.8 78 60.7 78Q76.3 78 89.1 85.3Q102 92.6 109.6 105.2Q117.3 117.8 117.3 134Q117.3 150.2 109.6 162.9Q102 175.6 89.1 182.8Q76.3 190 60.7 190M60.7 166.3Q69.2 166.3 75.9 162.2Q82.6 158.1 86.5 150.8Q90.3 143.5 90.3 134Q90.3 124.7 86.5 117.4Q82.6 110.1 75.9 105.9Q69.2 101.7 60.7 101.7Q51.9 101.7 45.2 105.9Q38.5 110.1 34.6 117.4Q30.8 124.7 30.8 134Q30.8 143.5 34.6 150.8Q38.5 158.1 45.2 162.2Q51.9 166.3 60.7 166.3ZM179.5 190Q163.7 190 150.8 182.7Q137.8 175.4 130.3 162.8Q122.7 150.2 122.7 134Q122.7 117.8 130.3 105.2Q137.8 92.6 150.7 85.3Q163.5 78 179.5 78Q195 78 207.8 85.3Q220.7 92.6 228.4 105.2Q236 117.8 236 134Q236 150.2 228.4 162.9Q220.7 175.6 207.8 182.8Q195 190 179.5 190M179.5 166.3Q187.9 166.3 194.6 162.2Q201.3 158.1 205.2 150.8Q209 143.5 209 134Q209 124.7 205.2 117.4Q201.3 110.1 194.6 105.9Q187.9 101.7 179.5 101.7Q170.6 101.7 163.9 105.9Q157.2 110.1 153.3 117.4Q149.5 124.7 149.5 134Q149.5 143.5 153.3 150.8Q157.2 158.1 163.9 162.2Q170.6 166.3 179.5 166.3Z"
          />
          <path
            fill="#B091E2"
            fillOpacity="0.62"
            d="M190 65 L166 65 L198 38 L222 38 Z"
          />
        </svg>
      </div>

      {/* Subtle static optical play-ring emblem */}
      <div className="brand-video-emblem" aria-hidden="true">
        <span className="brand-video-emblem-ring">
          <PlayGlyph size={18} />
        </span>
      </div>

      {/* Bottom-left restrained film title & production status */}
      <figcaption className="brand-video-caption">
        <div className="brand-video-status">
          <span className="brand-video-status-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </div>
        <div className="brand-video-title">{titleText}</div>
        <p className="brand-video-subtitle">{subtitleText}</p>
      </figcaption>
    </motion.figure>
  );
}
