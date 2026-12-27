// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

import {ArrowUpRightIcon} from '@heroicons/react/20/solid';
import {
  SharedIndicator,
  springSheet,
  springSnappy,
} from '@zhoujieh/miyoo-design/motion';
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

interface LauncherProductItem {
  id: WorkId;
  name: LocalizedText;
  description: LocalizedText;
  badge: LocalizedText;
  externalHref?: string;
  glyph: 'design' | 'canvas' | 'album' | 'memo' | 'toolhub';
}

const LAUNCHER_PRODUCTS: LauncherProductItem[] = [
  {
    id: 'design',
    name: {'zh-CN': '米由设计系统', en: 'MiYoo Design System'},
    description: {
      'zh-CN': '200+ 可换肤组件与物理动效',
      en: '200+ components & motion',
    },
    badge: {'zh-CN': '在线', en: 'Live'},
    externalHref: 'https://design.miyoox.com',
    glyph: 'design',
  },
  {
    id: 'canvas',
    name: {'zh-CN': '米由设计', en: 'MiYoo Canvas'},
    description: {
      'zh-CN': 'AI 编程实时设计画布',
      en: 'Live canvas for AI coding',
    },
    badge: {'zh-CN': 'AI 画布', en: 'AI Canvas'},
    glyph: 'canvas',
  },
  {
    id: 'album',
    name: {'zh-CN': '米由相册', en: 'MiYoo Album'},
    description: {
      'zh-CN': '多端真实相册产品实践',
      en: 'Multi-device photo product',
    },
    badge: {'zh-CN': '多端产品', en: 'Multi-device'},
    glyph: 'album',
  },
  {
    id: 'memo',
    name: {'zh-CN': '米由妙记', en: 'MiYoo Memo'},
    description: {
      'zh-CN': '夫妻共享的家庭 AI 助手',
      en: 'Shared family AI assistant',
    },
    badge: {'zh-CN': '微信小程序', en: 'Mini-Program'},
    glyph: 'memo',
  },
  {
    id: 'toolhub',
    name: {'zh-CN': '米由工具箱', en: 'MiYoo ToolHub'},
    description: {
      'zh-CN': 'macOS 原生效率工具箱',
      en: 'Native macOS utility suite',
    },
    badge: {'zh-CN': 'macOS · 演进中', en: 'macOS · WIP'},
    glyph: 'toolhub',
  },
];

/** Minimal crisp monochrome SVG glyph for each product row (<= 16px). */
function ProductGlyph({kind}: {kind: LauncherProductItem['glyph']}) {
  switch (kind) {
    case 'design':
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true">
          <rect
            x="2"
            y="2"
            width="5"
            height="5"
            rx="1.2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <rect
            x="9"
            y="2"
            width="5"
            height="5"
            rx="1.2"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <rect
            x="2"
            y="9"
            width="12"
            height="5"
            rx="1.2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'canvas':
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true">
          <rect
            x="1.8"
            y="2.5"
            width="12.4"
            height="11"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="5.5" cy="6.2" r="1.3" fill="currentColor" />
          <path
            d="M3.2 11.4 6.6 8.6l2.4 2 2.2-1.8 1.8 2.6"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'album':
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true">
          <rect
            x="2"
            y="3.5"
            width="9.5"
            height="9.5"
            rx="1.8"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M5 1.9h7.2A1.8 1.8 0 0 1 14 3.7V11"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="5.6" cy="7.2" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'memo':
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true">
          <path
            d="M3 3.2A1.6 1.6 0 0 1 4.6 1.6h6.8A1.6 1.6 0 0 1 13 3.2v7.2a1.6 1.6 0 0 1-1.6 1.6H7.2L4 14.3v-2.3H4.6A1.6 1.6 0 0 1 3 10.4V3.2Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M5.6 5.6h4.8M5.6 8.2h3.1"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'toolhub':
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true">
          <path
            d="M2.6 4.8h10.8M2.6 8h10.8M2.6 11.2h10.8"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="5.5" cy="4.8" r="1.4" fill="currentColor" />
          <circle cx="10.5" cy="8" r="1.4" fill="currentColor" />
          <circle cx="6.8" cy="11.2" r="1.4" fill="currentColor" />
        </svg>
      );
  }
}

