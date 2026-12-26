// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useRef} from 'react';
import {MagneticLink} from './MagneticLink';

const CLOSING_LINKS = [
  {
    label: 'MiYoo Design 组件库官网',
    host: 'design.miyoox.com',
    href: 'https://design.miyoox.com',
  },
  {
    label: 'MiYoo 品牌规范与资产中心',
    host: 'design.miyoox.com/brand',
    href: 'https://design.miyoox.com/brand',
  },
  {
    label: 'GitHub 开源源码仓',
    host: 'github.com/zhoujieh',
    href: 'https://github.com/zhoujieh',
  },
];

export function SupergraphicFooter() {
  const markRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = markRef.current;
    if (!svg) {
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let lastY = window.scrollY;
    let offset = 0;
    let targetOffset = 0;
    let rafId = 0;

    const tick = () => {
      offset += (targetOffset - offset) * 0.12;
      targetOffset *= 0.88;
      svg.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;

      if (Math.abs(offset) > 0.08 || Math.abs(targetOffset) > 0.08) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        svg.style.transform = 'translate3d(0, 0px, 0)';
        rafId = 0;
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      targetOffset = Math.max(-18, Math.min(18, targetOffset + delta * 0.14));
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div className="closing-band">
      <div className="closing-inner">
        <div className="closing-supergraphic-wrap">
          <svg
            ref={markRef}
            className="closing-supergraphic"
            viewBox="0 0 240 200"
            role="img"
            aria-label="MiYoo oó 超级符号">
            <path
              fill="currentColor"
              fillOpacity="0.11"
              fillRule="nonzero"
              d="M60.7 190Q45 190 32.1 182.7Q19.1 175.4 11.5 162.8Q4 150.2 4 134Q4 117.8 11.5 105.2Q19.1 92.6 32 85.3Q44.8 78 60.7 78Q76.3 78 89.1 85.3Q102 92.6 109.6 105.2Q117.3 117.8 117.3 134Q117.3 150.2 109.6 162.9Q102 175.6 89.1 182.8Q76.3 190 60.7 190M60.7 166.3Q69.2 166.3 75.9 162.2Q82.6 158.1 86.5 150.8Q90.3 143.5 90.3 134Q90.3 124.7 86.5 117.4Q82.6 110.1 75.9 105.9Q69.2 101.7 60.7 101.7Q51.9 101.7 45.2 105.9Q38.5 110.1 34.6 117.4Q30.8 124.7 30.8 134Q30.8 143.5 34.6 150.8Q38.5 158.1 45.2 162.2Q51.9 166.3 60.7 166.3ZM179.5 190Q163.7 190 150.8 182.7Q137.8 175.4 130.3 162.8Q122.7 150.2 122.7 134Q122.7 117.8 130.3 105.2Q137.8 92.6 150.7 85.3Q163.5 78 179.5 78Q195 78 207.8 85.3Q220.7 92.6 228.4 105.2Q236 117.8 236 134Q236 150.2 228.4 162.9Q220.7 175.6 207.8 182.8Q195 190 179.5 190M179.5 166.3Q187.9 166.3 194.6 162.2Q201.3 158.1 205.2 150.8Q209 143.5 209 134Q209 124.7 205.2 117.4Q201.3 110.1 194.6 105.9Q187.9 101.7 179.5 101.7Q170.6 101.7 163.9 105.9Q157.2 110.1 153.3 117.4Q149.5 124.7 149.5 134Q149.5 143.5 153.3 150.8Q157.2 158.1 163.9 162.2Q170.6 166.3 179.5 166.3Z"
            />
            <path fill="var(--iris)" d="M190 65 L166 65 L198 38 L222 38 Z" />
          </svg>
        </div>

        <div className="closing-links-col">
          <p className="closing-statement">
            克制、清晰、可验证。所有开源代码与设计规范均可在以下入口直接查阅。
          </p>

          <nav className="closing-link-list" aria-label="主要外部入口">
            {CLOSING_LINKS.map(item => (
              <MagneticLink
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                maxPull={4}
                cursorHint="↗"
                className="closing-big-link roll-trigger">
                <span className="roll-text">
                  <span className="roll-text-track">
                    <span>{item.label}</span>
                    <span className="roll-text-clone" aria-hidden="true">
                      {item.label}
                    </span>
                  </span>
                </span>
                <span className="closing-link-host">{item.host} ↗</span>
              </MagneticLink>
            ))}
          </nav>
        </div>
      </div>

      <footer className="legal-footer">
        <div className="legal-footer-inner">
          <span>© 2026 MiYoo（米由）</span>

          <div className="legal-beian-group">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="legal-link">
              湘ICP备2026024787号-2
            </a>

            <a
              href="https://beian.mps.gov.cn/#/query/webSearch?code=43072602000277"
              target="_blank"
              rel="noopener noreferrer"
              className="legal-link">
              <img
                src="/mps-beian.png"
                alt="公安备案标识"
                width={15}
                height={15}
                className="mps-badge-img"
              />
              <span>湘公网安备43072602000277号</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
