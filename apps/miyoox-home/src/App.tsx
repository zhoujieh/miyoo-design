// Copyright (c) Meta Platforms, Inc. and affiliates.

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {useRef, type MouseEvent} from 'react';
import {ActionButton} from './components/ActionButton';
import {ArchitectureMap} from './components/ArchitectureMap';
import {OpticalLensCanvas} from './components/OpticalLensCanvas';
import {PrecisionReticle} from './components/PrecisionReticle';
import {ScrollProgressRule} from './components/ScrollProgressRule';
import {SiteNavbar} from './components/SiteNavbar';
import {useScrollNavigator} from './components/SmoothScrollProvider';
import {SupergraphicFooter} from './components/SupergraphicFooter';
import {WorksStage} from './components/WorksStage';
import {LightRays} from './components/oss/LightRays';
import {ProgressiveBlur} from './components/oss/ProgressiveBlur';
import {useLocale} from './i18n/LocaleContext';

export type ColorMode = 'light' | 'dark' | 'system';

interface AppProps {
  isDark: boolean;
  onToggleTheme: (event: MouseEvent<HTMLButtonElement>) => void;
}

export default function App({isDark, onToggleTheme}: AppProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const {scrollToWorkIndex} = useScrollNavigator();
  const {isZh} = useLocale();

  const {scrollYProgress: pageScrollProgress} = useScroll();
  const bottomBlurOpacity = useTransform(
    pageScrollProgress,
    [0.9, 0.98],
    [1, 0],
  );

  const {scrollYProgress: heroScrollProgress} = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothHero = useSpring(heroScrollProgress, {
    stiffness: 170,
    damping: 30,
    mass: 0.4,
  });

  const raysY = useTransform(smoothHero, [0, 1], [0, 90]);
  const copyY = useTransform(smoothHero, [0, 1], [0, -56]);
  const copyOpacity = useTransform(smoothHero, [0, 1], [1, 0.25]);
  const lensY = useTransform(smoothHero, [0, 1], [0, -110]);
  const lensScale = useTransform(smoothHero, [0, 1], [1, 0.92]);

  return (
    <div id="top" className="portal-root">
      <ScrollProgressRule />
      <PrecisionReticle />

      {/* Subtle inline film-grain surface texture (0.028 opacity, zero extra color) */}
      <div className="film-grain-overlay" aria-hidden="true" />

      {/* Subtle viewport optical depth-of-field progressive blur bands */}
      <div className="viewport-blur-top" aria-hidden="true">
        <ProgressiveBlur
          direction="top"
          blurLayers={6}
          blurIntensity={0.28}
          style={{width: '100%', height: '100%'}}
        />
      </div>
      <motion.div
        className="viewport-blur-bottom"
        style={{opacity: bottomBlurOpacity}}
        aria-hidden="true">
        <ProgressiveBlur
          direction="bottom"
          blurLayers={6}
          blurIntensity={0.26}
          style={{width: '100%', height: '100%'}}
        />
      </motion.div>

      <SiteNavbar isDark={isDark} onToggleTheme={onToggleTheme} />

      <main>
        <section
          ref={heroRef}
          className="hero-section band-hero"
          aria-labelledby="hero-heading">
          {/* Layer 1: React Bits Volumetric LightRays (strictly monochromatic) */}
          <motion.div
            className="hero-light-rays-layer"
            style={prefersReduced ? undefined : {y: raysY}}
            aria-hidden="true">
            <LightRays
              raysOrigin="top-center"
              raysColor={isDark ? '#E4DCF4' : '#6D5994'}
              lightMode={!isDark}
              intensity={isDark ? 0.72 : 1.12}
              opacity={isDark ? 0.92 : 0.76}
              glow={isDark ? 0.6 : 0.85}
              haze={isDark ? 0.28 : 0.32}
              atmosphere={isDark ? 0.22 : 0.26}
              saturation={0}
              noiseAmount={isDark ? 0.05 : 0.04}
              raysSpeed={0.72}
              lightSpread={0.62}
              rayLength={2.4}
              followMouse
              mouseInfluence={0.08}
              cursorShadow
              clickPulse
              maxDevicePixelRatio={1.25}
            />
          </motion.div>

          <div className="hero-inner">
            {/* Layer 2: Mid-speed parallax editorial headline & actions */}
            <motion.div
              className="hero-copy"
              style={
                prefersReduced ? undefined : {y: copyY, opacity: copyOpacity}
              }>
              <h1 id="hero-heading" className="hero-headline">
                <span className="reveal-mask">
                  <span className="reveal-line hero-headline-line">
                    {isZh ? '设计工具、系统' : 'Design tools, system'}
                  </span>
                </span>
                <span className="reveal-mask">
                  <span className="reveal-line reveal-line-delay-1 hero-headline-line">
                    {isZh ? '与真实日常产品' : '& everyday products'}
                  </span>
                </span>
              </h1>

              <p className="hero-lead">
                {isZh
                  ? '由周杰独立设计与构建。从面向 AI Coding 的设计画布、开源 React 设计系统，到真实演进中的相册与家庭 Agent。'
                  : 'Independently designed and built by Zhou Jie. Spanning an AI-coding design canvas, an open-source React design system, and evolving everyday products.'}
              </p>

              <div className="hero-actions">
                <ActionButton
                  href="https://design.miyoox.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  magnetic
                  maxPull={5}
                  cursorHint="OPEN">
                  {isZh ? '打开 MiYoo Design' : 'Open MiYoo Design'}
                </ActionButton>

                <ActionButton
                  variant="underline"
                  onClick={() => scrollToWorkIndex(0)}>
                  {isZh ? '浏览作品' : 'Explore works'}
                </ActionButton>
              </div>
            </motion.div>

            {/* Layer 3: Deep parallax optical oó lens */}
            <motion.div
              className="hero-lens-parallax"
              style={prefersReduced ? undefined : {y: lensY, scale: lensScale}}>
              <OpticalLensCanvas isDark={isDark} />
            </motion.div>
          </div>
        </section>

        <WorksStage />
        <ArchitectureMap />
      </main>

      <SupergraphicFooter />
    </div>
  );
}
