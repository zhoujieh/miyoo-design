// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useState} from 'react';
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

interface GraphNodePos {
  id: string;
  label: string;
  x: number;
  y: number;
}

const SITE_GRAPH_NODES: GraphNodePos[] = [
  {id: 'miyoox-home', label: 'miyoox.com', x: 76, y: 92},
  {id: 'design-site', label: 'design.miyoox.com', x: 244, y: 38},
  {id: 'brand-center', label: '/brand', x: 374, y: 92},
  {id: 'canvas-gateway', label: 'canvas.miyoox.com', x: 244, y: 146},
  {id: 'github-org', label: 'github/zhoujieh', x: 374, y: 146},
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

const LINEAGE_GRAPH_NODES: GraphNodePos[] = [
  {id: 'brand-center', label: 'Brand Tokens', x: 64, y: 40},
  {id: 'design-site', label: 'MiYoo Design', x: 214, y: 40},
  {id: 'github-org', label: 'Apache-2.0', x: 368, y: 40},
  {id: 'miyoox-home', label: 'miyoox.com', x: 64, y: 142},
  {id: 'canvas-gateway', label: 'MiYoo Canvas', x: 214, y: 142},
  {id: 'album-downstream', label: '微柚相册', x: 368, y: 142},
];

const LINEAGE_GRAPH_EDGES: Array<[string, string]> = [
  ['brand-center', 'miyoox-home'],
  ['brand-center', 'design-site'],
  ['design-site', 'miyoox-home'],
  ['design-site', 'canvas-gateway'],
  ['design-site', 'album-downstream'],
  ['github-org', 'design-site'],
  ['github-org', 'canvas-gateway'],
  ['github-org', 'miyoox-home'],
];

export function ArchitectureMap() {
  const [view, setView] = useState<ArchitectureView>('sites');
  const [activeId, setActiveId] = useState<SiteNodeId>('miyoox-home');

  const activeNode = SITE_NODES.find(n => n.id === activeId) ?? SITE_NODES[0];
  const graphNodes = view === 'sites' ? SITE_GRAPH_NODES : LINEAGE_GRAPH_NODES;
  const graphEdges = view === 'sites' ? SITE_GRAPH_EDGES : LINEAGE_GRAPH_EDGES;
  const nodeMap = new Map(graphNodes.map(n => [n.id, n]));

  const activeTargets =
    view === 'sites'
      ? new Set<string>(activeNode.siteEdges)
      : new Set<string>(activeNode.lineageTargets);

  return (
    <section
      id="architecture"
      className="editorial-section"
      aria-labelledby="architecture-heading">
      <div className="section-head">
        <div>
          <div className="section-kicker">02 — SITES & ARCHITECTURE</div>
          <h2 id="architecture-heading" className="section-title">
            站点与架构
          </h2>
        </div>

        <div
          className="segmented-control"
          role="tablist"
          aria-label="架构视图切换">
          {(
            [
              {id: 'sites', label: '在线站点'},
              {id: 'lineage', label: '同源关系'},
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
        <div
          className="arch-table"
          role="listbox"
          aria-label="线上站点与工程节点">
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
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
                onClick={() => setActiveId(node.id)}>
                <span className="arch-row-bar" aria-hidden="true" />
                <span className="arch-code">{node.code}</span>
                <span className="arch-host">{node.host}</span>
                <span className="arch-role">{node.role}</span>
                <span className="arch-status">
                  {node.href ? `${node.ctaLabel ?? '访问'} ↗` : node.status}
                </span>
              </button>
            );
          })}
        </div>

        <div className="arch-side-panel">
          <div className="arch-svg-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                color: 'var(--ink-muted)',
              }}>
              <span>
                {view === 'sites'
                  ? 'TOPOLOGY / Caddy + systemd 节点拓扑'
                  : 'LINEAGE / 主题与资产上下游流向'}
              </span>
              <span>{activeNode.code}</span>
            </div>

            <svg
              width="100%"
              viewBox="0 0 440 184"
              role="img"
              aria-label="站点与系统依赖轨迹图">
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
                  <g key={`${fromId}-${toId}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="var(--ink-primary)"
                      strokeOpacity="0.12"
                      strokeWidth="1"
                    />
                    {isLit ? (
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="var(--iris)"
                        strokeWidth="1.5"
                        className="arch-pulse-path"
                      />
                    ) : null}
                  </g>
                );
              })}

              {graphNodes.map(node => {
                const isSelected = node.id === activeId;
                const isLinked = activeTargets.has(node.id);
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}>
                    <circle
                      r={isSelected ? 5 : 3.5}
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
                        fontSize: 10,
                        fontWeight: isSelected ? 600 : 400,
                      }}>
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="arch-detail-readout">
            <FluidContent
              contentKey={`${view}-${activeNode.id}`}
              transition={springMorph}
              offset={6}>
              <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 8,
                  }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 15,
                      fontWeight: 600,
                    }}>
                    {activeNode.host}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      color: 'var(--ink-muted)',
                    }}>
                    {activeNode.runtime}
                  </span>
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: 'var(--ink-secondary)',
                  }}>
                  {activeNode.summary}
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    paddingTop: 6,
                    fontSize: 12,
                    color: 'var(--ink-muted)',
                  }}>
                  <span>技术栈：{activeNode.stack}</span>
                  <span>
                    {view === 'sites'
                      ? activeNode.directionNote
                      : activeNode.lineageNote}
                  </span>
                </div>

                {activeNode.href ? (
                  <div style={{paddingTop: 4}}>
                    <a
                      href={activeNode.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="work-ext-link"
                      data-cursor="↗">
                      打开 {activeNode.host} ↗
                    </a>
                  </div>
                ) : null}
              </div>
            </FluidContent>
          </div>
        </div>
      </div>
    </section>
  );
}
