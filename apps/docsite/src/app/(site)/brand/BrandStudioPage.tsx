// Copyright (c) MiYoo.

'use client';

/**
 * Standalone `/brand` column — MiYoo Brand Visual Identity & Asset Studio.
 *
 * Isolates full brand foundations, C1 custom logotypes, +7% container optical
 * calibration, Iris Balanced WCAG tokens, in-product grayscale spring
 * `MiyooAvatar`, and external Blender Cycles 24fps 3D `Logo Buddy` stickers
 * out of the product homepage while keeping everything interactive & downloadable.
 */

import React, {useCallback, useState} from 'react';
import {useLocale} from '../../../components/LocaleProvider';
import {useThemeMode} from '../../providers';
import {MiyooAvatar} from '../../../components/MiyooAvatar';
import {
  MIYOO_EXPRESSIONS,
  type MiyooExpression,
} from '../../../components/miyooAvatarPresets';
import {BlurRevealText, motion} from '../../../lib/motionRuntime';
import css from './brandStudio.module.css';

interface BrandSwatch {
  nameZh: string;
  nameEn: string;
  token: string;
  hex: string;
  textHex: string;
  contrastLabel: string;
}

const BRAND_SWATCHES: readonly BrandSwatch[] = [
  {
    nameZh: '灵动鸢尾紫 · 主色',
    nameEn: 'Iris Primary',
    token: '--miyoo-iris-primary',
    hex: '#764FD1',
    textHex: '#FFFFFF',
    contrastLabel: 'AA 5.56:1 on White',
  },
  {
    nameZh: '柔雾鸢尾 · 浅调',
    nameEn: 'Iris Soft',
    token: '--miyoo-iris-soft',
    hex: '#B091E2',
    textHex: '#221C26',
    contrastLabel: 'AAA 7.42:1 on Dark Plum',
  },
  {
    nameZh: '深邃鸢尾 · 正文强调',
    nameEn: 'Iris Deep Text',
    token: '--miyoo-iris-deep',
    hex: '#522E9E',
    textHex: '#FFFFFF',
    contrastLabel: 'AAA 8.91:1 on Paper',
  },
  {
    nameZh: '暖宣纸白 · 浅色基底',
    nameEn: 'Warm Paper',
    token: '--miyoo-bg-paper',
    hex: '#F7F3EE',
    textHex: '#302833',
    contrastLabel: 'AAA 12.6:1 with Plum Ink',
  },
  {
    nameZh: '柔焦灰梅 · 色阶容器',
    nameEn: 'Tonal Muted',
    token: '--miyoo-surface-tonal',
    hex: '#ECE6DF',
    textHex: '#302833',
    contrastLabel: 'AAA 11.2:1 with Plum Ink',
  },
  {
    nameZh: '深梅墨黑 · 主文字色',
    nameEn: 'Plum Ink',
    token: '--miyoo-ink-primary',
    hex: '#302833',
    textHex: '#F7F3EE',
    contrastLabel: 'AAA 12.6:1 Primary Ink',
  },
  {
    nameZh: '曜石暗梅 · 深色基底',
    nameEn: 'Obsidian Plum',
    token: '--miyoo-bg-obsidian',
    hex: '#110E15',
    textHex: '#F7F3EE',
    contrastLabel: 'AAA 16.4:1 Dark Base',
  },
  {
    nameZh: '夜梅容器 · 深色层叠',
    nameEn: 'Night Plum Surface',
    token: '--miyoo-surface-night',
    hex: '#1C1722',
    textHex: '#F7F3EE',
    contrastLabel: 'AAA 14.3:1 Dark Surface',
  },
];

