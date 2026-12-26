// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useState} from 'react';
import {FluidContent, motion, springMorph} from '@zhoujieh/miyoo-design/motion';
import {WORKS, type WorkId} from '../data/content';
import {AlbumLab} from './labs/AlbumLab';
import {CanvasLab} from './labs/CanvasLab';
import {DesignLab} from './labs/DesignLab';
import {MemoLab} from './labs/MemoLab';

const COMPACT_QUERY = '(max-width: 1023px)';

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

export function WorksStage() {
  const [activeId, setActiveId] = useState<WorkId>('canvas');
  const isCompact = useIsCompactViewport();

  return (
    <section
      id="works"
      className="editorial-section section-border-bottom"
      aria-labelledby="works-heading">
      <div className="section-head">
        <h2 id="works-heading" className="section-title">
          产品
        </h2>
      </div>

      <div className="works-split">
        <div className="works-index" role="tablist" aria-label="MiYoo 产品目录">
          {WORKS.map(work => {
            const isActive = work.id === activeId;
            return (
              <div key={work.id} className="work-row" data-active={isActive}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`work-lab-${work.id}`}
                  className="work-row-trigger roll-trigger"
                  data-active={isActive}
                  onClick={() => setActiveId(work.id)}>
                  <span className="work-row-name roll-text">
                    <span className="roll-text-track">
                      <span>{work.name}</span>
                      <span className="roll-text-clone" aria-hidden="true">
                        {work.name}
                      </span>
                    </span>
                  </span>
                  <p className="work-row-summary">{work.summary}</p>
                </button>

                {work.links.length > 0 ? (
                  <div className="work-row-links">
                    {work.links.map(link => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="work-ext-link"
                        data-cursor="↗">
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                ) : null}

                {isCompact && isActive ? (
                  <motion.div
                    key={`mobile-${work.id}`}
                    id={`work-lab-mobile-${work.id}`}
                    role="tabpanel"
                    className="work-mobile-lab"
                    initial={{height: 0, opacity: 0}}
                    animate={{height: 'auto', opacity: 1}}
                    transition={springMorph}
                    style={{overflow: 'hidden'}}>
                    <div className="work-mobile-lab-inner">
                      {renderLab(work.id)}
                    </div>
                  </motion.div>
                ) : null}
              </div>
            );
          })}
        </div>

        {!isCompact ? (
          <div
            id={`work-lab-${activeId}`}
            role="tabpanel"
            className="works-sticky-stage">
            <FluidContent
              contentKey={activeId}
              transition={springMorph}
              offset={8}>
              {renderLab(activeId)}
            </FluidContent>
          </div>
        ) : null}
      </div>
    </section>
  );
}
