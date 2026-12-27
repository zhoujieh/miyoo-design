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
import {BrandKineticStage} from './BrandKineticStage';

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

  if (config.kineticScene) {
    return (
      <motion.figure
        className={mergedClass}
        data-video-slot={config.id}
        data-video-mode="kinetic-svg"
        aria-label={titleText}
        {...entranceProps}>
        <BrandKineticStage
          scene={config.kineticScene}
          slotId={config.id}
          titleText={titleText}
          eager={eager}
        />
      </motion.figure>
    );
  }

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

  return null;
}
