// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {Button} from '@astryxdesign/core/Button';
import {springSheet, springSnappy} from '@zhoujieh/miyoo-design/motion';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import type {WorkId} from '../data/content';
import {useLocale, type LocalizedText} from '../i18n/LocaleContext';
import {useRouter} from '../router/RouterContext';

type LauncherItemId = WorkId | 'brand';

interface LauncherTileItem {
  id: LauncherItemId;
  name: LocalizedText;
  description: LocalizedText;
  kindLabel: LocalizedText;
  externalHref?: string;
  internalRoute?: '/brand';
  workId?: WorkId;
  glyph: 'design' | 'canvas' | 'album' | 'memo' | 'toolhub' | 'brand';
}

const LAUNCHER_TILES: LauncherTileItem[] = [
  {
    id: 'design',
    name: {'zh-CN': '米由设计系统', en: 'MiYoo Design'},
    description: {
      'zh-CN': '200+ 可换肤组件与物理动效',
      en: '200+ themeable components & motion',
    },
    kindLabel: {'zh-CN': '外链', en: 'External'},
    externalHref: 'https://design.miyoox.com',
    glyph: 'design',
  },
  {
    id: 'canvas',
    name: {'zh-CN': '米由设计', en: 'MiYoo Canvas'},
    description: {
      'zh-CN': 'AI 编程实时设计画布',
      en: 'Live design canvas for AI coding',
    },
    kindLabel: {'zh-CN': '外链', en: 'External'},
    externalHref: 'https://canvas.miyoox.com',
    glyph: 'canvas',
  },
  {
    id: 'album',
    name: {'zh-CN': '米由相册', en: 'MiYoo Album'},
    description: {
      'zh-CN': '多端真实相册产品实践',
      en: 'Multi-device photo product',
    },
    kindLabel: {'zh-CN': '站内', en: 'In-site'},
    workId: 'album',
    glyph: 'album',
  },
  {
    id: 'memo',
    name: {'zh-CN': '米由妙记', en: 'MiYoo Memo'},
    description: {
      'zh-CN': '夫妻共享的家庭 AI 助手',
      en: 'Shared family AI assistant',
    },
    kindLabel: {'zh-CN': '站内', en: 'In-site'},
    workId: 'memo',
    glyph: 'memo',
  },
  {
    id: 'toolhub',
    name: {'zh-CN': '米由工具箱', en: 'MiYoo ToolHub'},
    description: {
      'zh-CN': 'macOS 原生效率工具箱',
      en: 'Native macOS utility suite',
    },
    kindLabel: {'zh-CN': '站内', en: 'In-site'},
    workId: 'toolhub',
    glyph: 'toolhub',
  },
  {
    id: 'brand',
    name: {'zh-CN': '品牌中心', en: 'Brand Hub'},
    description: {
      'zh-CN': '视觉识别与全套规范资产',
      en: 'Identity rules & brand kit',
    },
    kindLabel: {'zh-CN': '站内', en: 'In-site'},
    internalRoute: '/brand',
    glyph: 'brand',
  },
];

const GRID_COLS = 3;
const GRID_COUNT = LAUNCHER_TILES.length;

