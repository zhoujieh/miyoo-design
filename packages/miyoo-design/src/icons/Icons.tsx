// Copyright (c) MiYoo.

import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {reducedMotionTransition, springSnappy} from '../motion/tokens.js';

export interface BaseIconProps {
  /** Square icon size in pixels. */
  size?: number;
  /** Optional className on the SVG or wrapper. */
  className?: string;
  /** Optional stroke width for line icons. */
  strokeWidth?: number;
}

export interface ThemeMorphIconProps extends BaseIconProps {
  isDark: boolean;
}

/** Sun ↔ Moon morph icon for light/dark theme switchers (crisp rotate/opacity). */
export function ThemeMorphIcon({
  isDark,
  size = 16,
  className,
  strokeWidth = 1.9,
}: ThemeMorphIconProps) {
  const reduced = Boolean(useReducedMotion());
  const transition = reduced ? reducedMotionTransition : springSnappy;

  return (
    <span
      data-miyoo-icon="theme-morph"
      data-mode={isDark ? 'dark' : 'light'}
      aria-hidden="true"
      className={className}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        lineHeight: 0,
      }}>
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.svg
            key="sun"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduced ? {opacity: 0} : {opacity: 0, rotate: -45}}
            animate={{opacity: 1, rotate: 0}}
            exit={reduced ? {opacity: 0} : {opacity: 0, rotate: 45}}
            transition={transition}>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </motion.svg>
        ) : (
          <motion.svg
            key="moon"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduced ? {opacity: 0} : {opacity: 0, rotate: 45}}
            animate={{opacity: 1, rotate: 0}}
            exit={reduced ? {opacity: 0} : {opacity: 0, rotate: -45}}
            transition={transition}>
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  );
}

/** Animated Languages icon matching docsite/miyoox-home Lucide vector glyph. */
export function LanguageSwitchIcon({
  size = 16,
  className,
  strokeWidth = 1.9,
}: BaseIconProps) {
  const reduced = Boolean(useReducedMotion());

  return (
    <motion.svg
      data-miyoo-icon="language-switch"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      whileHover={reduced ? undefined : {rotate: -8}}
      whileTap={reduced ? undefined : {y: 0.5}}
      transition={reduced ? reducedMotionTransition : springSnappy}>
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </motion.svg>
  );
}

/** External north-east arrow with diagonal micro-shift on hover. */
export function ExternalArrowIcon({
  size = 14,
  className,
  strokeWidth = 2,
}: BaseIconProps) {
  const reduced = Boolean(useReducedMotion());

  return (
    <motion.svg
      data-miyoo-icon="external-arrow"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      whileHover={reduced ? undefined : {x: 1.5, y: -1.5}}
      transition={reduced ? reducedMotionTransition : springSnappy}>
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </motion.svg>
  );
}

export interface CopyCheckIconProps extends BaseIconProps {
  copied: boolean;
}

/** Copy ↔ Check morph icon for command boxes and token copy actions. */
export function CopyCheckIcon({
  copied,
  size = 15,
  className,
  strokeWidth = 1.9,
}: CopyCheckIconProps) {
  const reduced = Boolean(useReducedMotion());
  const transition = reduced ? reducedMotionTransition : springSnappy;

  return (
    <span
      data-miyoo-icon="copy-check"
      data-copied={copied}
      aria-hidden="true"
      className={className}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        lineHeight: 0,
      }}>
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.svg
            key="check"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth + 0.3}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduced ? {opacity: 0} : {opacity: 0, y: 1}}
            animate={{opacity: 1, y: 0}}
            exit={reduced ? {opacity: 0} : {opacity: 0, y: -1}}
            transition={transition}>
            <motion.path
              d="m5 12 5 5L20 7"
              initial={reduced ? undefined : {pathLength: 0}}
              animate={{pathLength: 1}}
              transition={reduced ? reducedMotionTransition : {duration: 0.22}}
            />
          </motion.svg>
        ) : (
          <motion.svg
            key="copy"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduced ? {opacity: 0} : {opacity: 0, y: -1}}
            animate={{opacity: 1, y: 0}}
            exit={reduced ? {opacity: 0} : {opacity: 0, y: 1}}
            transition={transition}>
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  );
}

export interface MenuMorphIconProps extends BaseIconProps {
  open: boolean;
}

