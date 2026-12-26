// Copyright (c) Meta Platforms, Inc. and affiliates.

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from 'motion/react';
import {useEffect, useRef, useState} from 'react';
import {springMorph, springSheet} from '@zhoujieh/miyoo-design/motion';
import {WORKS, type WorkId, type WorkItem} from '../data/content';
import {useLocale} from '../i18n/LocaleContext';
import {useRouter} from '../router/RouterContext';
import {ActionButton} from './ActionButton';
import {AlbumLab} from './labs/AlbumLab';
import {CanvasLab} from './labs/CanvasLab';
import {DesignLab} from './labs/DesignLab';
import {MemoLab} from './labs/MemoLab';
import {Spotlight} from './oss/Spotlight';
import {TransitionPanel} from './oss/TransitionPanel';
import {useScrollNavigator} from './SmoothScrollProvider';

const COMPACT_QUERY = '(max-width: 1023px)';
const SEGMENT_COUNT = WORKS.length;
const HYSTERESIS = 0.018;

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
  scrollYProgress: MotionValue<number>;
  onSelect: (index: number) => void;
}

/** Pure left-column chapter switcher: product name + Iris progress hairline only. */
function DesktopWorkRow({
  work,
  index,
  isActive,
  scrollYProgress,
  onSelect,
}: DesktopWorkRowProps) {
  const start = index / SEGMENT_COUNT;
  const end = (index + 1) / SEGMENT_COUNT;
  const segmentScaleX = useTransform(scrollYProgress, [start, end], [0, 1]);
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
        <span className="work-row-name roll-text">
          <span className="roll-text-track">
            <span>{title}</span>
            <span className="roll-text-clone" aria-hidden="true">
              {title}
            </span>
          </span>
        </span>
      </button>

      {/* Bottom 1.5px Iris single-segment progress hairline (active row only, zero left bar) */}
      <motion.span
        className="work-row-progress"
        data-active={isActive}
        style={{scaleX: segmentScaleX}}
        aria-hidden="true"
      />
    </div>
  );
}

function DesktopWorksStage() {
  const worksTrackRef = useRef<HTMLElement>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const prefersReduced = useReducedMotion();
  const {scrollToWorkIndex} = useScrollNavigator();
  const {navigate} = useRouter();
  const {isZh, pick} = useLocale();

  const {scrollYProgress} = useScroll({
    target: worksTrackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', latest => {
    const cur = activeIndexRef.current;
    const step = 1 / SEGMENT_COUNT;
    let next = cur;

    if (latest > (cur + 1) * step + HYSTERESIS && cur < SEGMENT_COUNT - 1) {
      next = Math.min(SEGMENT_COUNT - 1, Math.floor(latest * SEGMENT_COUNT));
    } else if (latest < cur * step - HYSTERESIS && cur > 0) {
      next = Math.max(0, Math.floor(latest * SEGMENT_COUNT));
    }

    if (next !== cur) {
      setDirection(next > cur ? 1 : -1);
      activeIndexRef.current = next;
      setActiveIndex(next);
    }
  });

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
      <div className="works-sticky-viewport">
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
              aria-label={isZh ? 'MiYoo 产品目录' : 'MiYoo product index'}>
              {WORKS.map((work, index) => (
                <DesktopWorkRow
                  key={work.id}
                  work={work}
                  index={index}
                  isActive={index === activeIndex}
                  scrollYProgress={scrollYProgress}
                  onSelect={scrollToWorkIndex}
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
              style={{y: prefersReduced ? 0 : stageY}}>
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
                      <p className="work-stage-summary">{pick(work.summary)}</p>
                      {work.links.length > 0 ? (
                        <div className="work-stage-links">
                          {work.links.map(link => {
                            const isInternal = link.href === '/brand';
                            return (
                              <ActionButton
                                key={link.href}
                                href={link.href}
                                target={isInternal ? undefined : '_blank'}
                                rel={
                                  isInternal ? undefined : 'noopener noreferrer'
                                }
                                onClick={
                                  isInternal
                                    ? event => {
                                        event.preventDefault();
                                        navigate('/brand');
                                      }
                                    : undefined
                                }
                                variant="inline"
                                cursorHint="OPEN">
                                {pick(link.label)}
                              </ActionButton>
                            );
                          })}
                        </div>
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
  const {navigate} = useRouter();
  const {isZh, pick} = useLocale();

  return (
    <section
      id="works"
      className="band-works section-border-bottom"
      aria-labelledby="works-heading">
      <div className="editorial-section">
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
              <h3 className="work-mobile-name">{pick(work.name)}</h3>

              <div className="work-mobile-stage-shell">
                <Spotlight size={260} />
                {renderLab(work.id)}
              </div>

              <div className="work-mobile-caption">
                <p className="work-mobile-summary">{pick(work.summary)}</p>
                {work.links.length > 0 ? (
                  <div className="work-mobile-links">
                    {work.links.map(link => {
                      const isInternal = link.href === '/brand';
                      return (
                        <ActionButton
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
                          variant="inline">
                          {pick(link.label)}
                        </ActionButton>
                      );
                    })}
                  </div>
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
