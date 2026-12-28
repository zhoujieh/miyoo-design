// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * `/brand` — MiYoo Brand Resource Center & Open Asset Library (miyoox.com/brand).
 * Full-width Google Brand Resource Center gallery layout anchored strictly to
 * MiYoo Warm Paper (#F7F3EE) / Obsidian Plum (#0B090F) / single Iris accent.
 * Zero left narrow rail, zero chapter numbers/kickers/side-rail blurbs,
 * zero drop shadows, nesting <= 1, zero external Google Fonts, sticky scroll-spy
 * chapter bar, live typography tester, and programmatic MCP/manifest access.
 */

import {Button} from '@astryxdesign/core/Button';
import {CheckCircleIcon, NoSymbolIcon} from '@heroicons/react/20/solid';
import {springSnappy} from '@zhoujieh/miyoo-design/motion';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useCallback, useMemo, useState} from 'react';
import {BrandVideoSlot} from '../components/BrandVideoSlot';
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
  size = 'sm',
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
  const prefersReduced = useReducedMotion();

  const [logoTab, setLogoTab] = useState<LogoCategory>('horizontal');
  const [opticalLifted, setOpticalLifted] = useState(true);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [avatarExpr, setAvatarExpr] = useState<MiyooExpression>('idle');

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

  const activeLocale = isZh ? 'zh' : 'en';
  const visibleLogos = LOGO_LIBRARY.filter(
    item =>
      item.category === logoTab &&
      (item.locale === 'all' || item.locale === activeLocale),
  );
  const flatDownloads = DOWNLOAD_INDEX_GROUPS.flatMap(group =>
    group.items
      .filter(
        item =>
          !item.locale || item.locale === 'all' || item.locale === activeLocale,
      )
      .map(item => ({
        ...item,
        category: isZh ? group.titleZh : group.titleEn,
      })),
  );

  const primaryHorizLockup = isZh
    ? {
        src: isDark
          ? '/brand/kit/logos/lockup-zh-compact-reverse.svg'
          : '/brand/kit/logos/lockup-zh-compact-plum.svg',
        alt: '母品牌横排（米由）',
        title: '母品牌横排（米由）',
        note: '思源黑体 ~560 · 0.67H',
        plumHref: '/brand/kit/logos/lockup-zh-compact-plum.svg',
        reverseHref: '/brand/kit/logos/lockup-zh-compact-reverse.svg',
      }
    : {
        src: isDark
          ? '/brand/kit/logos/lockup-en-horizontal-reverse.svg'
          : '/brand/kit/logos/lockup-en-horizontal-plum.svg',
        alt: 'MiYoo Primary Horizontal Lockup',
        title: 'Master Horizontal (MiYoo)',
        note: 'Plus Jakarta Sans Bold · Single-accent rule',
        plumHref: '/brand/kit/logos/lockup-en-horizontal-plum.svg',
        reverseHref: '/brand/kit/logos/lockup-en-horizontal-reverse.svg',
      };

  const primaryVertLockup = isZh
    ? {
        src: isDark
          ? '/brand/kit/logos/lockup-zh-vertical-reverse.svg'
          : '/brand/kit/logos/lockup-zh-vertical-plum.svg',
        alt: '母品牌竖排（米由）',
        title: '母品牌竖排（米由）',
        note: '上图形下文字 · 0.25H 净空',
        plumHref: '/brand/kit/logos/lockup-zh-vertical-plum.svg',
        reverseHref: '/brand/kit/logos/lockup-zh-vertical-reverse.svg',
      }
    : {
        src: isDark
          ? '/brand/kit/logos/lockup-en-vertical-reverse.svg'
          : '/brand/kit/logos/lockup-en-vertical-plum.svg',
        alt: 'MiYoo Vertical Lockup',
        title: 'Master Vertical (MiYoo)',
        note: 'Stacked mark · 0.25H clearspace',
        plumHref: '/brand/kit/logos/lockup-en-vertical-plum.svg',
        reverseHref: '/brand/kit/logos/lockup-en-vertical-reverse.svg',
      };

  const activeOgAsset = COLLATERAL_ASSETS.find(
    item => (item.id === 'og-zh' && isZh) || (item.id === 'og-en' && !isZh),
  );

  return (
    <div className={css.pageWrap}>
      {/* Top Cinema Brand Film Slot (#2: brand-page-film) */}
      <div className={css.videoHeroWrap}>
        <BrandVideoSlot config={BRAND_VIDEO_SLOTS['brand-page-film']} eager />
      </div>

      {/* Full-Width Google Brand Resource Center Masthead */}
      <header className={css.masthead}>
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

        <p className={css.heroLead}>
          {isZh
            ? '米由母品牌视觉识别、字体排版、色彩系统与开放资产库'
            : 'MiYoo master brand identity, typography, color system, and open assets.'}
        </p>
      </header>

      {/* Brand Origin & Story */}
      <section id="story" className={css.gallerySection}>
        <div className={css.sectionHeader}>
          <div>
            <h2 className={css.sectionTitle}>
              {isZh ? '品牌背景与故事' : 'Origin & Positioning'}
            </h2>
            <p className={css.sectionLead}>
              {isZh
                ? '从细微日常生发秩序，让「我」与「你」更顺手地相连'
                : 'From quiet craft to shared order — built for me and you.'}
            </p>
          </div>
        </div>

        <div className={css.originGalleryGrid}>
          <article className={css.originCard}>
            <span className={css.originGlyph}>
              {isZh ? '米由' : 'Me & You'}
            </span>
            <p className={css.originText}>
              {isZh
                ? '「米」是日常细微颗粒，「由」是秩序与生发；读音里藏着「我与你」——无论创作者与 AI 协作，还是家人与日常工具，好产品都在两方之间搭一座顺手的桥'
                : 'Sounding like "Me & You", MiYoo brings tiny everyday details into calm order — bridging creators with AI tools, and family routines with quiet software.'}
            </p>
          </article>

          <article className={css.originCard}>
            <span className={css.originGlyph}>oo</span>
            <p className={css.originText}>
              {isZh
                ? '并排相连的两颗圆点，代表独立的「我」与「你」同频流动，不吞并彼此，撑起理性、克制、可延展的视觉识别骨架'
                : 'Two side-by-side dots in one capsule represent an independent "me" and "you" moving in sync — anchoring a disciplined, extensible mark.'}
            </p>
          </article>

          <article className={css.originCard}>
            <span className={css.originGlyph}>40°</span>
            <p className={css.originText}>
              {isZh
                ? '取自「由（yóu）」的第二声上扬韵律，落在右侧 o 偏上方并向右上扬起，让理性系统留有一点带温度的呼应感'
                : 'A 40° rising-tone accent anchored upper-right above the trailing "o" in MiYoó — a quiet nod of warmth inside a precise system.'}
            </p>
          </article>
        </div>

        <div className={css.stanceGrid}>
          <div>
            <h3 className={css.stanceTitle}>
              {isZh ? '独立设计品牌' : 'Independent practice'}
            </h3>
            <p className={css.stanceDesc}>
              {isZh
                ? '并非单一组件库或吉祥物项目，而是覆盖视觉识别、数字产品体验与设计系统的长期载体'
                : 'More than a component library or mascot — an ongoing practice spanning identity, UI craft, and systems.'}
            </p>
          </div>
          <div>
            <h3 className={css.stanceTitle}>
              {isZh ? '专业而有趣' : 'Disciplined yet warm'}
            </h3>
            <p className={css.stanceDesc}>
              {isZh
                ? '图形标与字标承担理性、稳定的正式识别；灰阶微插画与 3D 精灵承担亲和、情绪与状态表达'
                : 'Marks and wordmarks stay crisp and dependable; UI illustrations and 3D buddies carry warmth and feedback.'}
            </p>
          </div>
          <div>
            <h3 className={css.stanceTitle}>
              {isZh ? '与业务主题解耦' : 'Decoupled from products'}
            </h3>
            <p className={css.stanceDesc}>
              {isZh
                ? '米由相册、米由设计与米由妙记（暖陶橙 #B95B20）各自保留独立的产品定位与界面语义色，不因共用米由设计系统而强行同色'
                : 'MiYoo Album, MiYoo Canvas, and MiYoo Memo (warm terracotta #B95B20) keep their own product identities and semantic palettes while sharing MiYoo Design System.'}
            </p>
          </div>
        </div>
      </section>

      {/* Marks, Wordmarks & Optical Lift */}
      <section id="marks" className={css.gallerySection}>
        <div className={css.sectionHeader}>
          <h2 className={css.sectionTitle}>
            {isZh ? '标识与字标' : 'Marks & Wordmarks'}
          </h2>
        </div>

        {/* Core 3 Oversized Master-Brand Specimen Plates */}
        <div className={css.primaryMarksStrip}>
          <figure className={css.specimenTile}>
            <div className={css.specimenStage}>
              <span
                aria-label={isZh ? '米由图形母版' : 'MiYoo Graphic Mark'}
                className="miyoo-brand-mark"
                style={{height: 82}}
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
              <img
                src={primaryHorizLockup.src}
                alt={primaryHorizLockup.alt}
                className={css.primarySpecimenImg}
              />
            </div>
            <figcaption className={css.specimenCaption}>
              <div>
                <div className={css.specimenTitle}>
                  {primaryHorizLockup.title}
                </div>
                <div className={css.specimenNote}>
                  {primaryHorizLockup.note}
                </div>
              </div>
              <div className={css.variantLinks}>
                <a
                  href={primaryHorizLockup.plumHref}
                  download={basename(primaryHorizLockup.plumHref)}
                  className={css.compactLink}>
                  {isZh ? '梅墨' : 'Plum'}
                </a>
                <a
                  href={primaryHorizLockup.reverseHref}
                  download={basename(primaryHorizLockup.reverseHref)}
                  className={`${css.compactLink} ${css.compactLinkMuted}`}>
                  {isZh ? '反白' : 'White'}
                </a>
              </div>
            </figcaption>
          </figure>

          <figure className={css.specimenTile}>
            <div className={css.specimenStage}>
              <img
                src={primaryVertLockup.src}
                alt={primaryVertLockup.alt}
                className={css.primarySpecimenImg}
                style={{maxHeight: 112, width: 'auto'}}
              />
            </div>
            <figcaption className={css.specimenCaption}>
              <div>
                <div className={css.specimenTitle}>
                  {primaryVertLockup.title}
                </div>
                <div className={css.specimenNote}>{primaryVertLockup.note}</div>
              </div>
              <div className={css.variantLinks}>
                <a
                  href={primaryVertLockup.plumHref}
                  download={basename(primaryVertLockup.plumHref)}
                  className={css.compactLink}>
                  {isZh ? '梅墨' : 'Plum'}
                </a>
                <a
                  href={primaryVertLockup.reverseHref}
                  download={basename(primaryVertLockup.reverseHref)}
                  className={`${css.compactLink} ${css.compactLinkMuted}`}>
                  {isZh ? '反白' : 'White'}
                </a>
              </div>
            </figcaption>
          </figure>
        </div>

        {/* Full-Width Logo Resource Card Gallery */}
        <div className={css.tabSection}>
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
              initial={prefersReduced ? false : {opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={prefersReduced ? undefined : {opacity: 0, y: -4}}
              transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
              className={css.variantGalleryGrid}>
              {visibleLogos.map(item => {
                const previewSrc =
                  isDark && item.reverse ? item.reverse : item.plum;
                const isVertical = item.category === 'vertical';
                return (
                  <article key={item.id} className={css.variantCard}>
                    <div
                      className={`${css.variantPreview} ${
                        isVertical ? css.variantPreviewVertical : ''
                      }`}>
                      <img
                        src={previewSrc}
                        alt={isZh ? item.titleZh : item.titleEn}
                        className={`${css.variantPreviewImg} ${
                          isVertical ? css.variantPreviewImgVertical : ''
                        }`}
                      />
                    </div>
                    <div className={css.variantCardFooter}>
                      <div className={css.variantCardMeta}>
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
                  </article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Sub-brand Architecture (1-row minimal Google gallery) */}
        <div className={css.subbrandStrip}>
          <div className={css.subbrandHeader}>
            <h3 className={css.stanceTitle} style={{fontSize: 18, margin: 0}}>
              {isZh ? '母子品牌同框' : 'Sub-brand Architecture'}
            </h3>
            <p className={css.stanceDesc} style={{maxWidth: '64ch'}}>
              {isZh
                ? '共享 40° 声标笔触与官方双阶字标，图形与主题色按产品定位独立演进'
                : 'Shared 40° acute geometry and dual-tone wordmarks; marks and palettes evolve independently per product.'}
            </p>
          </div>
          <div className={css.subbrandGrid}>
            <figure className={css.subbrandCard}>
              <div className={css.subbrandStage}>
                <img
                  src={primaryHorizLockup.src}
                  alt={isZh ? '米由母品牌横排' : 'MiYoo Master Brand'}
                  className={css.subbrandImg}
                />
              </div>
              <figcaption className={css.subbrandCaption}>
                <div>
                  <div className={css.specimenTitle}>
                    {isZh ? '母品牌 · 米由' : 'Master · MiYoo'}
                  </div>
                  <div className={css.specimenNote}>
                    {isZh ? '双孔胶囊 · 鸢尾紫' : 'Twin-dot capsule · Iris'}
                  </div>
                </div>
                <span className={css.subbrandSwatch}>
                  <i
                    className={css.subbrandDot}
                    style={{backgroundColor: isDark ? '#B091E2' : '#764FD1'}}
                    aria-hidden="true"
                  />
                  {isDark ? '#B091E2' : '#764FD1'}
                </span>
              </figcaption>
            </figure>

            <figure className={css.subbrandCard}>
              <div className={css.subbrandStage}>
                <img
                  src={
                    isZh
                      ? isDark
                        ? '/brand/kit/logos/subbrands/memo/lockup-zh-reverse.svg'
                        : '/brand/kit/logos/subbrands/memo/lockup-zh.svg'
                      : isDark
                        ? '/brand/kit/logos/subbrands/memo/lockup-en-reverse.svg'
                        : '/brand/kit/logos/subbrands/memo/lockup-en.svg'
                  }
                  alt={isZh ? '米由妙记子品牌横排' : 'MiYoo Memo Sub-brand'}
                  className={css.subbrandImg}
                />
              </div>
              <figcaption className={css.subbrandCaption}>
                <div>
                  <div className={css.specimenTitle}>
                    {isZh ? '子品牌 · 米由妙记' : 'Sub-brand · MiYoo Memo'}
                  </div>
                  <div className={css.specimenNote}>
                    {isZh ? '聊天气泡 · 暖陶橙' : 'Chat bubble · Terracotta'}
                  </div>
                </div>
                <span className={css.subbrandSwatch}>
                  <i
                    className={css.subbrandDot}
                    style={{backgroundColor: isDark ? '#D97A42' : '#B95B20'}}
                    aria-hidden="true"
                  />
                  {isDark ? '#D97A42' : '#B95B20'}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* +7% Optical Lift Diagram */}
        <div className={css.opticalRow}>
          <div>
            <h3 className={css.stanceTitle} style={{fontSize: 18}}>
              {isZh
                ? '封闭容器光学准则 · +7% 上提'
                : 'Enclosed Container Rule · +7% Lift'}
            </h3>
            <p className={css.stanceDesc} style={{maxWidth: '54ch'}}>
              {isZh
                ? '图形标 94.15% 的墨色质量集中在下方 70% 的胶囊主体。进入 App Icon、圆形头像或 Favicon 时，必须整体上提容器高度的 +7%，以消除右上悬浮声标带来的下坠感'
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
                  animate={{y: opticalLifted ? -7.2 : 0}}
                  transition={prefersReduced ? {duration: 0} : springSnappy}
                  className="miyoo-brand-mark"
                  style={{height: 54, display: 'block'}}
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
                    y: opticalLifted ? -7.2 : 0,
                    x: opticalLifted ? -0.7 : 0,
                  }}
                  transition={prefersReduced ? {duration: 0} : springSnappy}
                  className="miyoo-brand-mark"
                  style={{height: 52, display: 'block'}}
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
                  <CheckCircleIcon width={15} height={15} aria-hidden="true" />
                  <span>{isZh ? '正确' : 'Do'}</span>
                </span>
                <p className={css.doDontText}>
                  {isZh
                    ? '独立英文文字标（无图形标时）保留 40° 声标 MiYoó；凡与图形标同行或带产品后缀一律用无声标 MiYoo'
                    : 'Keep the 40° acute strictly on the standalone MiYoó wordmark (no graphic mark); always use plain MiYoo alongside the mark or product suffixes.'}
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
                    ? '禁止图形标 + MiYoó 双声标重复，也严禁把声标错标在字母 i 上'
                    : 'Never pair the graphic mark with MiYoó (double-accent clash), and never place the acute accent over the letter "i".'}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Typography & Live Type Tester */}
      <TypographyShowcase isDark={isDark} />

      {/* Color System */}
      <section id="colors" className={css.gallerySection}>
        <div className={css.sectionHeader}>
          <h2 className={css.sectionTitle}>
            {isZh ? '色彩系统' : 'Color System'}
          </h2>
          <div className={css.sectionHeaderActions}>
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

        {/* Full-Width Tonal Ramps */}
        <div className={css.rampList}>
          {BRAND_COLOR_RAMPS.map(ramp => (
            <div key={ramp.id} className={css.rampBlock}>
              <div className={css.subHeaderRow}>
                <h3 className={css.subLabel}>
                  {isZh ? ramp.titleZh : ramp.titleEn}
                </h3>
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
                      <span>{isCopied ? '✓' : s.hex}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Full-Width Core Swatch Gallery */}
        <div className={css.subGroup}>
          <h3 className={css.subLabel}>
            {isZh ? '核心语义色板' : 'Core Brand Swatches'}
          </h3>
          <div className={css.colorSwatchGrid}>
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

        {/* Full-Width 2-Column Verified WCAG Contrast Audit */}
        <div className={css.subGroup}>
          <div className={css.subHeaderRow}>
            <h3 className={css.subLabel}>
              {isZh ? 'WCAG 对比度校验矩阵' : 'Verified Contrast Audit'}
            </h3>
            <span className={css.subMeta}>brand-tokens.json v1.1.0</span>
          </div>
          <div className={css.contrastGrid}>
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
      </section>

      {/* Applications & Collateral */}
      <section id="applications" className={css.gallerySection}>
        <div className={css.sectionHeader}>
          <h2 className={css.sectionTitle}>
            {isZh ? '应用延展' : 'Applications'}
          </h2>
        </div>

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
                  <div className={css.specimenTitle} style={{fontSize: 13}}>
                    {isZh ? asset.titleZh : asset.titleEn}
                  </div>
                  <div
                    className={css.variantLinks}
                    style={{gap: 10, marginTop: 6}}>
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
            {isZh ? '社交分享封面预览' : 'OpenGraph Preview'}
          </h3>
          {activeOgAsset ? (
            <div className={css.ogSpreadSingle}>
              <figure key={activeOgAsset.id} className={css.plateFigure}>
                <div
                  className={css.plateImgWrap}
                  style={{aspectRatio: activeOgAsset.aspect}}>
                  <img
                    src={activeOgAsset.src}
                    alt={isZh ? activeOgAsset.titleZh : activeOgAsset.titleEn}
                    loading="lazy"
                    className={css.plateImg}
                  />
                </div>
                <figcaption className={css.plateCaption}>
                  <div>
                    <div className={css.specimenTitle}>
                      {isZh ? activeOgAsset.titleZh : activeOgAsset.titleEn}
                    </div>
                    <div className={css.specimenNote}>{activeOgAsset.meta}</div>
                  </div>
                  <BrandDownloadButton
                    href={activeOgAsset.src}
                    download={activeOgAsset.filename}
                    label="PNG"
                  />
                </figcaption>
              </figure>
            </div>
          ) : null}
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
                  <div className={css.specimenTitle} style={{fontSize: 13}}>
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
      </section>

      {/* Character System */}
      <section id="avatar-ip" className={css.gallerySection}>
        <div className={css.sectionHeader}>
          <h2 className={css.sectionTitle}>
            {isZh ? '形象与 3D 精灵' : 'Avatar & 3D Buddy'}
          </h2>
          <div className={css.sectionHeaderActions}>
            <BrandDownloadButton
              href="/brand/3d/miyoo-logo-buddy.glb"
              download="miyoo-logo-buddy.glb"
              label="miyoo-logo-buddy.glb"
            />
          </div>
        </div>

        <div className={css.characterSplit}>
          <div>
            <div className={css.avatarStage}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${avatarExpr}-${isDark ? 'dark' : 'light'}`}
                  initial={prefersReduced ? false : {opacity: 0, scale: 0.96}}
                  animate={{opacity: 1, scale: 1}}
                  exit={prefersReduced ? undefined : {opacity: 0, scale: 0.96}}
                  transition={{duration: 0.18, ease: [0.22, 1, 0.36, 1]}}>
                  <MiyooAvatar
                    expression={avatarExpr}
                    theme={isDark ? 'dark' : 'light'}
                    size={184}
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
                  width={108}
                  height={108}
                  loading="lazy"
                  className={css.stickerImg}
                />
                <span className={css.specimenTitle} style={{fontSize: 13}}>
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
                <span className={css.specimenTitle} style={{fontSize: 13}}>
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
      </section>

      {/* Supergraphics */}
      <section id="supergraphics" className={css.gallerySection}>
        <div className={css.sectionHeader}>
          <h2 className={css.sectionTitle}>
            {isZh ? 'oó 辅助图形' : 'oó Supergraphics'}
          </h2>
        </div>

        <div className={css.sgGrid}>
          {SUPERGRAPHIC_ITEMS.map(sg => (
            <figure key={sg.id} className={css.plateFigure}>
              <div className={css.plateImgWrap} style={{aspectRatio: '16 / 9'}}>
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
      </section>

      {/* MCP Access, Guidelines & Source Downloads */}
      <section id="access" className={css.gallerySection}>
        <div className={css.sectionHeader}>
          <h2 className={css.sectionTitle}>
            {isZh ? 'MCP 调用与资源索引' : 'MCP & Downloads'}
          </h2>
          <div className={css.sectionHeaderActions}>
            <BrandDownloadButton
              href="/brand/manifest.json"
              download="miyoo-brand-manifest.json"
              label="manifest.json"
            />
          </div>
        </div>

        <div
          className={css.stanceGrid}
          style={{borderTop: 'none', paddingTop: 0}}>
          <div>
            <h3 className={css.stanceTitle}>
              {isZh ? '中英独立成套' : 'Independent lockups'}
            </h3>
            <p className={css.stanceDesc}>
              {isZh
                ? '中文界面使用纯中文标识（如「米由设计」或「米由」），英文界面使用纯英文标识（如「MiYoó」），严禁混锁或把声标错标在 i 上'
                : 'Use ZH and EN lockups separately by locale; never stack both together or accent the letter "i".'}
            </p>
          </div>
          <div>
            <h3 className={css.stanceTitle}>
              {isZh ? '曲率分层' : 'Curvature hierarchy'}
            </h3>
            <p className={css.stanceDesc}>
              {isZh
                ? '图形略圆润、字标利落专业、3D 精灵饱满亲和，三者不机械套用同一圆角'
                : 'Slightly rounded mark, crisp editorial wordmarks, fuller 3D buddy — no forced uniform radius.'}
            </p>
          </div>
          <div>
            <h3 className={css.stanceTitle}>
              {isZh ? '零阴影优先' : 'Zero-shadow discipline'}
            </h3>
            <p className={css.stanceDesc}>
              {isZh
                ? '用纸面色阶、细线与留白建立秩序，克制使用单一品牌紫强调当前焦点'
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
              size="sm"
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
      </section>
    </div>
  );
}