/** Hamburger ↔ Close (X) morph icon for mobile navigation drawers. */
export function MenuMorphIcon({
  open,
  size = 18,
  className,
  strokeWidth = 2,
}: MenuMorphIconProps) {
  const reduced = Boolean(useReducedMotion());
  const transition = reduced ? reducedMotionTransition : springSnappy;

  return (
    <svg
      data-miyoo-icon="menu-morph"
      data-open={open}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}>
      <motion.line
        x1="4"
        x2="20"
        y1="7"
        y2="7"
        style={{transformOrigin: '12px 7px'}}
        animate={open ? {y: 5, rotate: 45} : {y: 0, rotate: 0}}
        transition={transition}
      />
      <motion.line
        x1="4"
        x2="20"
        y1="12"
        y2="12"
        animate={open ? {opacity: 0} : {opacity: 1}}
        transition={transition}
      />
      <motion.line
        x1="4"
        x2="20"
        y1="17"
        y2="17"
        style={{transformOrigin: '12px 17px'}}
        animate={open ? {y: -5, rotate: -45} : {y: 0, rotate: 0}}
        transition={transition}
      />
    </svg>
  );
}

export interface PlayPauseIconProps extends BaseIconProps {
  playing: boolean;
}

/** Play ↔ Pause morph icon for brand loops and media previews. */
export function PlayPauseIcon({
  playing,
  size = 16,
  className,
}: PlayPauseIconProps) {
  const reduced = Boolean(useReducedMotion());
  const transition = reduced ? reducedMotionTransition : springSnappy;

  return (
    <span
      data-miyoo-icon="play-pause"
      data-playing={playing}
      aria-hidden="true"
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        lineHeight: 0,
      }}>
      <AnimatePresence mode="wait" initial={false}>
        {playing ? (
          <motion.svg
            key="pause"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            initial={reduced ? {opacity: 0} : {opacity: 0, rotate: -15}}
            animate={{opacity: 1, rotate: 0}}
            exit={reduced ? {opacity: 0} : {opacity: 0, rotate: 15}}
            transition={transition}>
            <rect x="6" y="4" width="4.5" height="16" rx="1.2" />
            <rect x="13.5" y="4" width="4.5" height="16" rx="1.2" />
          </motion.svg>
        ) : (
          <motion.svg
            key="play"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            initial={reduced ? {opacity: 0} : {opacity: 0, rotate: 15}}
            animate={{opacity: 1, rotate: 0}}
            exit={reduced ? {opacity: 0} : {opacity: 0, rotate: -15}}
            transition={transition}>
            <path d="M7 4.75a1 1 0 0 1 1.52-.85l11 6.75a1 1 0 0 1 0 1.7l-11 6.75A1 1 0 0 1 7 18.25V4.75Z" />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  );
}

/** Terminal prompt icon with calm blinking caret. */
export function TerminalIcon({
  size = 15,
  className,
  strokeWidth = 1.9,
}: BaseIconProps) {
  const reduced = Boolean(useReducedMotion());

  return (
    <svg
      data-miyoo-icon="terminal"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}>
      <path d="m4 17 6-6-6-6" />
      <motion.path
        d="M12 19h8"
        animate={reduced ? undefined : {opacity: [1, 0.35, 1]}}
        transition={
          reduced
            ? reducedMotionTransition
            : {duration: 1.8, repeat: Infinity, ease: 'easeInOut'}
        }
      />
    </svg>
  );
}

export interface StatusDotIconProps {
  /** Dot diameter in pixels. */
  size?: number;
  /** Semantic tone restricted to neutral/iris/muted (no undeclared green). */
  tone?: 'iris' | 'neutral' | 'muted';
  /** Enable calm opacity pulse. */
  pulse?: boolean;
  className?: string;
}

/** Status dot icon using brand-safe tones (iris / neutral / muted). */
export function StatusDotIcon({
  size = 8,
  tone = 'iris',
  pulse = false,
  className,
}: StatusDotIconProps) {
  const reduced = Boolean(useReducedMotion());
  const color =
    tone === 'iris'
      ? 'var(--miyoo-site-iris, #764fd1)'
      : tone === 'muted'
        ? 'var(--miyoo-site-ink-muted, #6e6c78)'
        : 'var(--miyoo-site-ink, #141318)';

  return (
    <motion.span
      data-miyoo-icon="status-dot"
      data-tone={tone}
      aria-hidden="true"
      className={className}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '999px',
        backgroundColor: color,
        flexShrink: 0,
      }}
      animate={pulse && !reduced ? {opacity: [0.45, 1, 0.45]} : undefined}
      transition={
        pulse && !reduced
          ? {duration: 2.2, repeat: Infinity, ease: 'easeInOut'}
          : reducedMotionTransition
      }
    />
  );
}
