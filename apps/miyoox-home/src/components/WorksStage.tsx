// Copyright (c) Meta Platforms, Inc. and affiliates.

import {Button} from '@astryxdesign/core/Button';
import {Theme} from '@astryxdesign/core/theme';
import {springMorph, springSheet} from '@zhoujieh/miyoo-design/motion';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from 'motion/react';
import {useCallback, useEffect, useRef, useState, type FocusEvent} from 'react';
import {WORKS, type WorkId, type WorkItem} from '../data/content';
import {useLocale} from '../i18n/LocaleContext';
import {useRouter} from '../router/RouterContext';
import {portalTheme} from '../themes/portal';
import {AlbumLab} from './labs/AlbumLab';
import {CanvasLab} from './labs/CanvasLab';
import {DesignLab} from './labs/DesignLab';
import {MemoLab} from './labs/MemoLab';
import {ToolHubLab} from './labs/ToolHubLab';
import {DarkVeil} from './oss/DarkVeil';
import {Spotlight} from './oss/Spotlight';
import {TransitionPanel} from './oss/TransitionPanel';
import {useScrollNavigator} from './SmoothScrollProvider';

const COMPACT_QUERY = '(max-width: 1023px)';
const SEGMENT_COUNT = WORKS.length;
const HYSTERESIS = 0.018;
/** Calm, unhurried auto-advance duration per product slide (6.5s). */
const AUTO_CYCLE_MS = 6500;
/** Idle delay after user wheel/scroll/touch before resuming auto-progress (1.2s). */
const SCROLL_IDLE_MS = 1200;
/** Guard window after a manual click triggers smooth scroll positioning. */
const CLICK_SCROLL_GUARD_MS = 1150;

function useIsCompactViewport(): boolean {
  const [compact, setCompact] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia(COMPACT_QUERY).matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia(COMPACT_QUERY);
    const onChange = (event: MediaQueryListEvent) => setCompact(event.matches);
    setCompact(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return compact;
}

function renderLab(id: WorkId) {
  switch (id) {
    case 'canvas':
      return <CanvasLab />;
    case 'design':
      return <DesignLab />;
    case 'album':
      return <AlbumLab />;
    case 'memo':
      return <MemoLab />;
    case 'toolhub':
      return <ToolHubLab />;
  }
}

const PANEL_VARIANTS: {
  enter: Variants['enter'];
  center: Variants['center'];
  exit: Variants['exit'];
} = {
  enter: (direction: number) => ({
    opacity: 0,
    y: direction >= 0 ? 28 : -28,
    scale: 0.97,
    filter: 'blur(4px)',
  }),
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
  },
  exit: (direction: number) => ({
    opacity: 0,
    y: direction >= 0 ? -24 : 24,
    scale: 0.98,
    filter: 'blur(4px)',
  }),
};

const REDUCED_PANEL_VARIANTS = {
  enter: {opacity: 0},
  center: {opacity: 1},
  exit: {opacity: 0},
};

interface DesktopWorkRowProps {
  work: WorkItem;
  index: number;
  isActive: boolean;
  rowProgress: MotionValue<number>;
  onSelect: (index: number) => void;
}

/** Pure left-column chapter switcher: product name + single active Iris progress hairline. */
function DesktopWorkRow({
  work,
  index,
  isActive,
  rowProgress,
  onSelect,
}: DesktopWorkRowProps) {
  const {pick} = useLocale();
  const title = pick(work.name);

  return (
    <div className="work-row" data-active={isActive}>
      <button
        type="button"
        role="tab"
        aria-selected={isActive}
        aria-controls={`work-lab-${work.id}`}
        className="work-row-trigger roll-trigger"
        data-active={isActive}
        onClick={() => onSelect(index)}>
        <span className="work-row-copy">
          <span className="work-row-name roll-text">
            <span className="roll-text-track">
              <span>{title}</span>
              <span className="roll-text-clone" aria-hidden="true">
                {title}
              </span>
            </span>
          </span>
          <span className="work-row-tagline">{pick(work.tagline)}</span>
        </span>
      </button>

      {/* Bottom 1.5px Iris progress hairline driven by unified rowProgress MotionValue */}
      <motion.span
        className="work-row-progress"
        data-active={isActive}
        style={{scaleX: isActive ? rowProgress : 0}}
        aria-hidden="true"
      />
    </div>
  );
}

