// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * `/brand` — MiYoo Brand Resource Center & Open Asset Library (miyoox.com/brand).
 * Google Brand Resource Center / Material 3 spec rhythm anchored strictly to
 * MiYoo Warm Paper (#F7F3EE) / Obsidian Plum (#0B090F) / single Iris accent.
 * Zero drop shadows, nesting <= 1, zero external Google Fonts, sticky scroll-spy
 * chapter bar, live typography tester, and programmatic MCP/manifest access.
 */

import {Button} from '@astryxdesign/core/Button';
import {CheckCircleIcon, NoSymbolIcon} from '@heroicons/react/20/solid';
import {springSnappy} from '@zhoujieh/miyoo-design/motion';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import {BrandVideoSlot} from '../components/BrandVideoSlot';
import {useScrollNavigator} from '../components/SmoothScrollProvider';
import {BRAND_VIDEO_SLOTS} from '../data/brandVideos';
import {useLocale} from '../i18n/LocaleContext';
import {MiyooAvatar} from './MiyooAvatar';
import {TypographyShowcase} from './TypographyShowcase';
import {MIYOO_EXPRESSIONS, type MiyooExpression} from './miyooAvatarPresets';
import {
  BRAND_COLOR_RAMPS,
  BRAND_CONTRAST_AUDIT,
  BRAND_SWATCHES,
  COLLATERAL_ASSETS,
  CONTAINER_ASSETS,
  DOWNLOAD_INDEX_GROUPS,
  LOGO_LIBRARY,
  PRODUCT_ILLUSTRATIONS,
  STICKER_ITEMS,
  SUPERGRAPHIC_ITEMS,
  type LogoCategory,
} from './brandAssets';
import css from './brandStudio.module.css';

function BlurRevealText({lead, delay = 0.04}: {lead: string; delay?: number}) {
  const prefersReduced = useReducedMotion();

  const tokens = useMemo(() => {
    const trimmed = lead.trim();
    if (!trimmed) {
      return [];
    }
    if (trimmed.includes(' ')) {
      return trimmed
        .split(/\s+/)
        .map((w, idx, arr) => (idx < arr.length - 1 ? `${w}\u00A0` : w));
    }
    const out: string[] = [];
    const chars = Array.from(trimmed);
    for (let i = 0; i < chars.length; i += 2) {
      out.push(chars.slice(i, i + 2).join(''));
    }
    return out;
  }, [lead]);

  if (prefersReduced) {
    return <span>{lead}</span>;
  }

  return (
    <span>
      {tokens.map((token, idx) => (
        <motion.span
          key={`${idx}-${token}`}
          initial={{opacity: 0, y: 14, filter: 'blur(11px)'}}
          animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
          transition={{
            duration: 0.62,
            delay: delay + idx * 0.045,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            display: 'inline-block',
            willChange: 'transform, opacity, filter',
          }}>
          {token}
        </motion.span>
      ))}
    </span>
  );
}

function BrandDownloadButton({
  href,
  download,
  label,
  variant = 'secondary',
  size = 'md',
}: {
  href: string;
  download: string;
  label: string;
  variant?: 'secondary' | 'ghost';
  size?: 'sm' | 'md';
}) {
  return (
    <Button
      href={href}
      variant={variant}
      size={size}
      label={label}
      {...({download} as Record<string, string>)}
    />
  );
}

const EXPRESSION_LIST: readonly MiyooExpression[] = [
  'idle',
  'empty',
  'thinking',
  'speaking',
  'happy',
  'warning',
  'release',
  'sleep',
];

const LOGO_TABS: ReadonlyArray<{
  id: LogoCategory;
  zh: string;
  en: string;
}> = [
  {id: 'horizontal', zh: '横排组合', en: 'Horizontal'},
  {id: 'vertical', zh: '竖排组合', en: 'Vertical'},
  {id: 'wordmark', zh: '独立字标', en: 'Wordmarks'},
  {id: 'endorsement', zh: '背书与联名', en: 'Endorsements'},
];

const SECTION_LINKS: ReadonlyArray<{
  id: string;
  href: string;
  zh: string;
  en: string;
}> = [
  {id: 'story', href: '#story', zh: '背景故事', en: 'Story'},
  {id: 'marks', href: '#marks', zh: '标识与字标', en: 'Marks'},
  {id: 'typography', href: '#typography', zh: '字体排版', en: 'Typography'},
  {id: 'colors', href: '#colors', zh: '色彩系统', en: 'Color'},
  {
    id: 'applications',
    href: '#applications',
    zh: '应用延展',
    en: 'Applications',
  },
  {id: 'avatar-ip', href: '#avatar-ip', zh: '形象与 3D', en: 'Character'},
  {
    id: 'supergraphics',
    href: '#supergraphics',
    zh: '辅助图形',
    en: 'Supergraphics',
  },
  {id: 'access', href: '#access', zh: 'MCP 与下载', en: 'MCP & Files'},
];

const MCP_SNIPPET = `POST https://design.miyoox.com/mcp/brand
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "brand_get",
    "arguments": {
      "id": "mark-primary",
      "variant": "plum",
      "inlineSvg": true
    }
  }
}`;

function basename(path: string): string {
  const parts = path.split('/');
  return parts[parts.length - 1] ?? path;
}

export interface BrandStudioPageProps {
  isDark: boolean;
}

export function BrandStudioPage({isDark}: BrandStudioPageProps) {
  const {isZh} = useLocale();
  const {scrollToTarget} = useScrollNavigator();
  const prefersReduced = useReducedMotion();

  const [logoTab, setLogoTab] = useState<LogoCategory>('horizontal');
  const [opticalLifted, setOpticalLifted] = useState(true);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [avatarExpr, setAvatarExpr] = useState<MiyooExpression>('idle');
  const [activeSectionId, setActiveSectionId] = useState<string>('story');
  const [headerVisible, setHeaderVisible] = useState<boolean>(true);
  const tocRef = useRef<HTMLElement | null>(null);

  // Sync sticky chapter bar offset with auto-hiding SiteNavbar (`data-hidden`).
  useEffect(() => {
    const headerEl = document.querySelector('header.site-header-outer');
    if (!headerEl) {
      return;
    }
    const syncHeader = () => {
      setHeaderVisible(headerEl.getAttribute('data-hidden') !== 'true');
    };
    syncHeader();
    const observer = new MutationObserver(syncHeader);
    observer.observe(headerEl, {
      attributes: true,
      attributeFilter: ['data-hidden'],
    });
    return () => observer.disconnect();
  }, []);

  // Reliable Scroll-Spy tracking all 8 chapters.
  useEffect(() => {
    const ids = SECTION_LINKS.map(item => item.id);
    const updateActive = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 96) {
        setActiveSectionId(ids[ids.length - 1]);
        return;
      }

      const probeY = 200;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = id;
        }
      }
      setActiveSectionId(prev => (prev === current ? prev : current));
    };

    updateActive();
    window.addEventListener('scroll', updateActive, {passive: true});
    window.addEventListener('resize', updateActive, {passive: true});
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  // Keep active chapter pill comfortably visible on horizontal mobile strips.
  useEffect(() => {
    const nav = tocRef.current;
    if (!nav) {
      return;
    }
    const activeLink = nav.querySelector<HTMLElement>(
      `[data-toc-id="${activeSectionId}"]`,
    );
    if (!activeLink) {
      return;
    }
    const track = activeLink.parentElement;
    if (!track || track.scrollWidth <= track.clientWidth + 4) {
      return;
    }
    const left =
      activeLink.offsetLeft -
      track.clientWidth / 2 +
      activeLink.offsetWidth / 2;
    track.scrollTo({left: Math.max(0, left), behavior: 'smooth'});
  }, [activeSectionId]);

  const copyText = useCallback((value: string, onDone: () => void) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    onDone();
  }, []);

  const copySwatch = useCallback(
    (hex: string) => {
      copyText(hex, () => {
        setCopiedHex(hex);
        window.setTimeout(() => {
          setCopiedHex(curr => (curr === hex ? null : curr));
        }, 1500);
      });
    },
    [copyText],
  );

  const handleAnchorClick = useCallback(
    (event: MouseEvent<HTMLElement>, id: string, selector: string) => {
      event.preventDefault();
      setActiveSectionId(id);
      scrollToTarget(selector, -144);
    },
    [scrollToTarget],
  );

  const visibleLogos = LOGO_LIBRARY.filter(item => item.category === logoTab);
  const flatDownloads = DOWNLOAD_INDEX_GROUPS.flatMap(group =>
    group.items.map(item => ({
      ...item,
      category: isZh ? group.titleZh : group.titleEn,
    })),
  );

  return (
    <div className={css.pageWrap}>
      {/* Top Cinema Brand Film Slot (#2: brand-page-film) */}
      <div className={css.videoHeroWrap}>
        <BrandVideoSlot config={BRAND_VIDEO_SLOTS['brand-page-film']} eager />
      </div>

      {/* Open Google-Spec Editorial Masthead */}
      <header className={css.masthead}>
        <div className={css.mastheadKickerRow}>
          <span className={css.mastheadKicker}>
            {isZh
              ? '米由 · 品牌资源中心与视觉规范'
              : 'MIYOO · BRAND RESOURCE CENTER'}
          </span>
        </div>

        <div className={css.mastheadTop}>
          <h1 className={css.heroTitle}>
            <span className={css.heroLine}>
              <BlurRevealText
                lead={isZh ? '专业而克制的识别' : 'Rational in marks'}
              />
            </span>
            <span className={`${css.heroLine} ${css.heroMuted}`}>
              <BlurRevealText
                lead={isZh ? '温润而灵动的表达' : 'warm in character'}
              />
            </span>
          </h1>

          <div className={css.mastheadMeta}>
            <div className={css.metaRow}>
              <span>{isZh ? '规范版本' : 'Edition'}</span>
              <strong>
                {isZh ? '品牌令牌 v1.1 · 定稿' : 'Brand Tokens v1.1'}
              </strong>
            </div>
            <div className={css.metaRow}>
              <span>{isZh ? '造字母尺' : 'Type Spec'}</span>
              <strong>{isZh ? 'C1 雕版骨力 · v1.2' : 'C1 Spec · v1.2'}</strong>
            </div>
            <div className={css.metaRow}>
              <span>{isZh ? '资产清单' : 'Manifest'}</span>
              <strong>/brand/manifest.json</strong>
            </div>
            <div className={css.metaRow}>
              <span>{isZh ? '调用端点' : 'MCP Endpoint'}</span>
              <strong>design.miyoox.com/mcp/brand</strong>
            </div>
          </div>
        </div>

        <div className={css.hairline} />

        <p className={css.heroLead}>
          {isZh
            ? '米由是独立设计品牌与设计系统载体，涵盖视觉识别、数字产品体验与可复用资产。母品牌主色与旗下米由相册（miyooTheme）、米由设计（canvasTheme）的界面主题保持解耦，全部定稿资源已开放下载与 MCP 调用。'
            : 'MiYoo is an independent design brand and design-system studio spanning visual identity, product experience, and reusable assets. Master-brand color stays decoupled from MiYoo Album (miyooTheme) and MiYoo Canvas (canvasTheme), with every asset open for download and MCP access.'}
        </p>
      </header>

      {/* Sticky Scroll-Spy Chapter Directory */}
      <nav
        ref={tocRef}
        className={`${css.tocStickyOuter} ${
          headerVisible ? css.tocStickyShifted : ''
        }`}
        aria-label={isZh ? '品牌章节目录' : 'Brand sections'}>
        <div className={css.tocScrollTrack}>
          {SECTION_LINKS.map(link => {
            const active = activeSectionId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                data-toc-id={link.id}
                aria-current={active ? 'location' : undefined}
                className={`${css.tocLink} ${active ? css.tocLinkActive : ''}`}
                onClick={event => handleAnchorClick(event, link.id, link.href)}>
                {active ? (
                  <motion.span
                    layoutId="brand-toc-active"
                    className={css.tocActivePill}
                    transition={prefersReduced ? {duration: 0} : springSnappy}
                  />
                ) : null}
                <span>{isZh ? link.zh : link.en}</span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* 01 · Brand Origin & Story */}
      <section id="story" className={css.editorialSection}>
        <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
          <span className={css.chapterKicker}>
            01 · {isZh ? '缘起' : 'Origin'}
          </span>
          <h2 className={css.sectionTitle}>
            {isZh ? '品牌背景与故事' : 'Origin & Positioning'}
          </h2>
          <p className={css.sectionLead}>
            {isZh
              ? '母品牌正式中文名为「米由」（英文 MiYoo），旗下画布工作台为「米由设计」，开源设计系统为「米由设计系统」。'
              : 'MiYoo names the master brand; MiYoo Canvas names the workbench, and MiYoo Design System names the open-source design system.'}
          </p>
        </div>

        <div className={css.sectionBody}>
          <div className={css.etymologyList}>
            <div className={css.etymologyRow}>
              <span className={css.etymologyGlyph}>yoo</span>
              <p className={css.etymologyText}>
                {isZh
                  ? '指向连续、循环与连接，呼应胶囊图形的曲线张力与字母之间的节奏感。'
                  : 'Echoes continuity, loops, and connection across the curved mark geometry and typographic rhythm.'}
              </p>
            </div>
            <div className={css.etymologyRow}>
              <span className={css.etymologyGlyph}>
                {isZh ? '由' : 'origin'}
              </span>
              <p className={css.etymologyText}>
                {isZh
                  ? '关联来源、结构、秩序与生长，记录体验方案如何从具体产品中沉淀为可复用的系统。'
                  : 'Stands for origin, structure, order, and growth — turning validated product patterns into reusable systems.'}
              </p>
            </div>
            <div className={css.etymologyRow}>
              <span className={css.etymologyGlyph}>yóo</span>
              <p className={css.etymologyText}>
                {isZh
                  ? '呼应中文第二声读音的情感细节；视觉字标可用 MiYoó / MiYóo 承载韵律，而仓库、包名与域名统一保持 MiYoo。'
                  : 'A rising-tone nod to approachable craft. Visual wordmarks carry the accent (MiYoó), while repo, package, and domain stay plain MiYoo.'}
              </p>
            </div>
          </div>

          <div className={css.stanceGrid}>
            <div>
              <h3 className={css.stanceTitle}>
                {isZh ? '独立设计品牌' : 'Independent practice'}
              </h3>
              <p className={css.stanceDesc}>
                {isZh
                  ? '并非单一组件库或吉祥物项目，而是覆盖视觉识别、数字产品体验与设计系统的长期载体。'
                  : 'More than a component library or mascot — an ongoing practice spanning identity, UI craft, and systems.'}
              </p>
            </div>
            <div>
              <h3 className={css.stanceTitle}>
                {isZh ? '专业而有趣' : 'Disciplined yet warm'}
              </h3>
              <p className={css.stanceDesc}>
                {isZh
                  ? '图形标与字标承担理性、稳定的正式识别；灰阶微插画与 3D 精灵承担亲和、情绪与状态表达。'
                  : 'Marks and wordmarks stay crisp and dependable; UI illustrations and 3D buddies carry warmth and feedback.'}
              </p>
            </div>
            <div>
              <h3 className={css.stanceTitle}>
                {isZh ? '与业务主题解耦' : 'Decoupled from products'}
              </h3>
              <p className={css.stanceDesc}>
                {isZh
                  ? '米由相册与米由设计各自保留独立的产品定位与界面语义色，不因共用米由设计系统而强行同色。'
                  : 'MiYoo Album and MiYoo Canvas keep their own product identities and semantic palettes while sharing MiYoo Design System.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Marks, Wordmarks & Optical Lift */}
      <section id="marks" className={css.editorialSection}>
        <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
          <span className={css.chapterKicker}>
            02 · {isZh ? '标识' : 'Marks'}
          </span>
          <h2 className={css.sectionTitle}>
            {isZh ? '标识与字标' : 'Marks & Wordmarks'}
          </h2>
          <p className={css.sectionLead}>
            {isZh
              ? '所有预览自动随站点顶栏深浅模式切换。中英文严格独立成套，全部以纯矢量路径交付。'
              : 'Every specimen follows the global site theme automatically. ZH and EN lockups stay strictly independent as outlined SVGs.'}
          </p>
        </div>

        <div className={css.sectionBody}>
          {/* Core 3 Primary Gallery Specimens */}
          <div className={css.primaryMarksStrip}>
            <figure className={css.specimenTile}>
              <div className={css.specimenStage}>
                <span
                  aria-label={isZh ? '米由图形母版' : 'MiYoo Graphic Mark'}
                  className="miyoo-brand-mark"
                  style={{height: 76}}
                />
              </div>
              <figcaption className={css.specimenCaption}>
                <div>
                  <div className={css.specimenTitle}>
                    {isZh ? '图形母版' : 'Graphic Mark'}
                  </div>
                  <div className={css.specimenNote}>
                    {isZh ? '三层语义 · 最小 16px' : '3 layers · min 16px'}
                  </div>
                </div>
                <BrandDownloadButton
                  href="/miyoo-mark.svg"
                  download="miyoo-mark.svg"
                  label="SVG"
                />
              </figcaption>
            </figure>

            <figure className={css.specimenTile}>
              <div className={css.specimenStage}>
                <span
                  aria-label={
                    isZh ? '米由设计 中文组合标' : 'MiYoo Chinese Lockup'
                  }
                  className="miyoo-brand-lockup miyoo-brand-lockup-zh"
                  style={{height: 46}}
                />
              </div>
              <figcaption className={css.specimenCaption}>
                <div>
                  <div className={css.specimenTitle}>
                    {isZh ? '中文横排组合' : 'Chinese Lockup'}
                  </div>
                  <div className={css.specimenNote}>
                    {isZh ? 'C1 雕版人文体 · 0.67H' : 'Custom C1 CJK · 0.67H'}
                  </div>
                </div>
                <BrandDownloadButton
                  href="/miyoo-lockup-zh.svg"
                  download="miyoo-lockup-zh.svg"
                  label="SVG"
                />
              </figcaption>
            </figure>

            <figure className={css.specimenTile}>
              <div className={css.specimenStage}>
                <span
                  aria-label="MiYoó English Lockup"
                  className="miyoo-brand-lockup miyoo-brand-lockup-en"
                  style={{height: 46}}
                />
              </div>
              <figcaption className={css.specimenCaption}>
                <div>
                  <div className={css.specimenTitle}>
                    {isZh ? '英文横排组合' : 'English Lockup'}
                  </div>
                  <div className={css.specimenNote}>
                    Plus Jakarta Sans Bold · -0.05em
                  </div>
                </div>
                <BrandDownloadButton
                  href="/miyoo-lockup-en.svg"
                  download="miyoo-lockup-en.svg"
                  label="SVG"
                />
              </figcaption>
            </figure>
          </div>

          {/* Complete Variant Ledger */}
          <div>
            <div className={css.tabButtonBar} role="tablist">
              {LOGO_TABS.map(tab => {
                const active = logoTab === tab.id;
                return (
                  <Button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    variant={active ? 'primary' : 'ghost'}
                    size="sm"
                    label={isZh ? tab.zh : tab.en}
                    onClick={() => setLogoTab(tab.id)}
                  />
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={logoTab}
                initial={{opacity: 0, y: 6}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -4}}
                transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
                className={css.variantLedger}>
                {visibleLogos.map(item => {
                  const previewSrc =
                    isDark && item.reverse ? item.reverse : item.plum;
                  return (
                    <div key={item.id} className={css.variantRow}>
                      <div className={css.variantPreview}>
                        <img
                          src={previewSrc}
                          alt={isZh ? item.titleZh : item.titleEn}
                          className={css.variantPreviewImg}
                        />
                      </div>
                      <div>
                        <div className={css.specimenTitle}>
                          {isZh ? item.titleZh : item.titleEn}
                        </div>
                        <div className={css.specimenNote}>
                          {isZh ? item.descZh : item.descEn}
                        </div>
                      </div>
                      <div className={css.variantLinks}>
                        <a
                          href={item.plum}
                          download={basename(item.plum)}
                          className={css.compactLink}>
                          {item.reverse ? (isZh ? '梅墨' : 'Plum') : 'SVG'}
                        </a>
                        {item.reverse ? (
                          <a
                            href={item.reverse}
                            download={basename(item.reverse)}
                            className={`${css.compactLink} ${css.compactLinkMuted}`}>
                            {isZh ? '反白' : 'White'}
                          </a>
                        ) : null}
                        {item.mono ? (
                          <a
                            href={item.mono}
                            download={basename(item.mono)}
                            className={`${css.compactLink} ${css.compactLinkMuted}`}>
                            {isZh ? '单黑' : 'Mono'}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* +7% Optical Lift Diagram */}
          <div className={css.opticalRow}>
            <div>
              <h3 className={css.stanceTitle} style={{fontSize: 17}}>
                {isZh
                  ? '封闭容器光学准则 · +7% 上提'
                  : 'Enclosed Container Rule · +7% Lift'}
              </h3>
              <p className={css.stanceDesc} style={{maxWidth: '52ch'}}>
                {isZh
                  ? '图形标 94.15% 的墨色质量集中在下方 70% 的胶囊主体。进入 App Icon、圆形头像或 Favicon 时，必须整体上提容器高度的 +7%，以消除右上悬浮声标带来的下坠感。'
                  : '94.15% of ink mass sits in the lower 70% capsule body. Inside App Icons, avatars, or favicons, lift the entire mark by +7% of container height instead of bounding-box centering.'}
              </p>
              <div className={css.opticalToggleRow}>
                {[
                  {
                    lifted: true,
                    label: isZh ? '+7% 光学上提' : '+7% Optical Lift',
                  },
                  {
                    lifted: false,
                    label: isZh ? '0% 机械居中' : '0% Geometric Center',
                  },
                ].map(opt => (
                  <Button
                    key={String(opt.lifted)}
                    variant={
                      opticalLifted === opt.lifted ? 'primary' : 'secondary'
                    }
                    size="sm"
                    label={opt.label}
                    onClick={() => setOpticalLifted(opt.lifted)}
                  />
                ))}
              </div>
            </div>

            <div className={css.opticalStage}>
              <div className={css.opticalCell}>
                <div className={css.appIconBox}>
                  <span className={css.opticalCrosshair} aria-hidden="true" />
                  <motion.span
                    animate={{y: opticalLifted ? -6.7 : 0}}
                    transition={prefersReduced ? {duration: 0} : springSnappy}
                    className="miyoo-brand-mark"
                    style={{height: 52, display: 'block'}}
                  />
                </div>
                <span className={css.opticalTag}>
                  {isZh ? '应用图标' : 'App Icon'}
                </span>
              </div>

              <div className={css.opticalCell}>
                <div className={css.avatarCircleBox}>
                  <span className={css.opticalCrosshair} aria-hidden="true" />
                  <motion.span
                    animate={{
                      y: opticalLifted ? -6.7 : 0,
                      x: opticalLifted ? -0.7 : 0,
                    }}
                    transition={prefersReduced ? {duration: 0} : springSnappy}
                    className="miyoo-brand-mark"
                    style={{height: 50, display: 'block'}}
                  />
                </div>
                <span className={css.opticalTag}>
                  {isZh ? '圆形头像' : 'Avatar'}
                </span>
              </div>
            </div>
          </div>

          {/* Marks Do / Don't */}
          <div className={css.subGroup}>
            <div className={css.subHeaderRow}>
              <h3 className={css.subLabel}>
                {isZh ? '标识使用正误对照' : 'Mark Usage Do / Don’t'}
              </h3>
              <span className={css.subMeta}>
                {isZh ? '安全净空 ≥ 0.5H' : 'Minimum clearspace ≥ 0.5H'}
              </span>
            </div>

            <div className={css.doDontGrid}>
              <figure className={css.doDontCard}>
                <div className={css.doDontStage}>
                  <img
                    src={
                      isDark
                        ? '/brand/kit/logos/wordmark-en-studio-reverse.svg'
                        : '/brand/kit/logos/wordmark-en-studio-plum.svg'
                    }
                    alt="MiYoó"
                    className={css.doDontImg}
                  />
                </div>
                <figcaption className={css.doDontCaption}>
                  <span className={`${css.verdictBadge} ${css.verdictDo}`}>
                    <CheckCircleIcon
                      width={15}
                      height={15}
                      aria-hidden="true"
                    />
                    <span>{isZh ? '正确' : 'Do'}</span>
                  </span>
                  <p className={css.doDontText}>
                    {isZh
                      ? '英文母品牌视觉字标仅在尾音 o 上保留 40° 声标（MiYoó），呼应图形节奏。'
                      : 'Keep the 40° acute strictly on the trailing "o" of the standalone MiYoó mark.'}
                  </p>
                </figcaption>
              </figure>

              <figure className={css.doDontCard}>
                <div className={css.doDontStage}>
                  <span className={css.accentWrongWord} aria-hidden="true">
                    M<span className={css.accentWrongChar}>í</span>Yoo
                  </span>
                </div>
                <figcaption className={css.doDontCaption}>
                  <span className={`${css.verdictBadge} ${css.verdictDont}`}>
                    <NoSymbolIcon width={15} height={15} aria-hidden="true" />
                    <span>{isZh ? '禁止' : 'Don’t'}</span>
                  </span>
                  <p className={css.doDontText}>
                    {isZh
                      ? '严禁把声标错标在字母 i 上，字母 i 须保持原生几何圆点结构。'
                      : 'Never place the acute accent over the letter "i".'}
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 03 · Typography & Live Type Tester */}
      <TypographyShowcase isDark={isDark} />

      {/* 04 · Color System */}
      <section id="colors" className={css.editorialSection}>
        <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
          <span className={css.chapterKicker}>
            04 · {isZh ? '色彩' : 'Color'}
          </span>
          <h2 className={css.sectionTitle}>
            {isZh ? '色彩系统' : 'Color System'}
          </h2>
          <p className={css.sectionLead}>
            {isZh
              ? '鸢尾紫阶与暖宣纸暗梅色阶专供母品牌官网与传播物料。点击任意色块复制 HEX，核心配色组合均通过 WCAG AA/AAA 校验。'
              : 'Iris Balanced and Neutral Plum serve brand touchpoints and collateral. Click any step or swatch to copy its HEX value.'}
          </p>
          <div className={css.railActions}>
            <BrandDownloadButton
              href="/brand/brand-tokens.css"
              download="brand-tokens.css"
              label="tokens.css"
              size="sm"
            />
            <BrandDownloadButton
              href="/brand/brand-tokens.json"
              download="brand-tokens.json"
              label="tokens.json"
              variant="ghost"
              size="sm"
            />
          </div>
        </div>

        <div className={css.sectionBody}>
          {/* Tonal Ramps */}
          <div className={css.rampList}>
            {BRAND_COLOR_RAMPS.map(ramp => (
              <div key={ramp.id} className={css.rampBlock}>
                <div className={css.subHeaderRow}>
                  <h3 className={css.subLabel}>
                    {isZh ? ramp.titleZh : ramp.titleEn}
                  </h3>
                  <span className={css.subMeta}>
                    {isZh ? '点击色阶复制 HEX' : 'Click step to copy HEX'}
                  </span>
                </div>
                <div className={css.rampStrip} data-steps={ramp.steps.length}>
                  {ramp.steps.map(s => {
                    const isCopied = copiedHex === s.hex;
                    return (
                      <button
                        key={s.hex}
                        type="button"
                        onClick={() => copySwatch(s.hex)}
                        className={css.rampCell}
                        aria-label={`${ramp.id} ${s.step} ${s.hex}`}
                        style={{
                          backgroundColor: s.hex,
                          color: s.light ? '#221C26' : '#F7F3EE',
                        }}>
                        <span>{s.step}</span>
                        <span>{isCopied ? (isZh ? '✓' : '✓') : s.hex}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Core Swatch Gallery */}
          <div className={css.subGroup}>
            <h3 className={css.subLabel}>
              {isZh ? '核心语义色板' : 'Core Brand Swatches'}
            </h3>
            <div className={css.colorRampBand}>
              {BRAND_SWATCHES.map(sw => {
                const isCopied = copiedHex === sw.hex;
                return (
                  <button
                    key={sw.token}
                    type="button"
                    onClick={() => copySwatch(sw.hex)}
                    className={css.colorBlock}
                    style={{backgroundColor: sw.hex, color: sw.textHex}}>
                    <div className={css.colorBlockTop}>
                      <span>{isZh ? sw.nameZh : sw.nameEn}</span>
                      <span className={css.colorBlockHex}>
                        {isCopied ? (isZh ? '已复制' : 'Copied') : sw.hex}
                      </span>
                    </div>
                    <div>
                      <div className={css.colorBlockToken}>{sw.token}</div>
                      <span className={css.colorBlockRatio}>
                        {isZh ? sw.contrastLabelZh : sw.contrastLabelEn}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Verified WCAG Contrast Audit */}
          <div className={css.subGroup}>
            <div className={css.subHeaderRow}>
              <h3 className={css.subLabel}>
                {isZh ? 'WCAG 对比度校验矩阵' : 'Verified Contrast Audit'}
              </h3>
              <span className={css.subMeta}>brand-tokens.json v1.1.0</span>
            </div>
            <div className={css.contrastLedger}>
              {BRAND_CONTRAST_AUDIT.map(item => (
                <div key={`${item.fg}-${item.bg}`} className={css.contrastRow}>
                  <span
                    className={css.contrastChip}
                    style={{
                      color: item.fg,
                      backgroundColor: item.bg,
                    }}
                    aria-hidden="true">
                    Aa
                  </span>
                  <span className={css.specimenTitle}>
                    {isZh ? item.pairZh : item.pairEn}
                  </span>
                  <span className={css.contrastRatioText}>{item.ratio}</span>
                  <span className={css.wcagBadge}>{item.wcag}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 · Applications & Collateral */}
      <section id="applications" className={css.editorialSection}>
        <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
          <span className={css.chapterKicker}>
            05 · {isZh ? '应用' : 'Collateral'}
          </span>
          <h2 className={css.sectionTitle}>
            {isZh ? '应用延展' : 'Applications'}
          </h2>
          <p className={css.sectionLead}>
            {isZh
              ? '已定稿的容器图标、社交头像、OpenGraph 预览图、竖版海报与三联社媒套卡，点击即可获取高清原件。'
              : 'Finalized container icons, social avatars, OpenGraph previews, posters, and 3-card social templates.'}
          </p>
        </div>

        <div className={css.sectionBody}>
          <div className={css.subGroup}>
            <h3 className={css.subLabel}>
              {isZh
                ? '应用图标与社交头像（+7% 光学上提）'
                : 'App Icons & Social Avatars (+7% optical lift)'}
            </h3>
            <div className={css.containerRow}>
              {CONTAINER_ASSETS.map(asset => (
                <figure key={asset.id} className={css.containerFigure}>
                  <img
                    src={asset.svg}
                    alt={isZh ? asset.titleZh : asset.titleEn}
                    className={`${css.containerImg} ${
                      asset.shape === 'circle'
                        ? css.containerCircle
                        : css.containerSquare
                    }`}
                  />
                  <figcaption>
                    <div className={css.specimenTitle} style={{fontSize: 12.5}}>
                      {isZh ? asset.titleZh : asset.titleEn}
                    </div>
                    <div
                      className={css.variantLinks}
                      style={{gap: 10, marginTop: 4}}>
                      <a
                        href={asset.svg}
                        download={basename(asset.svg)}
                        className={css.compactLink}>
                        SVG
                      </a>
                      <a
                        href={asset.png}
                        download={basename(asset.png)}
                        className={`${css.compactLink} ${css.compactLinkMuted}`}>
                        512
                      </a>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className={css.subGroup}>
            <h3 className={css.subLabel}>
              {isZh ? '社交分享封面预览' : 'OpenGraph Previews'}
            </h3>
            <div className={css.ogSpread}>
              {COLLATERAL_ASSETS.slice(0, 2).map(item => (
                <figure key={item.id} className={css.plateFigure}>
                  <div
                    className={css.plateImgWrap}
                    style={{aspectRatio: item.aspect}}>
                    <img
                      src={item.src}
                      alt={isZh ? item.titleZh : item.titleEn}
                      loading="lazy"
                      className={css.plateImg}
                    />
                  </div>
                  <figcaption className={css.plateCaption}>
                    <div>
                      <div className={css.specimenTitle}>
                        {isZh ? item.titleZh : item.titleEn}
                      </div>
                      <div className={css.specimenNote}>{item.meta}</div>
                    </div>
                    <BrandDownloadButton
                      href={item.src}
                      download={item.filename}
                      label="PNG"
                    />
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className={css.subGroup}>
            <h3 className={css.subLabel}>
              {isZh ? '竖版海报与三联社媒套卡' : 'Posters & Social Cards'}
            </h3>
            <div className={css.posterSpread}>
              {COLLATERAL_ASSETS.slice(2).map(item => (
                <figure key={item.id} className={css.plateFigure}>
                  <div
                    className={css.plateImgWrap}
                    style={{aspectRatio: item.aspect}}>
                    <img
                      src={item.src}
                      alt={isZh ? item.titleZh : item.titleEn}
                      loading="lazy"
                      className={css.plateImg}
                    />
                  </div>
                  <figcaption className={css.plateCaption}>
                    <div className={css.specimenTitle} style={{fontSize: 12.5}}>
                      {isZh ? item.titleZh : item.titleEn}
                    </div>
                    <a
                      href={item.src}
                      download={item.filename}
                      className={`${css.compactLink} ${css.compactLinkMuted}`}>
                      PNG
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 06 · Character System */}
      <section id="avatar-ip" className={css.editorialSection}>
        <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
          <span className={css.chapterKicker}>
            06 · {isZh ? '角色' : 'Character'}
          </span>
          <h2 className={css.sectionTitle}>
            {isZh ? '形象与 3D 精灵' : 'Avatar & 3D Buddy'}
          </h2>
          <p className={css.sectionLead}>
            {isZh
              ? '对内产品界面采用五阶灰梅（G1–G5）无四肢微插画，自动响应当前明暗模式；对外传播采用 Blender Cycles 24fps 真 3D 角色。'
              : 'In-product UI uses limbless 5-step grayscale micro-illustrations following the global theme; social media uses 24fps 3D soft-vinyl stickers.'}
          </p>
          <div className={css.railActions}>
            <BrandDownloadButton
              href="/brand/3d/miyoo-logo-buddy.glb"
              download="miyoo-logo-buddy.glb"
              label="miyoo-logo-buddy.glb"
            />
          </div>
        </div>

        <div className={css.sectionBody}>
          <div className={css.characterSplit}>
            <div>
              <div className={css.avatarStage}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${avatarExpr}-${isDark ? 'dark' : 'light'}`}
                    initial={prefersReduced ? false : {opacity: 0, scale: 0.96}}
                    animate={{opacity: 1, scale: 1}}
                    exit={
                      prefersReduced ? undefined : {opacity: 0, scale: 0.96}
                    }
                    transition={{duration: 0.18, ease: [0.22, 1, 0.36, 1]}}>
                    <MiyooAvatar
                      expression={avatarExpr}
                      theme={isDark ? 'dark' : 'light'}
                      size={172}
                    />
                  </motion.div>
                </AnimatePresence>
                <div className={css.specimenTitle}>
                  {isZh
                    ? MIYOO_EXPRESSIONS[avatarExpr].labelZh
                    : MIYOO_EXPRESSIONS[avatarExpr].labelEn}
                </div>
                <div className={css.specimenNote}>
                  {isZh
                    ? MIYOO_EXPRESSIONS[avatarExpr].sceneZh
                    : MIYOO_EXPRESSIONS[avatarExpr].sceneEn}
                </div>
              </div>
              <div className={css.exprLinks}>
                {EXPRESSION_LIST.map(key => (
                  <Button
                    key={key}
                    variant={avatarExpr === key ? 'primary' : 'ghost'}
                    size="sm"
                    label={
                      isZh
                        ? MIYOO_EXPRESSIONS[key].labelZh
                        : MIYOO_EXPRESSIONS[key].labelEn
                    }
                    onClick={() => setAvatarExpr(key)}
                  />
                ))}
              </div>
            </div>

            <div className={css.stickersRow}>
              {STICKER_ITEMS.map(st => (
                <div key={st.file} className={css.stickerItem}>
                  <img
                    src={st.file}
                    alt={isZh ? st.zh : st.en}
                    width={96}
                    height={96}
                    loading="lazy"
                    className={css.stickerImg}
                  />
                  <span className={css.specimenTitle} style={{fontSize: 12.5}}>
                    {isZh ? st.zh : st.en}
                  </span>
                  <a
                    href={st.file}
                    download={st.name}
                    className={`${css.compactLink} ${css.compactLinkMuted}`}>
                    WebP
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className={css.illusStrip}>
            {PRODUCT_ILLUSTRATIONS.map(item => (
              <figure key={item.id} className={css.plateFigure}>
                <div className={css.illusStage}>
                  <img
                    src={isDark ? item.dark : item.light}
                    alt={isZh ? item.titleZh : item.titleEn}
                    loading="lazy"
                    className={css.illusImg}
                  />
                </div>
                <figcaption className={css.plateCaption}>
                  <span className={css.specimenTitle} style={{fontSize: 12.5}}>
                    {isZh ? item.titleZh : item.titleEn}
                  </span>
                  <span className={css.variantLinks} style={{gap: 10}}>
                    <a
                      href={item.light}
                      download={basename(item.light)}
                      className={css.compactLink}>
                      {isZh ? '浅色' : 'Light'}
                    </a>
                    <a
                      href={item.dark}
                      download={basename(item.dark)}
                      className={`${css.compactLink} ${css.compactLinkMuted}`}>
                      {isZh ? '深色' : 'Dark'}
                    </a>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 07 · Supergraphics */}
      <section id="supergraphics" className={css.editorialSection}>
        <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
          <span className={css.chapterKicker}>
            07 · {isZh ? '图形' : 'Motifs'}
          </span>
          <h2 className={css.sectionTitle}>
            {isZh ? 'oó 辅助图形' : 'oó Supergraphics'}
          </h2>
          <p className={css.sectionLead}>
            {isZh
              ? '主 Logo 保持独立不变；面向海报、演示文稿与社媒封面，提取双圆环与 40° 声标，严守单图一元素、零阴影。'
              : 'Core marks stay untouched. Distilled twin rings and 40° acute accents for covers and collateral — one motif per plate, zero shadows.'}
          </p>
        </div>

        <div className={css.sectionBody}>
          <div className={css.sgGrid}>
            {SUPERGRAPHIC_ITEMS.map(sg => (
              <figure key={sg.id} className={css.plateFigure}>
                <div
                  className={css.plateImgWrap}
                  style={{aspectRatio: '16 / 9'}}>
                  <img
                    src={sg.file}
                    alt={isZh ? sg.titleZh : sg.titleEn}
                    loading="lazy"
                    className={css.plateImg}
                  />
                </div>
                <figcaption className={css.plateCaption}>
                  <div>
                    <div className={css.specimenTitle}>
                      {isZh ? sg.titleZh : sg.titleEn}
                    </div>
                    <div className={css.specimenNote}>
                      {isZh ? sg.descZh : sg.descEn}
                    </div>
                  </div>
                  <BrandDownloadButton
                    href={sg.file}
                    download={sg.download}
                    label="SVG"
                  />
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 08 · MCP Access, Guidelines & Source Downloads */}
      <section id="access" className={css.editorialSection}>
        <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
          <span className={css.chapterKicker}>
            08 · {isZh ? '获取' : 'Access'}
          </span>
          <h2 className={css.sectionTitle}>
            {isZh ? 'MCP 调用与资源索引' : 'MCP & Downloads'}
          </h2>
          <p className={css.sectionLead}>
            {isZh
              ? '与组件和主题一样，品牌规范已接入 miyoo-design 文档索引（brand.doc.mjs），资产清单与只读 MCP 端点实时可查。'
              : 'Brand guidelines are indexed via brand.doc.mjs, alongside a live JSON manifest and read-only MCP endpoint.'}
          </p>
          <div className={css.railActions}>
            <BrandDownloadButton
              href="/brand/manifest.json"
              download="miyoo-brand-manifest.json"
              label="manifest.json"
            />
          </div>
        </div>

        <div className={css.sectionBody}>
          <div
            className={css.stanceGrid}
            style={{borderTop: 'none', paddingTop: 0}}>
            <div>
              <h3 className={css.stanceTitle}>
                {isZh ? '中英独立成套' : 'Independent lockups'}
              </h3>
              <p className={css.stanceDesc}>
                {isZh
                  ? '中文界面使用纯中文标识（如「米由设计」或「米由」），英文界面使用纯英文标识（如「MiYoó」），严禁混锁或把声标错标在 i 上。'
                  : 'Use ZH and EN lockups separately by locale; never stack both together or accent the letter "i".'}
              </p>
            </div>
            <div>
              <h3 className={css.stanceTitle}>
                {isZh ? '曲率分层' : 'Curvature hierarchy'}
              </h3>
              <p className={css.stanceDesc}>
                {isZh
                  ? '图形略圆润、字标利落专业、3D 精灵饱满亲和，三者不机械套用同一圆角。'
                  : 'Slightly rounded mark, crisp editorial wordmarks, fuller 3D buddy — no forced uniform radius.'}
              </p>
            </div>
            <div>
              <h3 className={css.stanceTitle}>
                {isZh ? '零阴影优先' : 'Zero-shadow discipline'}
              </h3>
              <p className={css.stanceDesc}>
                {isZh
                  ? '用纸面色阶、细线与留白建立秩序，克制使用单一品牌紫强调当前焦点。'
                  : 'Build hierarchy through tonal paper steps, hairlines, and whitespace with one restrained Iris accent.'}
              </p>
            </div>
          </div>

          <div className={css.subGroup}>
            <div className={css.plateCaption}>
              <h3 className={css.subLabel}>
                {isZh
                  ? '只读品牌 MCP（brand_list / brand_get）'
                  : 'Read-only Brand MCP (brand_list / brand_get)'}
              </h3>
              <Button
                variant="secondary"
                size="md"
                label={
                  copiedMcp
                    ? isZh
                      ? '已复制'
                      : 'Copied'
                    : isZh
                      ? '复制示例'
                      : 'Copy'
                }
                onClick={() =>
                  copyText(MCP_SNIPPET, () => {
                    setCopiedMcp(true);
                    window.setTimeout(() => setCopiedMcp(false), 1500);
                  })
                }
              />
            </div>
            <pre className={css.codeBlock}>
              <code>{MCP_SNIPPET}</code>
            </pre>
          </div>

          <div className={css.subGroup}>
            <h3 className={css.subLabel}>
              {isZh
                ? '母版、Favicon 与源文件清单'
                : 'Masters, Favicons & Source Files'}
            </h3>
            <div className={css.dlTable}>
              {flatDownloads.map(file => (
                <div key={file.href} className={css.dlRow}>
                  <span className={css.dlCat}>{file.category}</span>
                  <span className={css.dlFile}>{file.label}</span>
                  <span className={css.dlMeta}>{file.meta}</span>
                  <a
                    href={file.href}
                    download={basename(file.href)}
                    className={css.compactLink}>
                    {isZh ? '下载' : 'Download'}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