/** Geometric 3×3 Bento grid icon that gently settles with Iris dot accents. */
function BentoGridIcon({active}: {active: boolean}) {
  const prefersReduced = useReducedMotion();
  const coords = [
    [2.2, 2.2],
    [6.6, 2.2],
    [11, 2.2],
    [2.2, 6.6],
    [6.6, 6.6],
    [11, 6.6],
    [2.2, 11],
    [6.6, 11],
    [11, 11],
  ];

  return (
    <motion.svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : {scale: active ? 1.06 : 1}}
      transition={springSnappy}>
      {coords.map(([x, y], index) => {
        const isAccentDot = index === 2 || index === 4;
        const dotFill = active && isAccentDot ? 'var(--iris)' : 'currentColor';
        const dotOpacity = active ? (isAccentDot ? 1 : 0.72) : 0.92;
        return (
          <motion.rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="2.8"
            height="2.8"
            rx="0.85"
            fill={dotFill}
            fillOpacity={dotOpacity}
            animate={{
              fill: dotFill,
              fillOpacity: dotOpacity,
            }}
            initial={false}
            transition={prefersReduced ? {duration: 0} : {duration: 0.18}}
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
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isTriggerHovered, setIsTriggerHovered] = useState(false);
  const prefersReduced = useReducedMotion();
  const {isZh, pick} = useLocale();
  const {route, navigate, navigateToWork} = useRouter();

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<'first' | 'last' | null>(null);
  const panelId = useId();

  const focusNavItem = useCallback((target: 'first' | 'last') => {
    const items = panelRef.current?.querySelectorAll<HTMLElement>(
      '[data-launcher-nav-item="true"]',
    );
    if (!items || items.length === 0) {
      return;
    }
    const el = target === 'last' ? items[items.length - 1] : items[0];
    el?.focus();
  }, []);

  const closePanel = useCallback((restoreFocus = false) => {
    pendingFocusRef.current = null;
    setOpen(false);
    setHoveredId(null);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  // Close launcher cleanly if route changes externally (e.g. popstate).
  useEffect(() => {
    closePanel(false);
  }, [route, closePanel]);

  // Move focus into the menu when opened via keyboard.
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
    // Keyboard activation (Enter / Space) fires click with detail === 0.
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
    if (
      open &&
      event.relatedTarget &&
      !rootRef.current?.contains(event.relatedTarget as Node)
    ) {
      closePanel(false);
    }
  };

  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    const items = panelRef.current?.querySelectorAll<HTMLElement>(
      '[data-launcher-nav-item="true"]',
    );
    if (!items || items.length === 0) {
      return;
    }
    event.preventDefault();
    if (event.key === 'Home') {
      items[0]?.focus();
      return;
    }
    if (event.key === 'End') {
      items[items.length - 1]?.focus();
      return;
    }
    const currentIndex = Array.from(items).indexOf(
      document.activeElement as HTMLElement,
    );
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex =
      currentIndex === -1
        ? delta > 0
          ? 0
          : items.length - 1
        : (currentIndex + delta + items.length) % items.length;
    items[nextIndex]?.focus();
  };

  const triggerLabel = isZh ? '全部产品' : 'All products';

  return (
    <div ref={rootRef} className="launcher-root" onBlur={handleRootBlur}>
      <button
        ref={triggerRef}
        type="button"
        className="launcher-trigger"
        data-open={open}
        data-surface-dark={surfaceDark}
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title={triggerLabel}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        onMouseEnter={() => setIsTriggerHovered(true)}
        onMouseLeave={() => setIsTriggerHovered(false)}>
        <BentoGridIcon active={open || isTriggerHovered} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            id={panelId}
            role="menu"
            aria-label={isZh ? '米由全产品启动器' : 'MiYoo product launcher'}
            className="launcher-panel"
            data-surface-dark={surfaceDark}
            onMouseLeave={() => setHoveredId(null)}
            onKeyDown={handlePanelKeyDown}
            initial={
              prefersReduced ? {opacity: 0} : {opacity: 0, scale: 0.96, y: -6}
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: prefersReduced ? {duration: 0} : springSheet,
            }}
            exit={{
              opacity: 0,
              scale: prefersReduced ? 1 : 0.97,
              y: prefersReduced ? 0 : -4,
              transition: prefersReduced
                ? {duration: 0}
                : {duration: 0.15, ease: [0.22, 1, 0.36, 1]},
            }}
            style={{transformOrigin: 'top right'}}>
            <div className="launcher-panel-header">
              <span className="launcher-panel-title">
                {isZh ? '米由生态' : 'MiYoo Ecosystem'}
              </span>
              <span className="launcher-panel-count">
                {isZh ? '5 款产品' : '5 Products'}
              </span>
            </div>

            <div className="launcher-item-list">
              {LAUNCHER_PRODUCTS.map((item, index) => {
                const isActive = hoveredId === item.id;
                const isExternal = Boolean(item.externalHref);
                const sharedClassName = 'launcher-item';

                const innerContent = (
                  <>
                    {isActive ? (
                      <SharedIndicator
                        layoutId="launcher-item-hover"
                        className="launcher-item-indicator"
                        borderRadius={10}
                        transition={
                          prefersReduced ? {duration: 0} : springSnappy
                        }
                      />
                    ) : null}
                    <span className="launcher-item-glyph" aria-hidden="true">
                      <ProductGlyph kind={item.glyph} />
                    </span>
                    <span className="launcher-item-copy">
                      <span className="launcher-item-name">
                        {pick(item.name)}
                      </span>
                      <span className="launcher-item-desc">
                        {pick(item.description)}
                      </span>
                    </span>
                    <span className="launcher-item-meta">
                      <span
                        className="launcher-item-badge"
                        data-live={isExternal ? 'true' : undefined}>
                        {pick(item.badge)}
                      </span>
                      {isExternal ? (
                        <ArrowUpRightIcon
                          width={14}
                          height={14}
                          className="launcher-item-arrow"
                          aria-hidden="true"
                        />
                      ) : null}
                    </span>
                  </>
                );

                return (
                  <motion.div
                    key={item.id}
                    initial={prefersReduced ? false : {opacity: 0, y: 6}}
                    animate={{opacity: 1, y: 0}}
                    transition={
                      prefersReduced
                        ? {duration: 0}
                        : {
                            duration: 0.22,
                            delay: index * 0.025,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }>
                    {isExternal ? (
                      <a
                        role="menuitem"
                        data-launcher-nav-item="true"
                        href={item.externalHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={sharedClassName}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onFocus={() => setHoveredId(item.id)}
                        onClick={() => closePanel(false)}>
                        {innerContent}
                      </a>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        data-launcher-nav-item="true"
                        className={sharedClassName}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onFocus={() => setHoveredId(item.id)}
                        onClick={() => {
                          closePanel(false);
                          navigateToWork(item.id);
                        }}>
                        {innerContent}
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <div className="launcher-panel-footer">
              <a
                role="menuitem"
                data-launcher-nav-item="true"
                href={route === '/brand' ? '/' : '/brand'}
                className="launcher-footer-link"
                onFocus={() => setHoveredId(null)}
                onClick={event => {
                  event.preventDefault();
                  closePanel(false);
                  navigate(route === '/brand' ? '/' : '/brand');
                }}>
                <span>
                  {route === '/brand'
                    ? isZh
                      ? '返回门户首页'
                      : 'Portal Home'
                    : isZh
                      ? '品牌中心'
                      : 'Brand Hub'}
                </span>
              </a>

              <a
                role="menuitem"
                data-launcher-nav-item="true"
                href="https://github.com/zhoujieh"
                target="_blank"
                rel="noopener noreferrer"
                className="launcher-footer-link"
                onFocus={() => setHoveredId(null)}
                onClick={() => closePanel(false)}>
                <span>GitHub</span>
                <ArrowUpRightIcon
                  width={13}
                  height={13}
                  className="launcher-item-arrow"
                  aria-hidden="true"
                />
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
