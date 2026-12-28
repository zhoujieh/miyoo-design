// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * `#typography` chapter for `/brand` — Full-width Google Brand Resource Center
 * typography showcase. Strictly locale-isolated: Chinese mode renders only the
 * Source Han Sans CN v2.1 custom logotype plate; English mode renders only the
 * Plus Jakarta Sans v2.1 + SG-02 acute plate.
 * Zero external Google Fonts requests.
 */

import {Button} from '@astryxdesign/core/Button';
import {CheckCircleIcon, NoSymbolIcon} from '@heroicons/react/20/solid';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useLocale} from '../i18n/LocaleContext';
import {LiveTypeTester, type LiveTypePreset} from './LiveTypeTester';
import {
  BRAND_TYPE_SCALE,
  BRAND_TYPE_TRACKS,
  CJK_CONSTRUCTION_METRICS,
  WORDMARK_SPECIMENS_EN,
  WORDMARK_SPECIMENS_ZH,
  type BrandTypeScaleRow,
} from './brandAssets';
import css from './brandStudio.module.css';

export interface TypographyShowcaseProps {
  isDark: boolean;
}

export function TypographyShowcase({isDark}: TypographyShowcaseProps) {
  const {isZh} = useLocale();
  const prefersReduced = useReducedMotion();

  const [activeScaleRole, setActiveScaleRole] = useState<string | null>(null);
  const [preset, setPreset] = useState<LiveTypePreset | null>(null);
  const presetSeqRef = useRef(0);
  const [showAllMetrics, setShowAllMetrics] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const trackMap = useMemo(
    () => new Map(BRAND_TYPE_TRACKS.map(t => [t.id, t])),
    [],
  );

  const handleLoadScaleRow = useCallback(
    (row: BrandTypeScaleRow) => {
      presetSeqRef.current += 1;
      setActiveScaleRole(row.role);
      setPreset({
        seq: presetSeqRef.current,
        trackId: row.trackId,
        sizePx: row.sizePx,
        text: isZh ? row.sampleZh : row.sampleEn,
      });
    },
    [isZh],
  );

  const handleClearActiveRole = useCallback(() => {
    setActiveScaleRole(prev => (prev === null ? prev : null));
  }, []);

  const handleCopyToken = useCallback((token: string) => {
    const cssVar = `var(${token})`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(cssVar).catch(() => {});
    }
    setCopiedToken(token);
  }, []);

  useEffect(() => {
    if (!copiedToken) {
      return;
    }
    const timer = window.setTimeout(() => setCopiedToken(null), 1500);
    return () => window.clearTimeout(timer);
  }, [copiedToken]);

  const zhFullSrc = isDark
    ? WORDMARK_SPECIMENS_ZH[1].reverse
    : WORDMARK_SPECIMENS_ZH[1].plum;
  const enStudioSrc = isDark
    ? WORDMARK_SPECIMENS_EN[0].reverse
    : WORDMARK_SPECIMENS_EN[0].plum;
  const zhAlbumLockupSrc = isDark
    ? '/brand/kit/logos/lockup-zh-album-reverse.svg'
    : '/brand/kit/logos/lockup-zh-album-plum.svg';
  const enAlbumLockupSrc = isDark
    ? '/brand/kit/logos/lockup-en-album-reverse.svg'
    : '/brand/kit/logos/lockup-en-album-plum.svg';

  const zhHighlightMetrics = useMemo(
    () => [
      {label: '字重', value: 'w560'},
      {label: '轻修身', value: '0.95×'},
      {label: '紧字距', value: '-22u'},
      {label: '底突脚', value: '齐平'},
      {label: '后缀', value: 'Regular 400'},
    ],
    [],
  );

  const enHighlightMetrics = useMemo(
    () => [
      {label: 'Weight', value: 'Bold 700'},
      {label: 'oo Kern', value: '-24u'},
      {label: 'Suffix', value: 'Regular 400'},
      {label: 'Optical cy', value: '132.5u'},
      {label: 'Accent', value: 'SG-02 ó'},
    ],
    [],
  );

  return (
    <section id="typography" className={css.gallerySection}>
      <div className={css.sectionHeader}>
        <h2 className={css.sectionTitle}>
          {isZh ? '字体与排版' : 'Typography'}
        </h2>
        <div className={css.sectionHeaderActions}>
          <Button
            href="/brand/brand-tokens.css"
            variant="secondary"
            size="sm"
            label="tokens.css"
            {...({download: 'brand-tokens.css'} as Record<string, string>)}
          />
          <Button
            href="/brand/brand-tokens.json"
            variant="ghost"
            size="sm"
            label="tokens.json"
            {...({download: 'brand-tokens.json'} as Record<string, string>)}
          />
        </div>
      </div>

      {/* 1. Locale-Matched Custom Logotype Craft Plate (Single Full-Width) */}
      <div className={css.subGroup}>
        <div className={css.subHeaderRow}>
          <h3 className={css.subLabel}>
            {isZh
              ? '双阶双色定制字标（v2.1）'
              : 'Dual-Tone Logotype System (v2.1)'}
          </h3>
          <span className={css.subMeta}>
            {isZh ? '纯矢量轮廓交付' : 'Outlined vector paths'}
          </span>
        </div>

        {isZh ? (
          <article className={`${css.craftPlate} ${css.craftPlateFull}`}>
            <div className={css.craftPlateTop}>
              <h4 className={css.craftTitle}>思源黑体 CN · 定制字标（v2.1）</h4>
              <p className={css.craftDesc}>
                母品牌「米由」取 Medium 500 微提墨量至 ~560（锐利直角零圆角、
                0.95× 轻修身、-22u 紧字距），产品后缀降阶 Regular 400 +
                双色区隔（#5E5368 /
                #B8AEBF），全系削平封闭框突脚并齐平「米」字底基线。
              </p>
            </div>

            <div className={css.wordmarkSpecimenGrid}>
              {WORDMARK_SPECIMENS_ZH.map(item => (
                <div key={item.id} className={css.wordmarkSpecimenCard}>
                  <img
                    src={isDark ? item.reverse : item.plum}
                    alt={item.labelZh}
                    className={css.wordmarkSpecimenImg}
                  />
                  <div className={css.wordmarkSpecimenMeta}>
                    <span>{item.labelZh}</span>
                    <span className={css.monoInline}>{item.meta}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className={css.metricChipsRow}>
              {zhHighlightMetrics.map(m => (
                <span key={m.label} className={css.metricChip}>
                  <span className={css.metricChipLabel}>{m.label}</span>
                  <span className={css.metricChipValue}>{m.value}</span>
                </span>
              ))}
            </div>
          </article>
        ) : (
          <article className={`${css.craftPlate} ${css.craftPlateFull}`}>
            <div className={css.craftPlateTop}>
              <h4 className={css.craftTitle}>
                Plus Jakarta Sans Bold · Custom Logotype (v2.1)
              </h4>
              <p className={css.craftDesc}>
                Mother MiYoo uses Bold 700 (optical kern i-Y -12u / Y-o -30u /
                o-o -24u). Only standalone MiYoó (no graphic mark) carries the
                unified 40° parallelogram acute anchored to the hero optical oó
                mark; all lockups and suffixes including ToolHub use plain MiYoo
                plus Regular 400 dual-tone.
              </p>
            </div>

            <div className={css.wordmarkSpecimenGrid}>
              {WORDMARK_SPECIMENS_EN.map(item => (
                <div key={item.id} className={css.wordmarkSpecimenCard}>
                  <img
                    src={isDark ? item.reverse : item.plum}
                    alt={item.labelEn}
                    className={css.wordmarkSpecimenImg}
                  />
                  <div className={css.wordmarkSpecimenMeta}>
                    <span>{item.ruleEn}</span>
                    <span className={css.monoInline}>{item.meta}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className={css.metricChipsRow}>
              {enHighlightMetrics.map(m => (
                <span key={m.label} className={css.metricChip}>
                  <span className={css.metricChipLabel}>{m.label}</span>
                  <span className={css.metricChipValue}>{m.value}</span>
                </span>
              ))}
            </div>
          </article>
        )}

        <div className={css.craftFooter}>
          <Button
            variant="secondary"
            size="sm"
            label={
              showAllMetrics
                ? isZh
                  ? '收起 v2.1 定制参数'
                  : 'Hide v2.1 metrics'
                : isZh
                  ? '展开 v2.1 定制参数明细'
                  : 'Inspect v2.1 metrics'
            }
            onClick={() => setShowAllMetrics(prev => !prev)}
          />
        </div>

        {/* Expandable v2.1 Dual-Tone Parameter Ledger */}
        <AnimatePresence initial={false}>
          {showAllMetrics ? (
            <motion.div
              key="v21-metrics-ledger"
              initial={prefersReduced ? false : {opacity: 0, height: 0}}
              animate={{opacity: 1, height: 'auto'}}
              exit={prefersReduced ? undefined : {opacity: 0, height: 0}}
              transition={{duration: 0.28, ease: [0.22, 1, 0.36, 1]}}
              style={{overflow: 'hidden'}}>
              <div className={css.metricsLedger}>
                {CJK_CONSTRUCTION_METRICS.map(row => (
                  <div key={row.index} className={css.metricsLedgerRow}>
                    <span className={css.metricsIdx}>{row.index}</span>
                    <span className={css.metricsName}>
                      {isZh ? row.labelZh : row.labelEn}
                    </span>
                    <span className={css.metricsVal}>{row.value}</span>
                    <span className={css.metricsDetail}>
                      {isZh ? row.detailZh : row.detailEn}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* 2. Isolated Zero-Jitter Live Type Tester */}
      <div className={css.subGroup}>
        <div className={css.subHeaderRow}>
          <h3 className={css.subLabel}>
            {isZh ? '实时试排预览' : 'Live Type Tester'}
          </h3>
        </div>

        <LiveTypeTester
          isZh={isZh}
          preset={preset}
          onActiveChange={handleClearActiveRole}
        />
      </div>

      {/* 3. Four-Track Font Stacks (Full-Width 2x2 Gallery Grid) */}
      <div className={css.subGroup}>
        <div className={css.subHeaderRow}>
          <h3 className={css.subLabel}>
            {isZh ? '四轨字体栈定义' : 'Four-Track Font Stacks'}
          </h3>
          <span className={css.subMeta}>
            {isZh
              ? '本地系统优雅回退 · 零外部字体请求'
              : 'Local fallback stacks · Zero CDN requests'}
          </span>
        </div>

        <div className={css.stackGrid}>
          {BRAND_TYPE_TRACKS.map(track => {
            const isCopied = copiedToken === track.token;
            return (
              <div key={track.id} className={css.stackCard}>
                <div className={css.stackCardTop}>
                  <span
                    className={css.stackGlyph}
                    style={{
                      fontFamily: track.stack,
                      fontWeight: track.defaultWeight,
                    }}
                    aria-hidden="true">
                    {isZh ? track.glyphZh : track.glyphEn}
                  </span>
                  <div className={css.stackAction}>
                    <Button
                      variant="secondary"
                      size="sm"
                      label={
                        isCopied
                          ? isZh
                            ? '已复制'
                            : 'Copied'
                          : isZh
                            ? '复制变量'
                            : 'Copy var'
                      }
                      onClick={() => handleCopyToken(track.token)}
                    />
                  </div>
                </div>

                <div className={css.stackInfo}>
                  <div className={css.specimenTitle}>
                    {isZh ? track.nameZh : track.nameEn}
                  </div>
                  <div className={css.specimenNote}>
                    {isZh ? track.roleZh : track.roleEn}
                  </div>
                  <code className={css.stackCode}>{track.stack}</code>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Material 3 Style Type Scale Table (Full-Width) */}
      <div className={css.subGroup}>
        <div className={css.subHeaderRow}>
          <h3 className={css.subLabel}>
            {isZh ? '字阶标本' : 'Type Scale Specimens'}
          </h3>
        </div>

        <div className={css.scaleLedger}>
          {BRAND_TYPE_SCALE.map(row => {
            const track = trackMap.get(row.trackId);
            const isSelected = activeScaleRole === row.role;
            const minPreviewPx =
              row.previewPx > 18
                ? Math.max(18, Math.round(row.previewPx * 0.68))
                : row.previewPx;
            const fluidPreviewSize =
              row.previewPx > 18
                ? `clamp(${minPreviewPx}px, ${(row.previewPx / 10).toFixed(2)}vw, ${row.previewPx}px)`
                : `${row.previewPx}px`;
            return (
              <div
                key={row.role}
                className={`${css.scaleRow} ${
                  isSelected ? css.scaleRowActive : ''
                }`}>
                <div className={css.scaleRoleCol}>
                  <span className={css.scaleRoleName}>
                    {isZh ? row.roleZh : row.role}
                  </span>
                  <span className={css.scaleSpecs}>
                    {row.sizePx}px / {row.lineHeight} · w{row.weight} ·{' '}
                    {row.tracking}
                  </span>
                </div>

                <div className={css.scaleSampleCol}>
                  <div
                    className={css.scaleSampleText}
                    style={{
                      fontFamily: track?.stack,
                      fontSize: fluidPreviewSize,
                      lineHeight: row.lineHeight,
                      fontWeight: row.weight,
                      letterSpacing: row.tracking,
                    }}>
                    {isZh ? row.sampleZh : row.sampleEn}
                  </div>
                  <div className={css.scaleUsage}>
                    {isZh ? row.usageZh : row.usageEn}
                  </div>
                </div>

                <div className={css.scaleAction}>
                  <Button
                    variant={isSelected ? 'primary' : 'ghost'}
                    size="sm"
                    label={
                      isSelected
                        ? isZh
                          ? '已载入'
                          : 'Active'
                        : isZh
                          ? '试排'
                          : 'Try'
                    }
                    onClick={() => handleLoadScaleRow(row)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Typography Do / Don't Comparison */}
      <div className={css.subGroup}>
        <div className={css.subHeaderRow}>
          <h3 className={css.subLabel}>
            {isZh ? '排版正误对照' : 'Typography Do / Don’t'}
          </h3>
        </div>

        <div className={css.doDontGrid}>
          <figure className={css.doDontCard}>
            <div className={css.doDontStage}>
              <img
                src={isZh ? zhFullSrc : enStudioSrc}
                alt={isZh ? '官方纯矢量轮廓 SVG 字标' : 'Official outlined SVG'}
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
                  ? '统一使用轮廓化官方 SVG 字标，确保跨平台字形与微喇倒角零偏差。'
                  : 'Always place official outlined SVG wordmarks for consistent glyph curves everywhere.'}
              </p>
            </figcaption>
          </figure>

          <figure className={css.doDontCard}>
            <div className={css.doDontStage}>
              <span className={css.fakeWordmark} aria-hidden="true">
                {isZh ? '米由设计' : 'MiYoó'}
              </span>
            </div>
            <figcaption className={css.doDontCaption}>
              <span className={`${css.verdictBadge} ${css.verdictDont}`}>
                <NoSymbolIcon width={15} height={15} aria-hidden="true" />
                <span>{isZh ? '禁止' : 'Don’t'}</span>
              </span>
              <p className={css.doDontText}>
                {isZh
                  ? '严禁用系统字体直接拼打冒充品牌字标，或擅自拉伸字宽与字距。'
                  : 'Never re-type the brand wordmark with a system font or distort its tracking.'}
              </p>
            </figcaption>
          </figure>

          <figure className={css.doDontCard}>
            <div className={css.doDontStage}>
              <img
                src={isZh ? zhAlbumLockupSrc : enAlbumLockupSrc}
                alt={
                  isZh
                    ? '米由相册独立中文标识'
                    : 'MiYoo Album standalone English lockup'
                }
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
                  ? '按当前语言独立使用纯中文或纯英文标识，保持视觉节奏纯粹清晰。'
                  : 'Render pure Chinese or pure English lockups separately according to locale.'}
              </p>
            </figcaption>
          </figure>

          <figure className={css.doDontCard}>
            <div className={css.doDontStage}>
              <span className={css.mixedLockupBad} aria-hidden="true">
                {isZh ? '米由相册 · MiYoo Album' : 'MiYoo Album · 米由相册'}
              </span>
            </div>
            <figcaption className={css.doDontCaption}>
              <span className={`${css.verdictBadge} ${css.verdictDont}`}>
                <NoSymbolIcon width={15} height={15} aria-hidden="true" />
                <span>{isZh ? '禁止' : 'Don’t'}</span>
              </span>
              <p className={css.doDontText}>
                {isZh
                  ? '严禁在同一标题、组合标或按钮中将中英文产品名混排拼锁。'
                  : 'Never combine Chinese and English product names inside one lockup or heading.'}
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
