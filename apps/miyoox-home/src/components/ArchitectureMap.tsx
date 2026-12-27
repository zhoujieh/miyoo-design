// Copyright (c) Meta Platforms, Inc. and affiliates.

import {Button} from '@astryxdesign/core/Button';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {useEffect, useRef, useState} from 'react';
import {
  FluidContent,
  SharedIndicator,
  springMorph,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
import {
  SITE_NODES,
  type ArchitectureView,
  type SiteNodeId,
} from '../data/content';
import {useLocale} from '../i18n/LocaleContext';
import {useRouter} from '../router/RouterContext';
import {Spotlight} from './oss/Spotlight';

interface GraphNodePos {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
}

const SITE_GRAPH_NODES: GraphNodePos[] = [
  {id: 'miyoox-home', label: 'miyoox.com', x: 76, y: 96},
  {id: 'design-site', label: 'design.miyoox.com', x: 244, y: 42},
  {id: 'brand-center', label: 'miyoox.com/brand', x: 364, y: 96},
  {id: 'canvas-gateway', label: 'canvas.miyoox.com', x: 244, y: 150},
  {id: 'github-org', label: 'github/zhoujieh', x: 364, y: 150},
];

const SITE_GRAPH_EDGES: Array<[string, string]> = [
  ['miyoox-home', 'design-site'],
  ['miyoox-home', 'brand-center'],
  ['miyoox-home', 'canvas-gateway'],
  ['miyoox-home', 'github-org'],
  ['design-site', 'brand-center'],
  ['design-site', 'github-org'],
  ['canvas-gateway', 'github-org'],
];

const LINEAGE_GRAPH_EDGES: Array<[string, string]> = [
  ['brand-center', 'miyoox-home'],
  ['brand-center', 'design-site'],
  ['design-site', 'miyoox-home'],
  ['design-site', 'canvas-gateway'],
  ['design-site', 'album-downstream'],
  ['design-site', 'toolhub-downstream'],
  ['github-org', 'design-site'],
  ['github-org', 'canvas-gateway'],
  ['github-org', 'miyoox-home'],
];

export function ArchitectureMap() {
  const archRef = useRef<HTMLElement>(null);
  const svgHoverTimerRef = useRef<number | null>(null);
  const [view, setView] = useState<ArchitectureView>('sites');
  const [scrollNodeId, setScrollNodeId] = useState<SiteNodeId>('miyoox-home');
  const [selectedNodeId, setSelectedNodeId] = useState<SiteNodeId | null>(null);

  const cancelSvgHoverIntent = () => {
    if (svgHoverTimerRef.current !== null) {
      window.clearTimeout(svgHoverTimerRef.current);
      svgHoverTimerRef.current = null;
    }
  };

  const selectNodeImmediate = (id: SiteNodeId) => {
    cancelSvgHoverIntent();
    setSelectedNodeId(id);
  };

  const scheduleSvgNodeHover = (id: SiteNodeId) => {
    cancelSvgHoverIntent();
    svgHoverTimerRef.current = window.setTimeout(() => {
      svgHoverTimerRef.current = null;
      setSelectedNodeId(id);
    }, 80);
  };

  useEffect(() => cancelSvgHoverIntent, []);
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 1023px)').matches
      : false,
  );
  const prefersReduced = useReducedMotion();
  const {navigate} = useRouter();
  const {isZh, pick} = useLocale();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (event: MediaQueryListEvent) =>
      setIsCompact(event.matches);
    setIsCompact(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const {scrollYProgress} = useScroll({
    target: archRef,
    offset: ['start 75%', 'end 55%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.45,
  });

  const basePathLength = useTransform(scrollYProgress, [0.02, 0.3], [0, 1]);
  const tableParallaxY = useTransform(smoothProgress, [0, 1], [20, -16]);
  const graphParallaxY = useTransform(smoothProgress, [0, 1], [-18, 22]);

  useMotionValueEvent(scrollYProgress, 'change', latest => {
    if (selectedNodeId !== null) {
      return;
    }
    const clamped = Math.max(0, Math.min(0.999, (latest - 0.05) / 0.88));
    const idx = Math.min(
      SITE_NODES.length - 1,
      Math.max(0, Math.floor(clamped * SITE_NODES.length)),
    );
    const nextId = SITE_NODES[idx]?.id ?? 'miyoox-home';
    setScrollNodeId(prev => (prev === nextId ? prev : nextId));
  });

  const lineageNodes: GraphNodePos[] = [
    {id: 'brand-center', label: 'Brand Tokens', x: 64, y: 38},
    {
      id: 'design-site',
      label: isZh ? '米由设计系统' : 'MiYoo Design System',
      x: 220,
      y: 38,
    },
    {id: 'github-org', label: 'Apache-2.0', x: 376, y: 38},
    {id: 'miyoox-home', label: 'miyoox.com', x: 54, y: 134},
    {
      id: 'canvas-gateway',
      label: isZh ? '米由设计' : 'MiYoo Canvas',
      x: 164,
      y: 134,
    },
    {
      id: 'album-downstream',
      label: isZh ? '米由相册' : 'MiYoo Album',
      x: 274,
      y: 134,
    },
    {
      id: 'toolhub-downstream',
      label: isZh ? '米由工具箱' : 'MiYoo ToolHub',
      sublabel: isZh ? 'macOS · 演进中' : 'macOS · WIP',
      x: 386,
      y: 134,
    },
  ];

  const activeId = selectedNodeId ?? scrollNodeId;
  const activeNode = SITE_NODES.find(n => n.id === activeId) ?? SITE_NODES[0];
  const graphNodes = view === 'sites' ? SITE_GRAPH_NODES : lineageNodes;
  const graphEdges = view === 'sites' ? SITE_GRAPH_EDGES : LINEAGE_GRAPH_EDGES;
  const nodeMap = new Map(graphNodes.map(n => [n.id, n]));

  const activeTargets =
    view === 'sites'
      ? new Set<string>(activeNode.siteEdges)
      : new Set<string>(activeNode.lineageTargets);

  const enableParallax = !prefersReduced && !isCompact;

  return (
    <section
      id="architecture"
      ref={archRef}
      className="band-arch"
      aria-labelledby="architecture-heading">
      <div className="editorial-section">
        <div className="section-head">
          <h2 id="architecture-heading" className="section-title">
            {isZh ? '站点架构' : 'Architecture'}
          </h2>

          <div
            className="segmented-control"
            role="tablist"
            aria-label={isZh ? '架构视图切换' : 'Architecture view switch'}>
            {(
              [
                {id: 'sites', label: isZh ? '在线站点' : 'Live Sites'},
                {id: 'lineage', label: isZh ? '同源关系' : 'Lineage'},
              ] as const
            ).map(item => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={view === item.id}
                data-active={view === item.id}
                className="segmented-btn"
                onClick={() => setView(item.id)}>
                {view === item.id ? (
                  <SharedIndicator
                    layoutId="arch-view-indicator"
                    className="segmented-indicator"
                    transition={springSnappy}
                  />
                ) : null}
                <span style={{position: 'relative', zIndex: 1}}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="arch-grid">
          <motion.div
            className="arch-table"
            role="listbox"
            aria-label={
              isZh ? '线上站点与工程节点' : 'Live sites and engineering nodes'
            }
            style={{y: enableParallax ? tableParallaxY : 0}}>
            {SITE_NODES.map(node => {
              const isActive = node.id === activeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className="arch-row"
                  data-active={isActive}
                  onMouseEnter={() => selectNodeImmediate(node.id)}
                  onFocus={() => selectNodeImmediate(node.id)}
                  onClick={() => selectNodeImmediate(node.id)}>
                  <span className="arch-host">{node.host}</span>
                  <span className="arch-role">{pick(node.role)}</span>
                  <span className="arch-status">{pick(node.status)}</span>
                </button>
              );
            })}
          </motion.div>

          <motion.div
            className="arch-side-panel"
            style={{y: enableParallax ? graphParallaxY : 0}}>
            <div className="arch-svg-frame">
              <Spotlight size={260} />
              <svg
                width="100%"
                viewBox="0 0 440 194"
                role="img"
                aria-label={
                  view === 'sites'
                    ? isZh
                      ? 'MiYoo 在线站点拓扑关系图'
                      : 'MiYoo live sites topology'
                    : isZh
                      ? 'MiYoo 品牌与设计系统同源关系图'
                      : 'MiYoo brand and design system lineage'
                }>
                {graphEdges.map(([fromId, toId]) => {
                  const a = nodeMap.get(fromId);
                  const b = nodeMap.get(toId);
                  if (!a || !b) {
                    return null;
                  }
                  const isLit =
                    (fromId === activeId && activeTargets.has(toId)) ||
                    (toId === activeId && activeTargets.has(fromId));

                  return (
                    <g key={`${view}-${fromId}-${toId}`}>
                      <motion.line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="var(--ink-primary)"
                        strokeOpacity={isLit ? 0.3 : 0.14}
                        strokeWidth="1"
                        style={{
                          pathLength:
                            prefersReduced || isCompact ? 1 : basePathLength,
                        }}
                      />
                      {isLit ? (
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke="var(--iris)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          pathLength={100}
                          className="arch-beam-path"
                        />
                      ) : null}
                    </g>
                  );
                })}

                {graphNodes.map(node => {
                  const isSelected = node.id === activeId;
                  const isLinked = activeTargets.has(node.id);
                  const selectableSite = SITE_NODES.find(s => s.id === node.id);
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      role={selectableSite ? 'button' : undefined}
                      tabIndex={selectableSite ? 0 : undefined}
                      aria-label={selectableSite ? node.label : undefined}
                      aria-pressed={selectableSite ? isSelected : undefined}
                      style={{
                        cursor: selectableSite ? 'pointer' : 'default',
                        outline: 'none',
                      }}
                      onMouseEnter={() => {
                        if (selectableSite) {
                          scheduleSvgNodeHover(selectableSite.id);
                        }
                      }}
                      onMouseLeave={cancelSvgHoverIntent}
                      onFocus={() => {
                        if (selectableSite) {
                          selectNodeImmediate(selectableSite.id);
                        }
                      }}
                      onClick={() => {
                        if (selectableSite) {
                          selectNodeImmediate(selectableSite.id);
                        }
                      }}
                      onKeyDown={event => {
                        if (
                          selectableSite &&
                          (event.key === 'Enter' || event.key === ' ')
                        ) {
                          event.preventDefault();
                          selectNodeImmediate(selectableSite.id);
                        }
                      }}>
                      {selectableSite ? (
                        <>
                          <circle r={16} fill="transparent" />
                          <rect
                            x={-48}
                            y={node.y > 110 ? 8 : -24}
                            width={96}
                            height={node.sublabel ? 32 : 18}
                            fill="transparent"
                          />
                        </>
                      ) : null}
                      {isSelected ? (
                        <circle
                          r={10}
                          fill="var(--iris-tint)"
                          pointerEvents="none"
                        />
                      ) : null}
                      <circle
                        r={isSelected ? 4.8 : 3.2}
                        fill={
                          isSelected
                            ? 'var(--iris)'
                            : isLinked
                              ? 'var(--ink-primary)'
                              : 'var(--surface-base)'
                        }
                        stroke={
                          isSelected
                            ? 'var(--iris)'
                            : isLinked
                              ? 'var(--ink-primary)'
                              : 'var(--ink-muted)'
                        }
                        strokeWidth="1.2"
                      />
                      <text
                        y={node.y > 110 ? 20 : -12}
                        textAnchor="middle"
                        fill={
                          isSelected
                            ? 'var(--iris-text)'
                            : isLinked
                              ? 'var(--ink-primary)'
                              : 'var(--ink-muted)'
                        }
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 10.5,
                          fontWeight: isSelected ? 600 : 500,
                        }}>
                        {node.label}
                      </text>
                      {node.sublabel ? (
                        <text
                          y={node.y > 110 ? 36 : -26}
                          textAnchor="middle"
                          fill={
                            isLinked
                              ? 'var(--ink-secondary)'
                              : 'var(--ink-muted)'
                          }
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 9.2,
                            fontWeight: 400,
                          }}>
                          {node.sublabel}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="arch-detail-readout">
              <FluidContent
                contentKey={`${view}-${activeNode.id}-${isZh ? 'zh' : 'en'}`}
                transition={springMorph}
                offset={6}>
                <div
                  style={{display: 'flex', flexDirection: 'column', gap: 10}}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 15,
                      fontWeight: 700,
                    }}>
                    {activeNode.host}
                  </span>

                  <p
                    className="arch-detail-summary"
                    style={{
                      margin: 0,
                      fontSize: 14,
                      fontWeight: 300,
                      lineHeight: 1.75,
                      color: 'var(--ink-secondary)',
                    }}>
                    {view === 'sites'
                      ? pick(activeNode.summary)
                      : pick(activeNode.lineageSummary)}
                  </p>

                  {activeNode.href ? (
                    <div style={{paddingTop: 2}}>
                      {activeNode.href === '/brand' ? (
                        <Button
                          href="/brand"
                          onClick={event => {
                            event.preventDefault();
                            navigate('/brand');
                          }}
                          variant="secondary"
                          size="sm"
                          label={
                            isZh
                              ? `访问 ${activeNode.host}`
                              : `Visit ${activeNode.host}`
                          }
                        />
                      ) : (
                        <Button
                          href={activeNode.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="secondary"
                          size="sm"
                          label={
                            isZh
                              ? `访问 ${activeNode.host}`
                              : `Visit ${activeNode.host}`
                          }
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              </FluidContent>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