function DesktopWorksStage() {
  const worksTrackRef = useRef<HTMLElement>(null);
  const stickyViewportRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const lastScrollSegmentRef = useRef(0);
  const isInViewRef = useRef(false);
  const isPageVisibleRef = useRef(
    typeof document === 'undefined' ? true : !document.hidden,
  );
  const isPointerDownRef = useRef(false);
  const isFocusWithinRef = useRef(false);
  const scrollIdleUntilRef = useRef(0);
  const ignoreScrollUntilRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const prefersReduced = useReducedMotion();
  const {scrollToWorkIndex} = useScrollNavigator();
  const {navigate, pendingWorkTarget, clearPendingWork} = useRouter();
  const {isZh, pick} = useLocale();

  /** Single 0 -> 1 progress MotionValue updated on RAF without React per-frame rerenders. */
  const rowProgress = useMotionValue(0);

  const {scrollYProgress} = useScroll({
    target: worksTrackRef,
    offset: ['start start', 'end end'],
  });

  // Track visibility of the 100svh sticky stage (threshold >= 0.25).
  useEffect(() => {
    const target = stickyViewportRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      isInViewRef.current = true;
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        isInViewRef.current =
          entry.isIntersecting && entry.intersectionRatio >= 0.25;
      },
      {threshold: [0, 0.25, 0.5]},
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  // Track document tab visibility.
  useEffect(() => {
    const onVisibilityChange = () => {
      isPageVisibleRef.current = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Pause auto-progress during active wheel/touch scrolling, resume smoothly after SCROLL_IDLE_MS.
  useEffect(() => {
    const markScrollActivity = () => {
      scrollIdleUntilRef.current = performance.now() + SCROLL_IDLE_MS;
    };
    const releasePointer = () => {
      isPointerDownRef.current = false;
    };
    window.addEventListener('wheel', markScrollActivity, {passive: true});
    window.addEventListener('touchmove', markScrollActivity, {passive: true});
    window.addEventListener('pointerup', releasePointer, {passive: true});
    window.addEventListener('pointercancel', releasePointer, {passive: true});
    return () => {
      window.removeEventListener('wheel', markScrollActivity);
      window.removeEventListener('touchmove', markScrollActivity);
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
    };
  }, []);

  // 60fps RAF auto-advance loop: advances rowProgress 0 -> 1 over 6.5s and loops infinitely.
  // Never calls window.scrollTo so page position is never hijacked.
  useEffect(() => {
    if (prefersReduced) {
      rowProgress.set(0);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      const canAdvance =
        isInViewRef.current &&
        isPageVisibleRef.current &&
        !isPointerDownRef.current &&
        !isFocusWithinRef.current &&
        now >= scrollIdleUntilRef.current;

      if (canAdvance) {
        const nextProgress = rowProgress.get() + dt / AUTO_CYCLE_MS;
        if (nextProgress >= 1) {
          rowProgress.set(0);
          const nextIdx = (activeIndexRef.current + 1) % SEGMENT_COUNT;
          activeIndexRef.current = nextIdx;
          setDirection(1);
          setActiveIndex(nextIdx);
        } else {
          rowProgress.set(nextProgress);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReduced, rowProgress]);

  // Sync activeIndex only when user scroll genuinely crosses into a new segment.
  useMotionValueEvent(scrollYProgress, 'change', latest => {
    const now = performance.now();
    const step = 1 / SEGMENT_COUNT;
    const rawSeg = Math.min(
      SEGMENT_COUNT - 1,
      Math.max(0, Math.floor(latest * SEGMENT_COUNT)),
    );

    if (now < ignoreScrollUntilRef.current) {
      lastScrollSegmentRef.current = rawSeg;
      return;
    }

    scrollIdleUntilRef.current = now + SCROLL_IDLE_MS;

    const curScrollSeg = lastScrollSegmentRef.current;
    let nextScrollSeg = curScrollSeg;

    if (
      latest > (curScrollSeg + 1) * step + HYSTERESIS &&
      curScrollSeg < SEGMENT_COUNT - 1
    ) {
      nextScrollSeg = rawSeg;
    } else if (latest < curScrollSeg * step - HYSTERESIS && curScrollSeg > 0) {
      nextScrollSeg = rawSeg;
    }

    if (nextScrollSeg !== curScrollSeg) {
      lastScrollSegmentRef.current = nextScrollSeg;
      if (nextScrollSeg !== activeIndexRef.current) {
        setDirection(nextScrollSeg > activeIndexRef.current ? 1 : -1);
        activeIndexRef.current = nextScrollSeg;
        setActiveIndex(nextScrollSeg);
        rowProgress.set(0);
      }
    }
  });

  const handleRowSelect = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(SEGMENT_COUNT - 1, index));
      const cur = activeIndexRef.current;
      setDirection(clamped >= cur ? 1 : -1);
      activeIndexRef.current = clamped;
      lastScrollSegmentRef.current = clamped;
      setActiveIndex(clamped);
      rowProgress.set(0);
      const now = performance.now();
      ignoreScrollUntilRef.current = now + CLICK_SCROLL_GUARD_MS;
      scrollIdleUntilRef.current = now + CLICK_SCROLL_GUARD_MS;
      scrollToWorkIndex(clamped);
    },
    [rowProgress, scrollToWorkIndex],
  );

  // Handle cross-route or launcher jumps targeting a specific product in #works.
  useEffect(() => {
    if (!pendingWorkTarget) {
      return;
    }
    const targetIndex = WORKS.findIndex(
      work => work.id === pendingWorkTarget.workId,
    );
    clearPendingWork();
    if (targetIndex < 0) {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      handleRowSelect(targetIndex);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pendingWorkTarget, clearPendingWork, handleRowSelect]);

  const handleStageBlur = useCallback((event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      isFocusWithinRef.current = false;
    }
  }, []);

  const rawStageY = useTransform(scrollYProgress, value => {
    const seg = Math.min(SEGMENT_COUNT - 1, Math.floor(value * SEGMENT_COUNT));
    const local = Math.min(1, Math.max(0, value * SEGMENT_COUNT - seg));
    return 18 - local * 36;
  });
  const stageY = useSpring(rawStageY, {
    stiffness: 150,
    damping: 28,
    mass: 0.45,
  });

  const activeWork = WORKS[activeIndex] ?? WORKS[0];
  const activeWorkName = pick(activeWork.name);

  return (
    <section
      id="works"
      ref={worksTrackRef}
      className="works-track-section band-works"
      aria-labelledby="works-heading">
      <div ref={stickyViewportRef} className="works-sticky-viewport">
        <div className="works-veil-layer" aria-hidden="true">
          <DarkVeil
            color="#3E3E44"
            opacity={0.24}
            brightness={0.55}
            glow={0.14}
            sheen={0.18}
            speed={0.26}
            scale={1.15}
            fade={0.35}
            grain={0.025}
            mouseInteraction
            mouseStrength={0.55}
            dpr={1.25}
          />
        </div>

        <div className="works-sticky-inner">
          <div className="section-head works-section-head">
            <h2 id="works-heading" className="section-title">
              {isZh ? '产品' : 'Products'}
            </h2>
          </div>

          <div className="works-split">
            <div
              className="works-index"
              role="tablist"
              aria-label={isZh ? '米由产品目录' : 'MiYoo product index'}>
              {WORKS.map((work, index) => (
                <DesktopWorkRow
                  key={work.id}
                  work={work}
                  index={index}
                  isActive={index === activeIndex}
                  rowProgress={rowProgress}
                  onSelect={handleRowSelect}
                />
              ))}
            </div>

            <motion.div
              id={`work-lab-${activeWork.id}`}
              role="tabpanel"
              aria-label={
                isZh
                  ? `${activeWorkName} 交互展示`
                  : `${activeWorkName} interactive preview`
              }
              className="works-stage-column"
              style={{y: prefersReduced ? 0 : stageY}}
              onPointerDown={() => {
                isPointerDownRef.current = true;
              }}
              onFocus={() => {
                isFocusWithinRef.current = true;
              }}
              onBlur={handleStageBlur}>
              <TransitionPanel
                activeIndex={activeIndex}
                custom={direction}
                variants={
                  prefersReduced ? REDUCED_PANEL_VARIANTS : PANEL_VARIANTS
                }
                transition={prefersReduced ? {duration: 0.12} : springMorph}
                className="works-transition-panel">
                {WORKS.map(work => (
                  <div key={work.id} className="works-panel-frame">
                    <div className="works-stage-shell">
                      <Spotlight size={340} />
                      <div className="works-stage-content">
                        {renderLab(work.id)}
                      </div>
                    </div>

                    <div className="work-stage-caption">
                      <h3 className="work-stage-headline">
                        {pick(work.valueHeadline)}
                      </h3>
                      <p className="work-stage-summary">{pick(work.summary)}</p>
                      {work.links.length > 0 ? (
                        <Theme theme={portalTheme} mode="dark">
                          <div className="work-stage-links">
                            {work.links.map(link => {
                              const isInternal = link.href === '/brand';
                              return (
                                <Button
                                  key={link.href}
                                  href={link.href}
                                  target={isInternal ? undefined : '_blank'}
                                  rel={
                                    isInternal
                                      ? undefined
                                      : 'noopener noreferrer'
                                  }
                                  onClick={
                                    isInternal
                                      ? event => {
                                          event.preventDefault();
                                          navigate('/brand');
                                        }
                                      : undefined
                                  }
                                  variant="secondary"
                                  size="sm"
                                  label={pick(link.label)}
                                />
                              );
                            })}
                          </div>
                        </Theme>
                      ) : null}
                    </div>
                  </div>
                ))}
              </TransitionPanel>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MobileWorksStage() {
  const prefersReduced = useReducedMotion();
  const {scrollToWorkIndex} = useScrollNavigator();
  const {navigate, pendingWorkTarget, clearPendingWork} = useRouter();
  const {isZh, pick} = useLocale();

  useEffect(() => {
    if (!pendingWorkTarget) {
      return;
    }
    const targetIndex = WORKS.findIndex(
      work => work.id === pendingWorkTarget.workId,
    );
    clearPendingWork();
    if (targetIndex < 0) {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      scrollToWorkIndex(targetIndex);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pendingWorkTarget, clearPendingWork, scrollToWorkIndex]);

  return (
    <section
      id="works"
      className="works-mobile-section band-works section-border-bottom"
      aria-labelledby="works-heading">
      <div className="works-veil-layer" aria-hidden="true">
        <DarkVeil
          color="#3B3A48"
          opacity={0.24}
          brightness={0.55}
          glow={0.14}
          sheen={0.18}
          speed={0.26}
          scale={1.15}
          fade={0.35}
          grain={0.025}
          mouseInteraction={false}
          dpr={1.25}
        />
      </div>

      <div className="editorial-section works-mobile-inner">
        <div className="section-head">
          <h2 id="works-heading" className="section-title">
            {isZh ? '产品' : 'Products'}
          </h2>
        </div>

        <div className="works-mobile-stream">
          {WORKS.map(work => (
            <motion.article
              key={work.id}
              id={`work-card-${work.id}`}
              className="work-mobile-card"
              initial={prefersReduced ? false : {opacity: 0, y: 24}}
              whileInView={prefersReduced ? undefined : {opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.14}}
              transition={springSheet}>
              <div className="work-mobile-head">
                <h3 className="work-mobile-name">{pick(work.name)}</h3>
                <span className="work-mobile-tagline">
                  {pick(work.tagline)}
                </span>
              </div>

              <div className="work-mobile-stage-shell">
                <Spotlight size={260} />
                {renderLab(work.id)}
              </div>

              <div className="work-mobile-caption">
                <h4 className="work-mobile-headline">
                  {pick(work.valueHeadline)}
                </h4>
                <p className="work-mobile-summary">{pick(work.summary)}</p>
                {work.links.length > 0 ? (
                  <Theme theme={portalTheme} mode="dark">
                    <div className="work-mobile-links">
                      {work.links.map(link => {
                        const isInternal = link.href === '/brand';
                        return (
                          <Button
                            key={link.href}
                            href={link.href}
                            target={isInternal ? undefined : '_blank'}
                            rel={isInternal ? undefined : 'noopener noreferrer'}
                            onClick={
                              isInternal
                                ? event => {
                                    event.preventDefault();
                                    navigate('/brand');
                                  }
                                : undefined
                            }
                            variant="secondary"
                            size="sm"
                            label={pick(link.label)}
                          />
                        );
                      })}
                    </div>
                  </Theme>
                ) : null}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorksStage() {
  const isCompact = useIsCompactViewport();
  return isCompact ? <MobileWorksStage /> : <DesktopWorksStage />;
}
