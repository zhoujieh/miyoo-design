// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useState, type MouseEvent} from 'react';
import {ArchitectureMap} from './components/ArchitectureMap';
import {MagneticLink} from './components/MagneticLink';
import {OpticalLensCanvas} from './components/OpticalLensCanvas';
import {PrecisionReticle} from './components/PrecisionReticle';
import {ScrollProgressRule} from './components/ScrollProgressRule';
import {SupergraphicFooter} from './components/SupergraphicFooter';
import {WorksStage} from './components/WorksStage';

export type ColorMode = 'light' | 'dark' | 'system';

interface AppProps {
  isDark: boolean;
  onToggleTheme: (event: MouseEvent<HTMLButtonElement>) => void;
}

function SunIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M20.2 14.5A8.5 8.5 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7Z" />
    </svg>
  );
}

export default function App({isDark, onToggleTheme}: AppProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let current = window.scrollY > 12;
    setScrolled(current);

    const onScroll = () => {
      const next = window.scrollY > 12;
      if (next !== current) {
        current = next;
        setScrolled(next);
      }
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <ScrollProgressRule />
      <PrecisionReticle />

      <header className="site-header" data-scrolled={scrolled}>
        <div className="site-header-inner">
          <a href="#" className="brand-anchor" aria-label="MiYoo 首页">
            <span className="brand-mark-silhouette" aria-hidden="true" />
            <span className="brand-name">MiYoo</span>
          </a>

          <nav className="header-nav" aria-label="主导航">
            <a href="#works" className="header-link">
              作品
            </a>
            <a href="#architecture" className="header-link">
              架构
            </a>
            <a
              href="https://design.miyoox.com"
              target="_blank"
              rel="noopener noreferrer"
              className="header-link"
              data-cursor="↗">
              设计系统 ↗
            </a>
          </nav>

          <div className="header-actions">
            <a
              href="https://github.com/zhoujieh"
              target="_blank"
              rel="noopener noreferrer"
              className="header-link header-link-github"
              data-cursor="↗">
              GitHub ↗
            </a>

            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleTheme}
              aria-label={isDark ? '切换为浅色宣纸主题' : '切换为深色暗梅主题'}
              title={isDark ? '切换为浅色主题' : '切换为深色主题'}>
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Screen 1 — Full-Bleed Swiss Typography x WebGL Optical Lens */}
        <section className="hero-section" aria-labelledby="hero-heading">
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="hero-index">MIYOO / STUDIO &amp; PRODUCTS</div>

              <h1 id="hero-heading" className="hero-headline">
                <span className="reveal-mask">
                  <span className="reveal-line">设计工具、系统</span>
                </span>
                <span className="reveal-mask">
                  <span className="reveal-line reveal-line-delay-1">
                    与真实日常产品
                  </span>
                </span>
              </h1>

              <p className="hero-lead">
                由周杰独立设计与构建。从面向 AI Coding 的设计画布、开源 React
                设计系统，到真实演进中的相册与家庭 Agent。
              </p>

              <div className="hero-actions">
                <MagneticLink
                  href="https://design.miyoox.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  maxPull={5}
                  cursorHint="↗"
                  className="btn-primary-solid roll-trigger">
                  <span className="roll-text">
                    <span className="roll-text-track">
                      <span>打开 MiYoo Design ↗</span>
                      <span className="roll-text-clone" aria-hidden="true">
                        打开 MiYoo Design ↗
                      </span>
                    </span>
                  </span>
                </MagneticLink>

                <a href="#works" className="btn-text-underline">
                  浏览 4 件作品 ↓
                </a>
              </div>
            </div>

            <OpticalLensCanvas isDark={isDark} />
          </div>
        </section>

        {/* Screen 2 — Left Swiss Index x Right Sticky Live Interactive Lab */}
        <WorksStage />

        {/* Screen 3 — Swiss Timetable Architecture & Topology */}
        <ArchitectureMap />
      </main>

      {/* Screen 4 — Giant oó Supergraphic & Dual Beian Footer */}
      <SupergraphicFooter />
    </>
  );
}