const STICKER_ITEMS = [
  {
    file: '/brand/stickers/logo-buddy-01-ok.webp',
    zh: '01 · 收到 OK',
    en: '01 · OK',
  },
  {
    file: '/brand/stickers/logo-buddy-02-idea.webp',
    zh: '02 · 灵感闪现',
    en: '02 · Idea',
  },
  {
    file: '/brand/stickers/logo-buddy-03-focus.webp',
    zh: '03 · 专注打磨',
    en: '03 · Focus',
  },
  {
    file: '/brand/stickers/logo-buddy-04-ship.webp',
    zh: '04 · 顺利发版',
    en: '04 · Ship',
  },
  {
    file: '/brand/stickers/logo-buddy-05-thanks.webp',
    zh: '05 · 感谢支持',
    en: '05 · Thanks',
  },
  {
    file: '/brand/stickers/logo-buddy-06-thinking.webp',
    zh: '06 · 深度思考',
    en: '06 · Thinking',
  },
  {
    file: '/brand/stickers/logo-buddy-07-dizzy.webp',
    zh: '07 · 头晕过载',
    en: '07 · Dizzy',
  },
  {
    file: '/brand/stickers/logo-buddy-08-recharge.webp',
    zh: '08 · 满电续航',
    en: '08 · Recharge',
  },
] as const;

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

