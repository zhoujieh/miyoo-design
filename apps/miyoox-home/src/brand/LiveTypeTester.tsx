// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.

/**
 * Isolated live typography specimen tester for `/brand#typography`.
 *
 * Key stability guarantees:
 * - Zero `useLayoutEffect` / `scrollHeight` forced synchronous reflow.
 * - Fixed-height scrollable input stage (`height: 240px`, `contain: layout style`)
 *   so dragging the font-size slider from 12px to 64px never shifts page height
 *   or below-the-fold sections.
 * - Always-mounted action buttons (`isDisabled` instead of conditional mount)
 *   plus tabular fixed-width readout so the toolbar never jumps horizontally.
 * - Self-managed slider state so dragging never re-renders sibling craft plates
 *   or the type scale table.
 */

import {Button} from '@astryxdesign/core/Button';
import {Slider} from '@astryxdesign/core/Slider';
import {useReducedMotion} from 'motion/react';
import {memo, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {BRAND_TYPE_TRACKS, type BrandTypeTrackId} from './brandAssets';
import css from './brandStudio.module.css';

const DEFAULT_SAMPLE_ZH =
  '专业而克制的识别，温润而灵动的表达。\n米由设计系统与产品矩阵 · 2026';
const DEFAULT_SAMPLE_EN =
  'Rational in marks, warm in character.\nMiYoo Design System & Products · 2026';

export interface LiveTypePreset {
  seq: number;
  trackId: BrandTypeTrackId;
  sizePx: number;
  text: string;
}

export interface LiveTypeTesterProps {
  isZh: boolean;
  preset: LiveTypePreset | null;
  onActiveChange?: () => void;
}

export const LiveTypeTester = memo(function LiveTypeTester({
  isZh,
  preset,
  onActiveChange,
}: LiveTypeTesterProps) {
  const prefersReduced = useReducedMotion();

  const [activeTrackId, setActiveTrackId] =
    useState<BrandTypeTrackId>('display');
  const [sampleSize, setSampleSize] = useState<number>(
    BRAND_TYPE_TRACKS[0].defaultSize,
  );
  const [customText, setCustomText] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const defaultSample = isZh ? DEFAULT_SAMPLE_ZH : DEFAULT_SAMPLE_EN;
  const sampleText = customText ?? defaultSample;

  const activeTrack = useMemo(
    () =>
      BRAND_TYPE_TRACKS.find(t => t.id === activeTrackId) ??
      BRAND_TYPE_TRACKS[0],
    [activeTrackId],
  );

  // Respond to scale-table "Try" presets.
  useEffect(() => {
    if (!preset) {
      return;
    }
    setActiveTrackId(preset.trackId);
    setSampleSize(Math.min(64, Math.max(12, preset.sizePx)));
    setCustomText(preset.text);
    const stage = stageRef.current;
    if (stage) {
      const rect = stage.getBoundingClientRect();
      if (rect.top < 140 || rect.bottom > window.innerHeight - 24) {
        stage.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    }
  }, [preset, prefersReduced]);

  const handleSelectTrack = useCallback(
    (trackId: BrandTypeTrackId) => {
      setActiveTrackId(trackId);
      onActiveChange?.();
      const next = BRAND_TYPE_TRACKS.find(t => t.id === trackId);
      if (next) {
        setSampleSize(next.defaultSize);
      }
    },
    [onActiveChange],
  );

  const handleClearTester = useCallback(() => {
    setCustomText('');
    onActiveChange?.();
    textareaRef.current?.focus();
  }, [onActiveChange]);

  const handleResetTester = useCallback(() => {
    setCustomText(null);
    onActiveChange?.();
    setSampleSize(activeTrack.defaultSize);
  }, [activeTrack.defaultSize, onActiveChange]);

  const isTesterModified =
    customText !== null || sampleSize !== activeTrack.defaultSize;

  return (
    <div ref={stageRef} className={css.typeTesterStage}>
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
          <div className={css.sliderControlWrap}>
            <span className={css.sliderLabel} aria-hidden="true">
              {isZh ? '字号' : 'Size'}
            </span>
            <Slider
              label={isZh ? '试排字号' : 'Specimen font size'}
              isLabelHidden
              min={12}
              max={64}
              step={1}
              value={sampleSize}
              valueDisplay="none"
              formatValue={val => `${val}px`}
              width={156}
              onChange={(nextValue: number) => {
                onActiveChange?.();
                setSampleSize(nextValue);
              }}
            />
            <span className={css.sliderReadout}>{sampleSize}px</span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            label={isZh ? '清空' : 'Clear'}
            isDisabled={sampleText.length === 0}
            onClick={handleClearTester}
          />
          <Button
            variant="secondary"
            size="sm"
            label={isZh ? '重置' : 'Reset'}
            isDisabled={!isTesterModified}
            onClick={handleResetTester}
          />
        </div>
      </div>

      <textarea
        ref={textareaRef}
        aria-label={isZh ? '实时试排输入区' : 'Live type tester input'}
        placeholder={
          isZh ? '在此输入任意中英文文案试排…' : 'Type any specimen copy here…'
        }
        className={css.typeTesterInput}
        spellCheck={false}
        value={sampleText}
        onChange={event => {
          onActiveChange?.();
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
          {activeTrack.defaultLineHeight} · ls {activeTrack.defaultTracking}
        </span>
      </div>
    </div>
  );
});
