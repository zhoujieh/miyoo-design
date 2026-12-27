// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * `#typography` chapter for `/brand` — Typography & Construction Monograph.
 * Zero external Google Fonts requests; all font stacks, wordmarks, and C1 master
 * metrics derive verbatim from `brand-tokens.json` and
 * `brand/logos/TYPOGRAPHY-CONSTRUCTION-SPEC.md`.
 */

import {Button} from '@astryxdesign/core/Button';
import {CheckCircleIcon, NoSymbolIcon} from '@heroicons/react/20/solid';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {useLocale} from '../i18n/LocaleContext';
import {
  BRAND_TYPE_SCALE,
  BRAND_TYPE_TRACKS,
  CJK_CONSTRUCTION_METRICS,
  WORDMARK_SPECIMENS_EN,
  WORDMARK_SPECIMENS_ZH,
  type BrandTypeScaleRow,
  type BrandTypeTrackId,
} from './brandAssets';
import css from './brandStudio.module.css';

const DEFAULT_SAMPLE_ZH =
  '专业而克制的识别，温润而灵动的表达。\n米由设计系统与产品矩阵 · 2026';
const DEFAULT_SAMPLE_EN =
  'Rational in marks, warm in character.\nMiYoo Design System & Products · 2026';

export interface TypographyShowcaseProps {
  isDark: boolean;
}