export function BrandStudioPage() {
  const {locale} = useLocale();
  const {mode} = useThemeMode();
  const isZh = locale === 'zh-CN';

  const [logoSurfaceDark, setLogoSurfaceDark] = useState(false);
  const [opticalLifted, setOpticalLifted] = useState(true);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [avatarExpr, setAvatarExpr] = useState<MiyooExpression>('idle');
  const [avatarDark, setAvatarDark] = useState(mode === 'dark');

  const copySwatch = useCallback((hex: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setTimeout(() => {
      setCopiedHex(curr => (curr === hex ? null : curr));
    }, 1600);
  }, []);

  const logoBg = logoSurfaceDark ? '#191420' : '#FFFFFF';
  const logoInk = logoSurfaceDark ? '#F7F3EE' : '#302833';

  return (
    <div className={css.pageWrap}>
      {/* Hero Header */}
      <header className={css.heroBanner}>
        <div className={css.topRightNotchBadge}>
          <span className={css.irisDot} aria-hidden="true" />
          <span>
            {isZh
              ? '品牌视觉规范 v1.0 · 定稿'
              : 'Brand VI System v1.0 · Finalized'}
          </span>
        </div>

        <span className={css.eyebrowPill}>
          <span className={css.irisDot} aria-hidden="true" />
          {isZh
            ? '米由设计 · 独立品牌视觉体系'
            : 'MiYoo · Brand Visual Identity'}
        </span>

        <h1 className={css.heroTitle}>
          <BlurRevealText
            lead={isZh ? '专业而克制的识别，' : 'Rational precision in marks,'}
            emphasis={isZh ? '温润而灵动的表达。' : 'warm character in motion.'}
            emphasisClassName={css.heroEmphasis}
          />
        </h1>

        <p className={css.heroLead}>
          {isZh
            ? '米由设计（MiYoo）是独立设计品牌与设计系统资产载体。母品牌主色（灵动鸢尾紫）与旗下微柚相册（miyooTheme）、MiYoo UX Canvas（canvasTheme）的业务界面主题相互独立，不强行合并或替换各自产品语义。'
            : 'MiYoo is an independent design brand and design-system studio. Mother-brand identity (Iris Balanced) stays cleanly decoupled from product UI themes like MiYoo Album (miyooTheme) and MiYoo UX Canvas (canvasTheme).'}
        </p>

        <nav
          className={css.quickAnchorBar}
          aria-label={isZh ? '品牌栏目快速跳转' : 'Brand studio sections'}>
          <a href="#assets" className={css.anchorPill}>
            {isZh ? '01 标识与字标' : '01 Marks & Logotypes'}
          </a>
          <a href="#colors" className={css.anchorPill}>
            {isZh ? '02 母品牌色盘' : '02 Color Tokens'}
          </a>
          <a href="#dual-track" className={css.anchorPill}>
            {isZh ? '03 内外双轨形象' : '03 Dual-Track IP & Avatar'}
          </a>
          <a href="#guardrails" className={css.anchorPill}>
            {isZh ? '04 视觉红线' : '04 Guardrails'}
          </a>
        </nav>
      </header>

      {/* 01. Graphic Mark, C1 Logotypes & +7% Optical Lift */}
      <section id="assets" className={css.sectionBlock}>
        <div className={css.sectionTopBar}>
          <div>
            <h2 className={css.sectionTitle}>
              {isZh
                ? '01 · 图形母版、定制字标与光学重心校准'
                : '01 · Graphic Mark, C1 Logotypes & Optical Lift'}
            </h2>
            <p className={css.sectionDesc}>
              {isZh
                ? '中英文分别建立独立组合标（严禁中英并排混锁）：中文沿用定制 C1 雕版骨力人文体，英文全面定稿为 Plus Jakarta Sans Bold (700) 几何无衬线体（-0.05em 字距），全部以零字体依赖的纯矢量轮廓交付。'
                : 'Chinese and English lockups stand independently (never locked together): English logotypes are set in Plus Jakarta Sans Bold (700, -0.05em tracking) while Chinese stays custom C1 humanist, all delivered as pure zero-font-dependency SVG paths.'}
            </p>
          </div>

          <div className={css.segmentedBar}>
            {[
              {dark: false, label: isZh ? '浅色衬底' : 'Paper Light'},
              {dark: true, label: isZh ? '深色反白' : 'Obsidian Dark'},
            ].map(opt => (
              <button
                key={String(opt.dark)}
                type="button"
                onClick={() => setLogoSurfaceDark(opt.dark)}
                className={`${css.segBtn} ${logoSurfaceDark === opt.dark ? css.segBtnActive : ''}`}>
                {logoSurfaceDark === opt.dark ? (
                  <motion.span
                    layoutId="brand-logo-bg-pill"
                    className={css.segPillBg}
                  />
                ) : null}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className={css.logoThreeGrid}>
          {/* Graphic Mark */}
          <article className={css.tonalCard}>
            <div
              className={css.logoCanvas}
              style={{backgroundColor: logoBg, color: logoInk}}>
              <span
                aria-label={isZh ? '米由图形母版' : 'MiYoo Graphic Mark'}
                className="miyoo-brand-mark"
                style={{width: 68, height: 68}}
              />
            </div>
            <div className={css.cardMetaRow}>
              <div>
                <div style={{fontWeight: 600, fontSize: 15}}>
                  {isZh ? '图形母版 · 3 层语义' : 'Graphic Mark Master'}
                </div>
                <div
                  style={{fontSize: 12.5, color: 'var(--miyoo-ink-secondary)'}}>
                  {isZh
                    ? '倾斜双孔胶囊 + 右上 -44.6° 二声调短撇'
                    : 'Dual-viewport capsule + -44.6° tone slash'}
                </div>
              </div>
              <a
                href="/miyoo-mark.svg"
                download="miyoo-mark.svg"
                className={css.downloadLink}>
                SVG ↓
              </a>
            </div>
          </article>

          {/* ZH Lockup */}
          <article className={css.tonalCard}>
            <div
              className={css.logoCanvas}
              style={{backgroundColor: logoBg, color: logoInk}}>
              <span
                aria-label="米由设计 中文组合标"
                className="miyoo-brand-lockup miyoo-brand-lockup-zh"
                style={{width: 210, height: 44}}
              />
            </div>
            <div className={css.cardMetaRow}>
              <div>
                <div style={{fontWeight: 600, fontSize: 15}}>
                  {isZh
                    ? '中文横排组合 · 米由设计'
                    : 'Chinese Horizontal Lockup'}
                </div>
                <div
                  style={{fontSize: 12.5, color: 'var(--miyoo-ink-secondary)'}}>
                  {isZh
                    ? 'C1 雕版骨力人文体 · 0.67H 均衡中宫'
                    : 'Custom C1 humanist CJK · 0.67H ratio'}
                </div>
              </div>
              <a
                href="/miyoo-lockup-zh.svg"
                download="miyoo-lockup-zh.svg"
                className={css.downloadLink}>
                SVG ↓
              </a>
            </div>
          </article>

          {/* EN Lockup */}
          <article className={css.tonalCard}>
            <div
              className={css.logoCanvas}
              style={{backgroundColor: logoBg, color: logoInk}}>
              <span
                aria-label="MiYoó English Lockup"
                className="miyoo-brand-lockup miyoo-brand-lockup-en"
                style={{width: 200, height: 44}}
              />
            </div>
            <div className={css.cardMetaRow}>
              <div>
                <div style={{fontWeight: 600, fontSize: 15}}>
                  {isZh ? '英文横排组合 · MiYoó' : 'English Horizontal Lockup'}
                </div>
                <div
                  style={{fontSize: 12.5, color: 'var(--miyoo-ink-secondary)'}}>
                  {isZh
                    ? 'Plus Jakarta Sans Bold (700) · -0.05em 几何无衬线轮廓'
                    : 'Plus Jakarta Sans Bold (700) · -0.05em geometric outline'}
                </div>
              </div>
              <a
                href="/miyoo-lockup-en.svg"
                download="miyoo-lockup-en.svg"
                className={css.downloadLink}>
                SVG ↓
              </a>
            </div>
          </article>
        </div>

        {/* +7% Container Optical Lift Interactive Comparator */}
        <div className={css.opticalCompareCard}>
          <div className={css.opticalCopyPad}>
            <span className={css.eyebrowPill} style={{marginBottom: 10}}>
              {isZh
                ? '封闭容器光学准则 · +7% 上提'
                : 'Enclosed Container Rule · +7% Lift'}
            </span>
            <h3 style={{margin: '0 0 8px', fontSize: 19, fontWeight: 600}}>
              {isZh
                ? '消除右上悬浮声标带来的几何居中下坠感'
                : 'Compensating for the floating tone slash in enclosed icons'}
            </h3>
            <p
              style={{
                margin: '0 0 16px',
                fontSize: 14,
                lineHeight: 1.6,
                color: 'var(--miyoo-ink-secondary)',
              }}>
              {isZh
                ? '图形标 94.15% 的墨色质量集中在下方 70% 的胶囊主体。进入 App Icon、圆形头像或 Favicon 底板时，必须整体上提容器高度的 +7%，严禁按外框机械居中。'
                : '94.15% of ink mass sits in the lower 70% capsule body. Inside App Icons, avatars, or favicons, lift the whole mark by +7% of container height instead of bounding-box centering.'}
            </p>
            <div
              className={css.segmentedBar}
              style={{background: 'var(--miyoo-surface-elevated)'}}>
              {[
                {
                  lifted: true,
                  label: isZh
                    ? '定稿 +7% 光学上提'
                    : '+7% Optical Lift (Approved)',
                },
                {
                  lifted: false,
                  label: isZh
                    ? '0% 机械居中（禁止）'
                    : '0% Geometric Center (Avoid)',
                },
              ].map(item => (
                <button
                  key={String(item.lifted)}
                  type="button"
                  onClick={() => setOpticalLifted(item.lifted)}
                  className={`${css.segBtn} ${opticalLifted === item.lifted ? css.segBtnActive : ''}`}>
                  {opticalLifted === item.lifted ? (
                    <motion.span
                      layoutId="optical-lift-pill"
                      className={css.segPillBg}
                      style={{background: 'var(--miyoo-surface-tonal)'}}
                    />
                  ) : null}
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className={css.containerIconsStage}>
            <div className={css.appIconBox}>
              <motion.span
                animate={{y: opticalLifted ? -6.2 : 0}}
                transition={{type: 'spring', stiffness: 260, damping: 24}}
                className="miyoo-brand-mark"
                style={{width: 50, height: 50, display: 'block'}}
              />
            </div>
            <div className={css.avatarCircleBox}>
              <motion.span
                animate={{
                  y: opticalLifted ? -6.2 : 0,
                  x: opticalLifted ? -0.7 : 0,
                }}
                transition={{type: 'spring', stiffness: 260, damping: 24}}
                className="miyoo-brand-mark"
                style={{width: 48, height: 48, display: 'block'}}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02. Iris Balanced & Neutral Plum Color Palette */}
      <section id="colors" className={css.sectionBlock}>
        <div className={css.sectionTopBar}>
          <div>
            <h2 className={css.sectionTitle}>
              {isZh
                ? '02 · 灵动鸢尾紫与暖纸暗梅色阶（点击复制）'
                : '02 · Iris Balanced & Neutral Plum Ramp (Click to Copy)'}
            </h2>
            <p className={css.sectionDesc}>
              {isZh
                ? '点击任一色卡即可复制 HEX 色值；全系通过 WCAG AA/AAA 正文对比度校验。'
                : 'Click any swatch to copy its HEX code; every pair passes WCAG AA/AAA contrast verification.'}
            </p>
          </div>

          <div style={{display: 'flex', gap: 8}}>
            <a
              href="/brand/brand-tokens.css"
              download="brand-tokens.css"
              className={css.downloadLink}>
              brand-tokens.css ↓
            </a>
            <a
              href="/brand/brand-tokens.json"
              download="brand-tokens.json"
              className={css.downloadLink}>
              brand-tokens.json ↓
            </a>
          </div>
        </div>

        <div className={css.swatchesGrid}>
          {BRAND_SWATCHES.map(sw => {
            const isCopied = copiedHex === sw.hex;
            return (
              <button
                key={sw.token}
                type="button"
                onClick={() => copySwatch(sw.hex)}
                className={css.swatchCardBtn}
                style={{
                  backgroundColor: sw.hex,
                  color: sw.textHex,
                  boxShadow: 'inset 0 0 0 1px rgba(128, 120, 140, 0.14)',
                }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    width: '100%',
                    fontSize: 13.5,
                    fontWeight: 600,
                  }}>
                  <span>{isZh ? sw.nameZh : sw.nameEn}</span>
                  <span
                    style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: 12,
                    }}>
                    {isCopied ? (isZh ? '已复制 ✓' : 'Copied ✓') : sw.hex}
                  </span>
                </div>

                <div style={{width: '100%'}}>
                  <div
                    style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: 11.5,
                      opacity: 0.84,
                    }}>
                    {sw.token}
                  </div>
                  <div style={{fontSize: 11, opacity: 0.72, marginTop: 2}}>
                    {sw.contrastLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 03. Dual-Track Illustration & 3D IP Lab */}
      <section id="dual-track" className={css.sectionBlock}>
        <div>
          <h2 className={css.sectionTitle}>
            {isZh
              ? '03 · 对内平面灰阶头像 vs. 对外真 3D 胶囊精灵'
              : '03 · In-Product Grayscale Avatar vs. External 24fps 3D IP'}
          </h2>
          <p className={css.sectionDesc}>
            {isZh
              ? '对内工具界面采用无四肢、五阶灰梅（G1–G5）、默认非循环的弹簧微插画，零色彩噪音；对外社媒传播采用 Blender Cycles 24fps 真 3D 软胶角色。'
              : 'In-product UI uses limbless 5-step grayscale spring micro-illustrations (non-looping by default, zero color noise); external social media uses Blender Cycles 24fps 3D soft-vinyl characters.'}
          </p>
        </div>

        <div className={css.dualTrackGrid}>
          {/* Left: In-Product Grayscale Spring Avatar Playground */}
          <div className={css.tonalCard}>
            <div className={css.cardMetaRow}>
              <div>
                <span className={css.eyebrowPill}>
                  {isZh
                    ? '对内产品 UI 轨道 · MiyooAvatar'
                    : 'In-Product UI · MiyooAvatar'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAvatarDark(d => !d)}
                className={css.exprChip}>
                {avatarDark
                  ? isZh
                    ? '暗梅 G1–G5 ☀'
                    : 'Dark G1–G5 ☀'
                  : isZh
                    ? '暖灰 G1–G5 ☾'
                    : 'Light G1–G5 ☾'}
              </button>
            </div>

            <div
              className={css.avatarLabStage}
              style={{
                backgroundColor: avatarDark ? '#221C26' : '#FAF8F5',
                color: avatarDark ? '#EAE4DC' : '#3D3342',
              }}>
              <MiyooAvatar
                expression={avatarExpr}
                theme={avatarDark ? 'dark' : 'light'}
                size={180}
              />
              <div style={{fontSize: 13.5, fontWeight: 600}}>
                {isZh
                  ? MIYOO_EXPRESSIONS[avatarExpr].labelZh
                  : MIYOO_EXPRESSIONS[avatarExpr].labelEn}
              </div>
              <div style={{fontSize: 12, opacity: 0.72}}>
                {isZh
                  ? MIYOO_EXPRESSIONS[avatarExpr].sceneZh
                  : MIYOO_EXPRESSIONS[avatarExpr].sceneEn}
              </div>
            </div>

            <div className={css.exprChipGrid}>
              {EXPRESSION_LIST.map(key => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAvatarExpr(key)}
                  className={`${css.exprChip} ${avatarExpr === key ? css.exprChipActive : ''}`}>
                  {isZh
                    ? MIYOO_EXPRESSIONS[key].labelZh
                    : MIYOO_EXPRESSIONS[key].labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Right: External Blender Cycles 24fps 3D Stickers */}
          <div className={css.tonalCard}>
            <div className={css.cardMetaRow}>
              <span className={css.eyebrowPill}>
                {isZh
                  ? '对外品牌传播轨道 · Blender 24fps 真 3D 表情包'
                  : 'External Social · Blender Cycles 24fps 3D Stickers'}
              </span>
              <a
                href="/brand/3d/miyoo-logo-buddy.glb"
                download="miyoo-logo-buddy.glb"
                className={css.downloadLink}>
                3D .GLB ↓
              </a>
            </div>

            <div className={css.stickersGrid}>
              {STICKER_ITEMS.map(st => (
                <div key={st.file} className={css.stickerCell}>
                  <img
                    src={st.file}
                    alt={isZh ? st.zh : st.en}
                    width={96}
                    height={96}
                    loading="lazy"
                    className={css.stickerImg}
                  />
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--miyoo-ink-secondary)',
                    }}>
                    {isZh ? st.zh : st.en}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04. Concise Brand Guardrails */}
      <section id="guardrails" className={css.sectionBlock}>
        <h2 className={css.sectionTitle}>
          {isZh ? '04 · 核心视觉红线速查' : '04 · Core Identity Guardrails'}
        </h2>
        <div className={css.guardrailGrid}>
          <div className={css.guardrailCard}>
            <div style={{fontWeight: 600, fontSize: 15.5}}>
              {isZh
                ? '1. 中英字标独立成套，不混锁'
                : '1. Separate ZH & EN Lockups'}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: 13.5,
                lineHeight: 1.6,
                color: 'var(--miyoo-ink-secondary)',
              }}>
              {isZh
                ? '中文界面使用「图形 + 米由设计」，英文界面使用「图形 + MiYoó」，不做中英并排叠排标准标；严禁把声调错标在字母 i 上。'
                : 'Use Chinese and English lockups independently by locale—never stack ZH + EN into one composite mark or place the tone mark on "i".'}
            </p>
          </div>

          <div className={css.guardrailCard}>
            <div style={{fontWeight: 600, fontSize: 15.5}}>
              {isZh
                ? '2. 曲率分层，拒绝幼态泡泡字'
                : '2. Layered Curvature Hierarchy'}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: 13.5,
                lineHeight: 1.6,
                color: 'var(--miyoo-ink-secondary)',
              }}>
              {isZh
                ? '图形可略圆润，字标必须保持利落骨力与工作室专业度，对外 3D 角色可更饱满亲和，三者不机械套用同一圆角。'
                : 'Graphic mark stays gently rounded, typography stays crisp and editorial, and 3D mascot carries soft volume without forcing one radius.'}
            </p>
          </div>

          <div className={css.guardrailCard}>
            <div style={{fontWeight: 600, fontSize: 15.5}}>
              {isZh
                ? '3. 母品牌与业务主题色彩解耦'
                : '3. Decoupled Product Themes'}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: 13.5,
                lineHeight: 1.6,
                color: 'var(--miyoo-ink-secondary)',
              }}>
              {isZh
                ? '灵动鸢尾紫（#764FD1）仅服务于米由母品牌官网与传播物料；微柚相册与 UX Canvas 保持各自独立的产品界面语义色。'
                : 'Iris Balanced (#764FD1) serves MiYoo brand touchpoints while MiYoo Album and UX Canvas preserve their own product theme tokens.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
