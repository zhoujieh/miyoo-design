// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
import {FluidContent, springMorph} from '@zhoujieh/miyoo-design/motion';
import {WORKS, type WorkId} from '../data/content';
import {AlbumLab} from './labs/AlbumLab';
import {CanvasLab} from './labs/CanvasLab';
import {DesignLab} from './labs/DesignLab';
import {MemoLab} from './labs/MemoLab';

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

  return (
    <section
      id="works"
      className="editorial-section section-border-bottom"
      aria-labelledby="works-heading">
      <div className="section-head">
        <div>
          <div className="section-kicker">01 — SELECTED WORKS</div>
          <h2 id="works-heading" className="section-title">
            四件真实作品
          </h2>
        </div>
        <p className="section-note">
          点击或切换左侧条目，右侧实时载入该产品对应的可操作交互原型。两项开源公开，两项在真实日常中持续演进。
        </p>
      </div>

      <div className="works-split">
        <div className="works-index" role="tablist" aria-label="MiYoo 产品目录">
          {WORKS.map(work => {
            const isActive = work.id === activeId;
            return (
              <div key={work.id} className="work-row" data-active={isActive}>
                <span className="work-row-indicator" aria-hidden="true" />
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`work-lab-${work.id}`}
                  className="work-row-trigger roll-trigger"
                  data-active={isActive}
                  onClick={() => setActiveId(work.id)}>
                  <div className="work-row-top">
                    <div className="work-row-title-group">
                      <span className="work-row-num">{work.index}</span>
                      <span className="work-row-name roll-text">
                        <span className="roll-text-track">
                          <span>{work.name}</span>
                          <span className="roll-text-clone" aria-hidden="true">
                            {work.name}
                          </span>
                        </span>
                      </span>
                    </div>
                    <span className="work-row-meta">{work.meta}</span>
                  </div>
                  <p className="work-row-summary">{work.summary}</p>
                </button>

                <div className="work-row-links">
                  {work.links.length > 0 ? (
                    work.links.map(link => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="work-ext-link"
                        data-cursor="↗">
                        {link.label} ↗
                      </a>
                    ))
                  ) : (
                    <span className="work-private-note">
                      私有仓库 · 微信小程序家庭自用演进中
                    </span>
                  )}
                </div>

                {/* Mobile (< 1024px) in-place accordion lab */}
                {isActive ? (
                  <div
                    id={`work-lab-mobile-${work.id}`}
                    className="work-mobile-lab">
                    <div
                      style={{
                        backgroundColor: 'var(--surface-recessed)',
                        padding: 16,
                      }}>
                      {renderLab(work.id)}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Desktop (>= 1024px) sticky live interactive lab */}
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
      </div>
    </section>
  );
}