/** Crisp monochrome geometric badge glyph (20x20 inside 44x44 neutral tray). */
function TileGlyph({kind}: {kind: LauncherTileItem['glyph']}) {
  switch (kind) {
    case 'design':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true">
          <rect
            x="2.5"
            y="2.5"
            width="6.5"
            height="6.5"
            rx="1.6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="11"
            y="2.5"
            width="6.5"
            height="6.5"
            rx="1.6"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="2.5"
            y="11"
            width="15"
            height="6.5"
            rx="1.6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'canvas':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true">
          <rect
            x="2.4"
            y="3.2"
            width="15.2"
            height="13.6"
            rx="2.4"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="5.2"
            y="6.1"
            width="5"
            height="7.8"
            rx="1.1"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <path
            d="M12.3 7.8h2.5M12.3 10.6h2.5M12.3 13.1h1.7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'album':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true">
          <rect
            x="2.5"
            y="3.8"
            width="12.2"
            height="12.2"
            rx="2.3"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M14.7 6.3h1.3a1.8 1.8 0 0 1 1.8 1.8v6.2a2.2 2.2 0 0 1-2.2 2.2H7.4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="6.7" cy="7.9" r="1.3" fill="currentColor" />
          <path
            d="M3.7 13.7 7.4 10.4l2.4 2 2-1.6 1.9 2.9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'memo':
      return (
        <svg
          className="launcher-memo-glyph"
          width="21"
          height="21"
          viewBox="0 0 227 223"
          fill="none"
          aria-hidden="true">
          <g fill="currentColor" transform="translate(-0.05 2.13)">
            <path
              fillRule="evenodd"
              d="M59.37,33.71 C89.79,26.83 120.59,23.32 151.78,23.19 C174.90,23.09 197.21,40.84 204.90,65.44 C209.34,79.63 211.01,94.34 209.88,109.16 C207.97,134.22 190.23,156.53 167.63,162.29 C149.04,167.02 129.91,166.94 111.99,168.63 C92.07,170.50 80.28,175.26 67.37,187.80 C58.05,196.86 47.47,199.35 41.69,187.71 C31.92,168.00 27.81,149.72 22.10,130.56 C17.86,116.34 16.19,101.64 17.12,86.84 C18.73,61.21 36.48,38.90 59.37,33.71 Z M56.01,104.56 A22.00,22.00 0 1,0 100.01,104.56 A22.00,22.00 0 1,0 56.01,104.56 Z M115.21,109.22 Q111.18,105.05 115.35,101.02 L150.17,67.40 Q154.34,63.37 158.37,67.54 L166.98,76.46 Q171.01,80.64 166.84,84.66 L132.02,118.29 Q127.85,122.31 123.82,118.14 Z"
            />
          </g>
        </svg>
      );
    case 'toolhub':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true">
          <rect
            x="2.4"
            y="3.2"
            width="15.2"
            height="13.6"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M6.2 8.2 8.6 10l-2.4 1.8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.4 12h3.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'brand':
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true">
          <circle
            cx="6.1"
            cy="12.1"
            r="3.45"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle
            cx="13.9"
            cy="12.1"
            r="3.45"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M13.65 7.25H11.55L14.15 4.45H16.25L13.65 7.25Z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

/** Crisp 9-dot bento matrix trigger with subtle inward convergence on open/hover. */
function BentoTriggerIcon({
  open,
  hovered,
  prefersReduced,
}: {
  open: boolean;
  hovered: boolean;
  prefersReduced: boolean;
}) {
  const coords: Array<[number, number]> = [
    [2.5, 2.5],
    [7.6, 2.5],
    [12.7, 2.5],
    [2.5, 7.6],
    [7.6, 7.6],
    [12.7, 7.6],
    [2.5, 12.7],
    [7.6, 12.7],
    [12.7, 12.7],
  ];
  const active = open || hovered;
  const center = 7.6;

  return (
    <motion.svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      initial={false}
      animate={prefersReduced ? undefined : {scale: open ? 0.94 : 1}}
      transition={springSnappy}>
      {coords.map(([x, y]) => {
        const pull = open ? 0.16 : active ? 0.08 : 0;
        const dx = (center - x) * pull;
        const dy = (center - y) * pull;
        return (
          <motion.rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="2.8"
            height="2.8"
            rx="0.9"
            fill="currentColor"
            initial={false}
            animate={
              prefersReduced
                ? {fillOpacity: active ? 1 : 0.88}
                : {x: dx, y: dy, fillOpacity: active ? 1 : 0.88}
            }
            transition={springSnappy}
          />
        );
      })}
    </motion.svg>
  );
}

interface ProductLauncherProps {
  /** True when the navbar surface is currently dark (dark mode or overDark band). */
  surfaceDark: boolean;
  /** Optional callback notifying parent navbar when launcher opens/closes. */
  onOpenChange?: (open: boolean) => void;
}

export function ProductLauncher({
  surfaceDark,
  onOpenChange,
}: ProductLauncherProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<LauncherItemId | null>(null);
  const [isTriggerHovered, setIsTriggerHovered] = useState(false);
  const prefersReduced = useReducedMotion();
  const {isZh, pick} = useLocale();
  const {route, navigate, navigateToWork} = useRouter();

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<'first' | 'last' | null>(null);
  const lastGridColRef = useRef<number>(1);
  const panelId = useId();

  const getNavItems = useCallback((): HTMLElement[] => {
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      '[data-launcher-nav-item="true"]',
    );
    return nodes ? Array.from(nodes) : [];
  }, []);

  const focusNavItem = useCallback(
    (target: 'first' | 'last') => {
      const items = getNavItems();
      if (items.length === 0) {
        return;
      }
      const el = target === 'last' ? items[items.length - 1] : items[0];
      el?.focus();
    },
    [getNavItems],
  );

  const closePanel = useCallback((restoreFocus = false) => {
    pendingFocusRef.current = null;
    lastGridColRef.current = 1;
    setOpen(false);
    setActiveId(null);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  // Close launcher cleanly when route changes externally.
  useEffect(() => {
    closePanel(false);
  }, [route, closePanel]);

  // Move focus into the drawer when opened via keyboard.
  useEffect(() => {
    if (!open || !pendingFocusRef.current) {
      return;
    }
    const target = pendingFocusRef.current;
    pendingFocusRef.current = null;
    const rafId = window.requestAnimationFrame(() => {
      focusNavItem(target);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [open, focusNavItem]);

  // Close on outside click or Escape key.
  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        closePanel(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePanel(true);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closePanel]);

  const handleTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (open) {
      closePanel(false);
      return;
    }
    if (event.detail === 0) {
      pendingFocusRef.current = 'first';
    }
    setOpen(true);
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const target = event.key === 'ArrowUp' ? 'last' : 'first';
      if (open) {
        focusNavItem(target);
      } else {
        pendingFocusRef.current = target;
        setOpen(true);
      }
    }
  };

  const handleRootBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (!open) {
      return;
    }
    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && !rootRef.current?.contains(nextTarget)) {
      closePanel(false);
    }
  };

  /** Full 2D roving keyboard navigation across 3×2 grid + bottom GitHub button. */
  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = getNavItems();
    if (items.length === 0) {
      return;
    }
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const footerIndex = items.length - 1;
    let nextIndex: number | null = null;

    if (event.key === 'Home') {
      lastGridColRef.current = 0;
      nextIndex = 0;
    } else if (event.key === 'End') {
      lastGridColRef.current = 1;
      nextIndex = footerIndex;
    } else if (currentIndex === -1) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        nextIndex = 0;
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        nextIndex = footerIndex;
      }
    } else if (currentIndex === footerIndex) {
      if (event.key === 'ArrowUp') {
        nextIndex = Math.min(
          GRID_COLS + lastGridColRef.current,
          GRID_COUNT - 1,
        );
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        nextIndex = 0;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = GRID_COUNT - 1;
      }
    } else {
      const row = Math.floor(currentIndex / GRID_COLS);
      const col = currentIndex % GRID_COLS;
      if (event.key === 'ArrowRight') {
        nextIndex = row * GRID_COLS + ((col + 1) % GRID_COLS);
      } else if (event.key === 'ArrowLeft') {
        nextIndex = row * GRID_COLS + ((col - 1 + GRID_COLS) % GRID_COLS);
      } else if (event.key === 'ArrowDown') {
        if (row === 0) {
          nextIndex = Math.min(currentIndex + GRID_COLS, GRID_COUNT - 1);
        } else {
          lastGridColRef.current = col;
          nextIndex = footerIndex;
        }
      } else if (event.key === 'ArrowUp') {
        if (row === 1) {
          nextIndex = currentIndex - GRID_COLS;
        } else {
          lastGridColRef.current = col;
          nextIndex = footerIndex;
        }
      }
    }

    if (nextIndex !== null) {
      event.preventDefault();
      items[nextIndex]?.focus();
    }
  };

  const activeTile = activeId
    ? (LAUNCHER_TILES.find(item => item.id === activeId) ?? null)
    : null;

  const previewText = activeTile
    ? `${pick(activeTile.description)} · ${pick(activeTile.kindLabel)}`
    : isZh
      ? '米由全线产品与规范'
      : 'MiYoo Ecosystem';

  const triggerLabel = isZh ? '打开全产品启动器' : 'Open product launcher';

  return (
    <div ref={rootRef} className="launcher-root" onBlur={handleRootBlur}>
      <button
        ref={triggerRef}
        type="button"
        className="launcher-trigger"
        data-open={open}
        aria-label={triggerLabel}
        title={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        onMouseEnter={() => setIsTriggerHovered(true)}
        onMouseLeave={() => setIsTriggerHovered(false)}>
        <BentoTriggerIcon
          open={open}
          hovered={isTriggerHovered}
          prefersReduced={Boolean(prefersReduced)}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            id={panelId}
            role="menu"
            aria-label={isZh ? '米由全线产品' : 'MiYoo products'}
            className="launcher-panel"
            data-surface-dark={surfaceDark ? 'true' : undefined}
            style={{transformOrigin: 'top right'}}
            initial={
              prefersReduced ? {opacity: 0} : {opacity: 0, scale: 0.94, y: -6}
            }
            animate={
              prefersReduced ? {opacity: 1} : {opacity: 1, scale: 1, y: 0}
            }
            exit={
              prefersReduced ? {opacity: 0} : {opacity: 0, scale: 0.95, y: -4}
            }
            transition={prefersReduced ? {duration: 0.12} : springSheet}
            onKeyDown={handlePanelKeyDown}>
            {/* Inner recessed clean well hosting the 3×2 app tile grid */}
            <div
              className="launcher-grid-well"
              onMouseLeave={() => setActiveId(null)}>
              <div className="launcher-grid">
                {LAUNCHER_TILES.map((item, index) => {
                  const isExternal = Boolean(item.externalHref);
                  const row = Math.floor(index / GRID_COLS);
                  const col = index % GRID_COLS;
                  const delay = (row + col) * 0.02;

                  const inner = (
                    <>
                      <span className="launcher-tile-icon-box">
                        <TileGlyph kind={item.glyph} />
                      </span>
                      <span className="launcher-tile-name">
                        {pick(item.name)}
                      </span>
                    </>
                  );

                  return (
                    <motion.div
                      key={item.id}
                      className="launcher-tile-slot"
                      initial={
                        prefersReduced ? false : {opacity: 0, y: 6, scale: 0.96}
                      }
                      animate={{opacity: 1, y: 0, scale: 1}}
                      transition={
                        prefersReduced
                          ? {duration: 0}
                          : {
                              duration: 0.22,
                              delay,
                              ease: [0.22, 1, 0.36, 1],
                            }
                      }>
                      {isExternal ? (
                        <a
                          role="menuitem"
                          data-launcher-nav-item="true"
                          data-launcher-tile={item.id}
                          href={item.externalHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="launcher-tile"
                          onMouseEnter={() => setActiveId(item.id)}
                          onFocus={() => setActiveId(item.id)}
                          onClick={() => closePanel(false)}>
                          {inner}
                        </a>
                      ) : (
                        <button
                          type="button"
                          role="menuitem"
                          data-launcher-nav-item="true"
                          data-launcher-tile={item.id}
                          className="launcher-tile"
                          onMouseEnter={() => setActiveId(item.id)}
                          onFocus={() => setActiveId(item.id)}
                          onClick={() => {
                            closePanel(false);
                            if (item.internalRoute) {
                              navigate(item.internalRoute);
                            } else if (item.workId) {
                              navigateToWork(item.workId);
                            }
                          }}>
                          {inner}
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Dynamic single-line preview bar */}
            <div className="launcher-preview-bar" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`${activeId ?? 'default'}-${isZh ? 'zh' : 'en'}`}
                  className="launcher-preview-text"
                  data-active={activeTile ? 'true' : undefined}
                  initial={prefersReduced ? false : {opacity: 0, y: 3}}
                  animate={{opacity: 1, y: 0}}
                  exit={prefersReduced ? undefined : {opacity: 0, y: -3}}
                  transition={
                    prefersReduced ? {duration: 0} : {duration: 0.14}
                  }>
                  {previewText}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Centered Google-style outline button */}
            <div className="launcher-footer-action">
              <Button
                href="https://github.com/zhoujieh"
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
                className="launcher-github-btn"
                data-launcher-nav-item="true"
                label={isZh ? '浏览 GitHub 开源仓' : 'Explore on GitHub'}
                onFocus={() => setActiveId(null)}
                onClick={() => closePanel(false)}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
