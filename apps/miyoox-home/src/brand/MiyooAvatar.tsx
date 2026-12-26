// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  MIYOO_EXPRESSIONS,
  MIYOO_GRAYSCALE_TOKENS,
  MIYOO_MARK_PATHS,
  MIYOO_SPRING,
  type MiyooExpression,
  type MiyooPlayMode,
  type MiyooTheme,
} from './miyooAvatarPresets';

export interface MiyooAvatarProps {
  expression?: MiyooExpression;
  theme?: MiyooTheme;
  playMode?: MiyooPlayMode;
  size?: number;
  className?: string;
}

export function MiyooAvatar({
  expression = 'idle',
  theme = 'light',
  playMode = 'auto',
  size = 160,
  className,
}: MiyooAvatarProps) {
  const prefersReduced = useReducedMotion();
  const pose = MIYOO_EXPRESSIONS[expression];
  const palette = MIYOO_GRAYSCALE_TOKENS[theme];
  const isStatic = prefersReduced || playMode === 'static';
  const shouldLoop =
    !isStatic &&
    (playMode === 'loop' || (playMode === 'auto' && pose.defaultLoop));

  const bodyFill = palette[pose.bodyLevel];
  const eyeFill = pose.bodyLevel === 'g3' ? palette.g4 : palette.g5;
  const height = Math.round((size * 180) / 240);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={height}
      viewBox="0 0 240 180"
      className={className}
      role="img"
      aria-label={`MiYoo AI Avatar — ${pose.labelEn}`}>
      <motion.ellipse
        cx={120}
        cy={154}
        ry={5.5}
        fill={palette.g1}
        animate={{
          rx: 50 - pose.translateY * 0.8,
          opacity: pose.bodyLevel === 'g3' ? 0.75 : 1,
        }}
        transition={isStatic ? {duration: 0} : MIYOO_SPRING.body}
      />

      <g transform="translate(56.4, 24) scale(0.56)">
        <motion.g
          style={{transformOrigin: '113px 145px'}}
          animate={{
            rotate: pose.rotate,
            y: shouldLoop
              ? [pose.translateY, pose.translateY - 4.5, pose.translateY]
              : pose.translateY,
            scale: pose.scale,
          }}
          transition={
            isStatic
              ? {duration: 0}
              : shouldLoop
                ? {
                    rotate: MIYOO_SPRING.body,
                    scale: MIYOO_SPRING.body,
                    y: {duration: 2.2, repeat: Infinity, ease: 'easeInOut'},
                  }
                : MIYOO_SPRING.body
          }>
          <path d={MIYOO_MARK_PATHS.viewportLeft} fill={palette.hole} />
          <path d={MIYOO_MARK_PATHS.viewportRight} fill={palette.hole} />
          <motion.path
            fillRule="evenodd"
            clipRule="evenodd"
            d={MIYOO_MARK_PATHS.capsuleCompound}
            animate={{fill: bodyFill}}
            transition={isStatic ? {duration: 0} : {duration: 0.35}}
          />

          <motion.g
            animate={{x: pose.eyeOffsetX, y: pose.eyeOffsetY}}
            transition={isStatic ? {duration: 0} : MIYOO_SPRING.eyes}>
            <AnimatePresence mode="wait" initial={false}>
              {pose.eyeStyle === 'dots' && (
                <motion.g
                  key="dots"
                  initial={{opacity: 0, scale: 0.85}}
                  animate={{opacity: 1, scale: 1}}
                  exit={{opacity: 0, scale: 0.85}}
                  transition={isStatic ? {duration: 0} : {duration: 0.18}}>
                  <motion.ellipse
                    cx={81}
                    cy={154}
                    rx={10}
                    animate={{ry: 10 * pose.leftEyeScaleY, fill: eyeFill}}
                    transition={isStatic ? {duration: 0} : MIYOO_SPRING.eyes}
                  />
                  <motion.ellipse
                    cx={163}
                    cy={127}
                    rx={9.5}
                    animate={{ry: 9.5 * pose.rightEyeScaleY, fill: eyeFill}}
                    transition={isStatic ? {duration: 0} : MIYOO_SPRING.eyes}
                  />
                </motion.g>
              )}

              {pose.eyeStyle === 'smile' && (
                <motion.g
                  key="smile"
                  initial={{opacity: 0, y: 4}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -3}}
                  transition={isStatic ? {duration: 0} : MIYOO_SPRING.eyes}>
                  <path
                    d="M58 158 Q81 139 104 158"
                    fill="none"
                    stroke={eyeFill}
                    strokeWidth={10}
                    strokeLinecap="round"
                  />
                  <path
                    d="M141 132 Q162 114 183 132"
                    fill="none"
                    stroke={eyeFill}
                    strokeWidth={9.5}
                    strokeLinecap="round"
                  />
                </motion.g>
              )}

              {pose.eyeStyle === 'squintRight' && (
                <motion.g
                  key="squint"
                  initial={{opacity: 0}}
                  animate={{opacity: 1}}
                  exit={{opacity: 0}}
                  transition={isStatic ? {duration: 0} : {duration: 0.18}}>
                  <circle cx={81} cy={154} r={10.5} fill={eyeFill} />
                  <line
                    x1={143}
                    y1={128}
                    x2={181}
                    y2={128}
                    stroke={eyeFill}
                    strokeWidth={10}
                    strokeLinecap="round"
                  />
                </motion.g>
              )}

              {pose.eyeStyle === 'closed' && (
                <motion.g
                  key="closed"
                  initial={{opacity: 0, y: -3}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: 3}}
                  transition={isStatic ? {duration: 0} : MIYOO_SPRING.eyes}>
                  <path
                    d="M59 156 Q81 167 103 156"
                    fill="none"
                    stroke={eyeFill}
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                  <path
                    d="M142 130 Q162 140 182 130"
                    fill="none"
                    stroke={eyeFill}
                    strokeWidth={8.5}
                    strokeLinecap="round"
                  />
                </motion.g>
              )}
            </AnimatePresence>
          </motion.g>

          <AnimatePresence mode="wait" initial={false}>
            {pose.slashMode === 'slash' && (
              <motion.path
                key="slash"
                d={MIYOO_MARK_PATHS.toneSlash}
                fill={pose.bodyLevel === 'g3' ? palette.g2 : palette.g5}
                initial={{opacity: 0, x: -6, y: 6}}
                animate={{opacity: pose.slashOpacity, x: 0, y: 0}}
                exit={{opacity: 0, x: 4, y: -4}}
                transition={isStatic ? {duration: 0} : MIYOO_SPRING.slash}
              />
            )}

            {pose.slashMode === 'dots' && (
              <motion.g
                key="dots-slash"
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                exit={{opacity: 0}}
                transition={isStatic ? {duration: 0} : {duration: 0.2}}>
                <motion.path
                  d={MIYOO_MARK_PATHS.toneSlash}
                  fill={palette.g5}
                  animate={shouldLoop ? {opacity: [0.5, 1, 0.5]} : {opacity: 1}}
                  transition={
                    shouldLoop
                      ? {duration: 2.0, repeat: Infinity, ease: 'easeInOut'}
                      : {duration: 0.2}
                  }
                />
                <motion.circle
                  cx={204}
                  cy={4}
                  r={6.5}
                  fill={palette.g3}
                  animate={
                    shouldLoop ? {opacity: [0.25, 1, 0.25]} : {opacity: 0.9}
                  }
                  transition={
                    shouldLoop
                      ? {
                          duration: 2.0,
                          delay: 0.35,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : {duration: 0.2}
                  }
                />
                <motion.circle
                  cx={220}
                  cy={-10}
                  r={4.2}
                  fill={palette.g2}
                  animate={
                    shouldLoop ? {opacity: [0.2, 1, 0.2]} : {opacity: 0.85}
                  }
                  transition={
                    shouldLoop
                      ? {
                          duration: 2.0,
                          delay: 0.7,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : {duration: 0.2}
                  }
                />
              </motion.g>
            )}

            {pose.slashMode === 'check' && (
              <motion.path
                key="check"
                d="M146 34 L162 50 L198 12"
                fill="none"
                stroke={palette.g5}
                strokeWidth={15}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{pathLength: 0, opacity: 0.4}}
                animate={{pathLength: 1, opacity: 1}}
                exit={{pathLength: 0, opacity: 0}}
                transition={
                  isStatic
                    ? {duration: 0}
                    : {duration: 0.55, ease: [0.22, 1, 0.36, 1]}
                }
              />
            )}

            {pose.slashMode === 'bang' && (
              <motion.g
                key="bang"
                initial={{opacity: 0, y: -12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={isStatic ? {duration: 0} : MIYOO_SPRING.slash}>
                <rect
                  x={163}
                  y={-4}
                  width={16}
                  height={40}
                  rx={5}
                  fill={palette.g5}
                />
                <circle cx={171} cy={49} r={8} fill={palette.g3} />
              </motion.g>
            )}

            {pose.slashMode === 'double' && (
              <motion.g
                key="double"
                initial={{opacity: 0, x: -8, y: 8}}
                animate={{opacity: 1, x: 0, y: 0}}
                exit={{opacity: 0, x: 6, y: -6}}
                transition={isStatic ? {duration: 0} : MIYOO_SPRING.slash}>
                <motion.path
                  d={MIYOO_MARK_PATHS.toneSlash}
                  fill={palette.g5}
                  animate={shouldLoop ? {y: [0, -3, 0]} : {y: 0}}
                  transition={
                    shouldLoop
                      ? {duration: 1.4, repeat: Infinity, ease: 'easeInOut'}
                      : MIYOO_SPRING.slash
                  }
                />
                <motion.path
                  d={MIYOO_MARK_PATHS.toneSlash}
                  fill={palette.g3}
                  transform="translate(30, 14) scale(0.84)"
                  animate={
                    shouldLoop ? {opacity: [0.45, 1, 0.45]} : {opacity: 0.9}
                  }
                  transition={
                    shouldLoop
                      ? {
                          duration: 1.4,
                          delay: 0.25,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : MIYOO_SPRING.slash
                  }
                />
              </motion.g>
            )}

            {pose.slashMode === 'sleep' && (
              <motion.path
                key="sleep"
                d={MIYOO_MARK_PATHS.toneSlash}
                fill={palette.g2}
                style={{transformOrigin: '171px 31px'}}
                initial={{opacity: 0, scale: 0.7}}
                animate={{opacity: 0.45, scale: 0.76, rotate: 16}}
                exit={{opacity: 0, scale: 0.6}}
                transition={isStatic ? {duration: 0} : MIYOO_SPRING.slash}
              />
            )}
          </AnimatePresence>
        </motion.g>
      </g>
    </svg>
  );
}