export function TypographyShowcase({isDark}: TypographyShowcaseProps) {
  const {isZh} = useLocale();
  const prefersReduced = useReducedMotion();

  const [activeTrackId, setActiveTrackId] =
    useState<BrandTypeTrackId>('display');
  const [sampleSize, setSampleSize] = useState<number>(
    BRAND_TYPE_TRACKS[0].defaultSize,
  );
  const [customText, setCustomText] = useState<string | null>(null);
  const [activeScaleRole, setActiveScaleRole] = useState<string | null>(null);
  const [showAllMetrics, setShowAllMetrics] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const testerStageRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const defaultSample = isZh ? DEFAULT_SAMPLE_ZH : DEFAULT_SAMPLE_EN;
  const sampleText = customText ?? defaultSample;

  const activeTrack = useMemo(
    () =>
      BRAND_TYPE_TRACKS.find(t => t.id === activeTrackId) ??
      BRAND_TYPE_TRACKS[0],
    [activeTrackId],
  );

  const trackMap = useMemo(
    () => new Map(BRAND_TYPE_TRACKS.map(t => [t.id, t])),
    [],
  );

  // Auto-size the live specimen textarea so wrapped lines are never clipped at any viewport width.
  useLayoutEffect(() => {
    const syncHeight = () => {
      const el = textareaRef.current;
      if (!el) {
        return;
      }
      el.style.height = 'auto';
      el.style.height = `${Math.max(132, el.scrollHeight)}px`;
    };
    syncHeight();
    window.addEventListener('resize', syncHeight, {passive: true});
    return () => window.removeEventListener('resize', syncHeight);
  }, [sampleText, sampleSize, activeTrackId, isZh]);

  const handleSelectTrack = useCallback((trackId: BrandTypeTrackId) => {
    setActiveTrackId(trackId);
    setActiveScaleRole(null);
    const next = BRAND_TYPE_TRACKS.find(t => t.id === trackId);
    if (next) {
      setSampleSize(next.defaultSize);
    }
  }, []);

  const handleLoadScaleRow = useCallback(
    (row: BrandTypeScaleRow) => {
      setActiveScaleRole(row.role);
      setActiveTrackId(row.trackId);
      setSampleSize(Math.min(64, Math.max(12, row.sizePx)));
      setCustomText(isZh ? row.sampleZh : row.sampleEn);
      const stage = testerStageRef.current;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        if (rect.top < 140 || rect.bottom > window.innerHeight - 24) {
          stage.scrollIntoView({
            behavior: prefersReduced ? 'auto' : 'smooth',
            block: 'center',
          });
        }
      }
    },
    [isZh, prefersReduced],
  );

  const handleClearTester = useCallback(() => {
    setCustomText('');
    setActiveScaleRole(null);
    textareaRef.current?.focus();
  }, []);

  const handleResetTester = useCallback(() => {
    setCustomText(null);
    setActiveScaleRole(null);
    setSampleSize(activeTrack.defaultSize);
  }, [activeTrack.defaultSize]);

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

  const isTesterModified =
    customText !== null || sampleSize !== activeTrack.defaultSize;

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

  const highlightMetrics = useMemo(
    () => [
      {label: isZh ? '笔重比' : 'Ratio', value: '1:1.80'},
      {label: isZh ? '微喇收腰' : 'Waist', value: '±4.2u'},
      {label: isZh ? '斜切柱头' : 'Stem cap', value: '-4.6°'},
      {label: isZh ? '顿肩' : 'Shoulder', value: '8°'},
      {label: isZh ? '柱脚' : 'Feet', value: '+38u'},
    ],
    [isZh],
  );

  return (
    <section id="typography" className={css.editorialSection}>
      <div className={`${css.sectionRail} ${css.sectionRailSticky}`}>
        <span className={css.chapterKicker}>03 · {isZh ? '排版' : 'Type'}</span>
        <h2 className={css.sectionTitle}>
          {isZh ? '字体与排版' : 'Typography'}
        </h2>
        <p className={css.sectionLead}>
          {isZh
            ? '品牌字标采用定制纯矢量轮廓，界面正文与代码遵循四轨本地字体栈；全部参数与仓内设计令牌保持一致，零外部字体请求。'
            : 'Custom outlined logotypes paired with four local system font stacks. Every value stays synced with brand tokens, with zero external font requests.'}
        </p>
        <div className={css.railActions}>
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

      <div className={css.sectionBody}>
        {/* 1. Dual Custom Logotype Craft Plates */}
        <div className={css.subGroup}>
          <div className={css.subHeaderRow}>
            <h3 className={css.subLabel}>
              {isZh ? '双层定制字标工艺' : 'Custom Logotype Construction'}
            </h3>
            <span className={css.subMeta}>
              {isZh ? '100% 纯矢量轮廓交付' : '100% outlined vector paths'}
            </span>
          </div>

          <div className={css.typeCraftGrid}>
            {/* CJK C1 Craft Plate */}
            <article className={css.craftPlate}>
              <div className={css.craftPlateTop}>
                <div>
                  <h4 className={css.craftTitle}>
                    {isZh
                      ? '中文字标 · C1 雕版骨力人文体'
                      : 'Chinese · C1 Carved Humanist'}
                  </h4>
                  <p className={css.craftDesc}>
                    {isZh
                      ? '第一层：GF 0011-2009 国标骨架（思源黑体简体 Bold 1000 UPM）→ 第二层：C1 八项母尺精雕（910 × 910 网格）。'
                      : 'Layer 1: GF 0011-2009 skeleton (Source Han Sans SC Bold 1000 UPM) → Layer 2: 8 rigid C1 master metrics on a 910 × 910 grid.'}
                  </p>
                </div>
              </div>

              <div className={css.wordmarkSpecimenStack}>
                {WORDMARK_SPECIMENS_ZH.map(item => (
                  <div key={item.id} className={css.wordmarkSpecimenRow}>
                    <img
                      src={isDark ? item.reverse : item.plum}
                      alt={isZh ? item.labelZh : item.labelEn}
                      className={css.wordmarkSpecimenImg}
                    />
                    <div className={css.wordmarkSpecimenMeta}>
                      <span>{isZh ? item.labelZh : item.labelEn}</span>
                      <span className={css.monoInline}>{item.meta}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className={css.metricChipsRow}>
                {highlightMetrics.map(m => (
                  <span key={m.label} className={css.metricChip}>
                    <span className={css.metricChipLabel}>{m.label}</span>
                    <span className={css.metricChipValue}>{m.value}</span>
                  </span>
                ))}
              </div>

              <div className={css.craftFooter}>
                <Button
                  variant="secondary"
                  size="sm"
                  label={
                    showAllMetrics
                      ? isZh
                        ? '收起 C1 八项母尺'
                        : 'Hide 8 C1 metrics'
                      : isZh
                        ? '展开 C1 八项母尺明细'
                        : 'Inspect all 8 C1 metrics'
                  }
                  onClick={() => setShowAllMetrics(prev => !prev)}
                />
              </div>
            </article>

            {/* Latin Plus Jakarta Sans Craft Plate */}
            <article className={css.craftPlate}>
              <div className={css.craftPlateTop}>
                <div>
                  <h4 className={css.craftTitle}>
                    {isZh
                      ? '英文字标 · Plus Jakarta Sans Bold (700)'
                      : 'English · Plus Jakarta Sans Bold (700)'}
                  </h4>
                  <p className={css.craftDesc}>
                    {isZh
                      ? '独立字标紧缩字距 -0.05em，遵循声标唯一性纪律：仅母品牌视觉字标带尾音 ó，严禁标在 i 上，所有产品与系统组合一律无声标。'
                      : 'Tight -0.05em tracking (-0.045em on product suffixes). Strict accent uniqueness: only standalone MiYoó carries ó — never on "i", never on product lockups.'}
                  </p>
                </div>
              </div>

              <div className={css.wordmarkSpecimenStack}>
                {WORDMARK_SPECIMENS_EN.map(item => (
                  <div key={item.id} className={css.wordmarkSpecimenRow}>
                    <img
                      src={isDark ? item.reverse : item.plum}
                      alt={isZh ? item.labelZh : item.labelEn}
                      className={css.wordmarkSpecimenImg}
                    />
                    <div className={css.wordmarkSpecimenMeta}>
                      <span>{isZh ? item.ruleZh : item.ruleEn}</span>
                      <span className={css.monoInline}>{item.meta}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className={css.metricChipsRow}>
                <span className={css.metricChip}>
                  <span className={css.metricChipLabel}>
                    {isZh ? '独立字距' : 'Tracking'}
                  </span>
                  <span className={css.metricChipValue}>-0.05em</span>
                </span>
                <span className={css.metricChip}>
                  <span className={css.metricChipLabel}>
                    {isZh ? '后缀字距' : 'Suffix'}
                  </span>
                  <span className={css.metricChipValue}>-0.045em</span>
                </span>
                <span className={css.metricChip}>
                  <span className={css.metricChipLabel}>
                    {isZh ? '光学中线' : 'Optical cy'}
                  </span>
                  <span className={css.metricChipValue}>132.5u</span>
                </span>
                <span className={css.metricChip}>
                  <span className={css.metricChipLabel}>
                    {isZh ? '声标规则' : 'Accent'}
                  </span>
                  <span className={css.metricChipValue}>
                    {isZh ? '仅尾音 ó' : 'Trailing ó only'}
                  </span>
                </span>
              </div>
            </article>
          </div>

          {/* Expandable 8-row C1 Master Parameter Ledger */}
          <AnimatePresence initial={false}>
            {showAllMetrics ? (
              <motion.div
                key="c1-metrics-ledger"
                initial={prefersReduced ? false : {opacity: 0, height: 0}}
                animate={{opacity: 1, height: 'auto'}}
                exit={prefersReduced ? undefined : {opacity: 0, height: 0}}
                transition={{duration: 0.28, ease: [0.22, 1, 0.36, 1]}}
                style={{overflow: 'hidden'}}>
                <div className={css.metricsLedger}>
                  {CJK_CONSTRUCTION_METRICS.map(row => (
                    <div key={row.index} className={css.metricsLedgerRow}>
                      <span className={css.metricsIndex}>{row.index}</span>
                      <span className={css.metricsLabel}>
                        {isZh ? row.labelZh : row.labelEn}
                      </span>
                      <span className={css.metricsValue}>{row.value}</span>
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

        {/* 2. Interactive Live Type Tester */}
        <div className={css.subGroup}>
          <div className={css.subHeaderRow}>
            <h3 className={css.subLabel}>
              {isZh ? '实时试排预览' : 'Live Type Tester'}
            </h3>
            <span className={css.subMeta}>
              {isZh
                ? '直接编辑文字，实时切换四轨字体栈与字号'
                : 'Type any text to inspect stack, weight, tracking, and rhythm'}
            </span>
          </div>

          <div ref={testerStageRef} className={css.typeTesterStage}>
            <div className={css.typeTesterControls}>
              <div
                className={css.typeTesterTabs}
                role="tablist"
                aria-label={isZh ? '字体栈轨道' : 'Font stack tracks'}>
                {BRAND_TYPE_TRACKS.map(track => {
                  const active = track.id === activeTrackId;
                  return (
                    <Button
                      key={track.id}
                      role="tab"
                      aria-selected={active}
                      variant={active ? 'primary' : 'ghost'}
                      size="sm"
                      label={isZh ? track.shortZh : track.nameEn}
                      onClick={() => handleSelectTrack(track.id)}
                    />
                  );
                })}
              </div>

              <div className={css.sliderGroup}>
                <label
                  htmlFor="brand-type-size-slider"
                  className={css.sliderLabel}>
                  {isZh ? '字号' : 'Size'}
                </label>
                <input
                  id="brand-type-size-slider"
                  type="range"
                  min={12}
                  max={64}
                  step={1}
                  value={sampleSize}
                  onChange={event => {
                    setActiveScaleRole(null);
                    setSampleSize(Number(event.target.value));
                  }}
                  className={css.rangeSlider}
                />
                <span className={css.sliderReadout}>{sampleSize}px</span>
                {sampleText.length > 0 ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    label={isZh ? '清空' : 'Clear'}
                    onClick={handleClearTester}
                  />
                ) : null}
                {isTesterModified ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    label={isZh ? '重置' : 'Reset'}
                    onClick={handleResetTester}
                  />
                ) : null}
              </div>
            </div>

            <textarea
              ref={textareaRef}
              aria-label={isZh ? '实时试排输入区' : 'Live type tester input'}
              placeholder={
                isZh
                  ? '在此输入任意中英文文案试排…'
                  : 'Type any specimen copy here…'
              }
              className={css.typeTesterInput}
              rows={2}
              spellCheck={false}
              value={sampleText}
              onChange={event => {
                setActiveScaleRole(null);
                setCustomText(event.target.value);
              }}
              style={{
                fontFamily: activeTrack.stack,
                fontSize: `${sampleSize}px`,
                lineHeight: activeTrack.defaultLineHeight,
                fontWeight: activeTrack.defaultWeight,
                letterSpacing: activeTrack.defaultTracking,
              }}
            />

            <div className={css.typeTesterFooter}>
              <span className={css.monoInline}>{activeTrack.token}</span>
              <span className={css.typeTesterMeta}>
                {activeTrack.primaryFamily} · w{activeTrack.defaultWeight} · lh{' '}
                {activeTrack.defaultLineHeight} · ls{' '}
                {activeTrack.defaultTracking}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Four-Track Font Stacks Ledger */}
        <div className={css.subGroup}>
          <div className={css.subHeaderRow}>
            <h3 className={css.subLabel}>
              {isZh ? '四轨字体栈定义' : 'Four-Track Font Stacks'}
            </h3>
            <span className={css.subMeta}>
              {isZh
                ? '本地系统优雅回退 · 零 CDN 依赖'
                : 'Local fallback stacks'}
            </span>
          </div>

          <div className={css.stackLedger}>
            {BRAND_TYPE_TRACKS.map(track => {
              const isCopied = copiedToken === track.token;
              return (
                <div key={track.id} className={css.stackRow}>
                  <span
                    className={css.stackGlyph}
                    style={{
                      fontFamily: track.stack,
                      fontWeight: track.defaultWeight,
                    }}
                    aria-hidden="true">
                    {isZh ? track.glyphZh : track.glyphEn}
                  </span>

                  <div className={css.stackInfo}>
                    <div className={css.specimenTitle}>
                      {isZh ? track.nameZh : track.nameEn}
                    </div>
                    <div className={css.specimenNote}>
                      {isZh ? track.roleZh : track.roleEn}
                    </div>
                    <code className={css.stackCode}>{track.stack}</code>
                  </div>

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
              );
            })}
          </div>
        </div>

        {/* 4. Material 3 Style Type Scale Table */}
        <div className={css.subGroup}>
          <div className={css.subHeaderRow}>
            <h3 className={css.subLabel}>
              {isZh ? '字阶标本' : 'Type Scale Specimens'}
            </h3>
            <span className={css.subMeta}>
              {isZh
                ? '点击任一字阶可代入上方实时试排'
                : 'Select any scale role to load into the live tester'}
            </span>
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
            <span className={css.subMeta}>
              {isZh ? '两条强制对外排版红线' : 'Two mandatory brand rules'}
            </span>
          </div>

          <div className={css.doDontGrid}>
            {/* Pair 1: Official Outlined SVG vs System Text */}
            <figure className={css.doDontCard}>
              <div className={css.doDontStage}>
                <img
                  src={isZh ? zhFullSrc : enStudioSrc}
                  alt={
                    isZh ? '官方纯矢量轮廓 SVG 字标' : 'Official outlined SVG'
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

            {/* Pair 2: Locale-Independent vs Mixed Bilingual Lockup */}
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
      </div>
    </section>
  );
}
