// Copyright (c) MiYoo.

'use client';

/**
 * Screens 2–6 — 100% Original MiYoo Design Softfocus Homepage Architecture:
 * - Screen 2: Centered Two-Tone Giant Manifesto (with inline softfocus pills) +
 *             2×2 Top-Right Inverted-Fillet Notched Capability Cards
 * - Screen 3: 150px+ Giant Display Text + Rotated Stacked Theme Deck +
 *             Circle & Stepped Real-Data Badges on open whitespace
 * - Screen 4: True Bounded-Sticky 3-Step Soft-to-Sharp Focus Stage
 *             (interactive token tuner / dual-theme mount / 8 primitives assembly)
 * - Screen 5: 3-Column Giant Softfocus Headings (`Brand.` / `Product.` / `Motion.`) +
 *             Staggered Editorial Collage & Floating Brand Swatch Pill Card
 * - Screen 6: Full-Bleed Softfocus Closing Stage echoing Screen 1
 */

import React, {useCallback, useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {useLocale} from '../../../../components/LocaleProvider';
import {useThemeMode} from '../../../providers';
import {
  useReducedMotion,
  useScroll,
  useSpring,
} from '../../../../lib/motionRuntime';
import {MiyooSilkShaderCanvas} from './MiyooSilkShaderCanvas';
import css from './miyooLanding.module.css';

const ALL_EIGHT_PRIMITIVES = [
  'PanelClose',
  'PanelBody',
  'PanelShell',
  'PanelHeader',
  'SectionHeader',
  'ListRow',
  'Segmented',
  'ToolCapsule',
] as const;

type ThemeCardVariant =
  'miyoo-light' | 'canvas-light' | 'miyoo-dark' | 'canvas-dark';

interface ThemeDeckItem {
  id: ThemeCardVariant;
  titleZh: string;
  titleEn: string;
  exportName: string;
  importPath: string;
  modeLabel: 'Light' | 'Dark';
  isDarkCard: boolean;
  body: string;
  ink: string;
}

const THEME_DECK_ITEMS: readonly ThemeDeckItem[] = [
  {
    id: 'miyoo-light',
    titleZh: '米由相册 · 暖宣浅色',
    titleEn: 'MiYoo Album · Warm Light',
    exportName: 'miyooTheme',
    importPath: '@zhoujieh/miyoo-design/themes/miyoo',
    modeLabel: 'Light',
    isDarkCard: false,
    body: '#F0F0E0',
    ink: '#222614',
  },
  {
    id: 'canvas-light',
    titleZh: '米由设计 · 精准浅色',
    titleEn: 'MiYoo Canvas · Crisp Light',
    exportName: 'canvasTheme',
    importPath: '@zhoujieh/miyoo-design/themes/canvas',
    modeLabel: 'Light',
    isDarkCard: false,
    body: '#F3F4F6',
    ink: '#18181B',
  },
  {
    id: 'miyoo-dark',
    titleZh: '米由相册 · 墨绿深色',
    titleEn: 'MiYoo Album · Olive Dark',
    exportName: 'miyooTheme',
    importPath: '@zhoujieh/miyoo-design/themes/miyoo',
    modeLabel: 'Dark',
    isDarkCard: true,
    body: '#141710',
    ink: '#EEF0E4',
  },
  {
    id: 'canvas-dark',
    titleZh: '米由设计 · 暗夜深色',
    titleEn: 'MiYoo Canvas · Dark Night',
    exportName: 'canvasTheme',
    importPath: '@zhoujieh/miyoo-design/themes/canvas',
    modeLabel: 'Dark',
    isDarkCard: true,
    body: '#111114',
    ink: '#F4F4F5',
  },
];

/* ============================================================================
 * Screen 2: Centered Two-Tone Manifesto + 2x2 Notched Capability Cards
 * ========================================================================== */
function ManifestoAndCapabilities({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';

  const cards = [
    {
      href: '/themes',
      tagZh: '生产主题',
      tagEn: 'Production Themes',
      titleZh: '双业务主题与语义令牌',
      titleEn: 'Two Product Themes, One Token API',
      descZh:
        '米由相册（miyooTheme）与米由设计（canvasTheme）各维护单一 TS 源，编译输出 light-dark() CSS',
      descEn:
        'Single-source miyooTheme (MiYoo Album) and canvasTheme (MiYoo Canvas), compiled to zero-runtime light-dark() CSS.',
      variant: 'themes' as const,
    },
    {
      href: '/components',
      tagZh: `${coreComponentCount}+ 组件`,
      tagEn: `${coreComponentCount}+ Components`,
      titleZh: '保留上游完整组件库',
      titleEn: 'Full Upstream Component Core',
      descZh:
        '基于 @astryxdesign/core 0.7.28 与 React 19，保留完整交互状态、键盘导航与无障碍语义',
      descEn:
        'Built on @astryxdesign/core 0.7.28 & React 19 with complete states, keyboard navigation, and ARIA semantics.',
      variant: 'components' as const,
    },
    {
      href: '/templates',
      tagZh: '8 个原语',
      tagEn: '8 Primitives',
      titleZh: '高密度工作台装配原语',
      titleEn: 'Workbench Primitives',
      descZh:
        '沉淀 PanelShell、ToolCapsule、Segmented 等 8 个面板原语，直接用于画布与工具界面',
      descEn:
        'PanelShell, ToolCapsule, Segmented, and 5 more compact panel primitives built for canvas and tool UIs.',
      variant: 'templates' as const,
    },
    {
      href: 'https://miyoox.com/brand',
      external: true,
      tagZh: '品牌规范',
      tagEn: 'Brand System',
      titleZh: '字标、色盘与品牌资产',
      titleEn: 'Wordmarks, Palette & Assets',
      descZh:
        '中英文独立字标轮廓、Iris Balanced 色阶、产品微插画与 3D 精灵全套归档于 miyoox.com/brand',
      descEn:
        'Independent CJK & Latin wordmarks, Iris Balanced tokens, product illustrations, and 3D buddy assets at miyoox.com/brand.',
      variant: 'brand' as const,
    },
  ];

  return (
    <section className={css.manifestoSection}>
      <div className={css.manifestoHeader}>
        <h2 className={css.manifestoHeadline}>
          {isZh ? (
            <>
              <span className={`${css.manifestoLine} ${css.manifestoInk}`}>
                <span>把验证过的体验</span>
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillOlive}`}
                  aria-hidden="true">
                  <img
                    src="/brand/stickers/logo-buddy-02-idea.webp"
                    alt=""
                    className={css.inlinePillSticker}
                  />
                </span>
                <span>沉淀为资产</span>
              </span>
              <span className={`${css.manifestoLine} ${css.manifestoMuted}`}>
                <span>统一源码维护 直达</span>
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillIris}`}
                  aria-hidden="true">
                  <img
                    src="/brand/stickers/logo-buddy-04-ship.webp"
                    alt=""
                    className={css.inlinePillSticker}
                  />
                </span>
                <span>产品迭代</span>
              </span>
            </>
          ) : (
            <>
              <span className={`${css.manifestoLine} ${css.manifestoInk}`}>
                <span>Patterns proven in products</span>
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillOlive}`}
                  aria-hidden="true">
                  <img
                    src="/brand/stickers/logo-buddy-02-idea.webp"
                    alt=""
                    className={css.inlinePillSticker}
                  />
                </span>
                <span>built to last</span>
              </span>
              <span className={`${css.manifestoLine} ${css.manifestoMuted}`}>
                <span>Single-source tokens ready for</span>
                <span
                  className={`${css.inlineVisualPill} ${css.inlinePillIris}`}
                  aria-hidden="true">
                  <img
                    src="/brand/stickers/logo-buddy-04-ship.webp"
                    alt=""
                    className={css.inlinePillSticker}
                  />
                </span>
                <span>every release</span>
              </span>
            </>
          )}
        </h2>

        <p className={css.manifestoSubcopy}>
          {isZh
            ? `基于 @astryxdesign/core 0.7.28 与 React 19 · ${coreComponentCount}+ 可换肤组件 · 8 个工作台原语 · Apache-2.0 开源`
            : `Powered by @astryxdesign/core 0.7.28 & React 19 · ${coreComponentCount}+ themeable components · 8 workbench primitives · Apache-2.0.`}
        </p>
      </div>

      <div className={css.capabilityGrid}>
        {cards.map(card => {
          const isExternal = 'external' in card && card.external;
          const cardClassName = `${css.capabilityCard} ${css[`capabilityCard_${card.variant}`]}`;
          const cardInner = (
            <>
              {/* Top-right seamless inverted-fillet concave notch with solid circular ↗ button */}
              <div className={css.capabilityNotch} aria-hidden="true">
                <span className={css.capabilityCircleBtn}>↗</span>
              </div>

              <div className={css.capabilityTopRow}>
                <span className={css.capabilityTag}>
                  {isZh ? card.tagZh : card.tagEn}
                </span>
              </div>

              {/* Clean, context-specific visual centerpiece per capability */}
              <div className={css.capabilityVisual} aria-hidden="true">
                {card.variant === 'themes' && (
                  <div className={css.capVisualThemes}>
                    <div className={css.capThemePair}>
                      <div
                        className={`${css.capThemeMiniCard} ${css.capThemeMiniOlive}`}>
                        <div className={css.capThemeMiniTop}>
                          <span className={css.capThemeMiniName}>
                            <i
                              className={css.capThemeMiniDot}
                              style={{background: '#3E481D'}}
                            />
                            miyooTheme
                          </span>
                          <span className={css.capThemeMiniMode}>
                            {isZh ? '暖宣' : 'Warm'}
                          </span>
                        </div>
                        <div className={css.capThemeMiniBar} />
                        <div className={css.capThemeMiniFoot}>
                          <div className={css.capThemeMiniSwatches}>
                            <i style={{background: '#3E481D'}} />
                            <i style={{background: '#C0CBA9'}} />
                            <i style={{background: '#F0F0E0'}} />
                          </div>
                          <span className={css.capThemeMiniBtnOlive}>
                            {isZh ? '应用' : 'Apply'}
                          </span>
                        </div>
                      </div>

                      <div
                        className={`${css.capThemeMiniCard} ${css.capThemeMiniCanvas}`}>
                        <div className={css.capThemeMiniTop}>
                          <span className={css.capThemeMiniName}>
                            <i className={css.capThemeCanvasDot} />
                            canvasTheme
                          </span>
                          <span className={css.capThemeMiniMode}>
                            {isZh ? '中性' : 'Zinc'}
                          </span>
                        </div>
                        <div className={css.capThemeMiniBar} />
                        <div className={css.capThemeMiniFoot}>
                          <div className={css.capThemeMiniSwatches}>
                            <i style={{background: '#18181B'}} />
                            <i style={{background: '#71717A'}} />
                            <i style={{background: '#F4F4F5'}} />
                          </div>
                          <span className={css.capThemeMiniBtnCanvas}>
                            {isZh ? '导出' : 'Export'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className={css.capThemeTokenPill}>
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <circle
                          cx="8"
                          cy="8"
                          r="3.2"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                        <path
                          d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span>light-dark()</span>
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M13.2 9.8A5.6 5.6 0 0 1 6.2 2.8a5.6 5.6 0 1 0 7 7Z"
                          fill="currentColor"
                        />
                      </svg>
                    </div>
                  </div>
                )}

                {card.variant === 'components' && (
                  <div className={css.capVisualComponents}>
                    <div className={css.capCompPanel}>
                      <div className={css.capCompSearch}>
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg">
                          <circle
                            cx="7"
                            cy="7"
                            r="4.75"
                            stroke="currentColor"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M10.5 10.5L13.5 13.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span>
                          {isZh ? '搜索组件...' : 'Search components...'}
                        </span>
                        <kbd>⌘K</kbd>
                      </div>

                      <div className={css.capCompSegmented}>
                        <span data-active="true">Button</span>
                        <span>Dialog</span>
                        <span>Tabs</span>
                      </div>

                      <div className={css.capCompControls}>
                        <div className={css.capCompButtons}>
                          <span className={css.capCompBtnPrimary}>
                            {isZh ? '确认' : 'Confirm'}
                          </span>
                          <span className={css.capCompBtnGhost}>
                            {isZh ? '取消' : 'Cancel'}
                          </span>
                        </div>
                        <div className={css.capCompToggles}>
                          <span className={css.capCompCheck}>
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 12 12"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg">
                              <path
                                d="M2.5 6.2L5 8.7L9.5 3.6"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                          <span className={css.capCompSwitch}>
                            <i />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {card.variant === 'templates' && (
                  <div className={css.capVisualWorkbench}>
                    <div className={css.capWbShell}>
                      <div className={css.capWbTopbar}>
                        <div className={css.capWbDots}>
                          <span />
                          <span />
                          <span />
                        </div>
                        <span className={css.capWbTitle}>PanelShell</span>
                        <span className={css.capWbSeg}>
                          <b data-active="true">{isZh ? '设计' : 'Design'}</b>
                          <i>{isZh ? '代码' : 'Code'}</i>
                        </span>
                      </div>

                      <div className={css.capWbBody}>
                        <div className={css.capWbSidebar}>
                          <span className={css.capWbSectionLabel}>
                            {isZh ? '图层' : 'Layers'}
                          </span>
                          <span className={css.capWbListRow} data-active="true">
                            <i />
                            <b />
                          </span>
                          <span className={css.capWbListRow}>
                            <i />
                            <b />
                          </span>
                          <span className={css.capWbListRow}>
                            <i />
                            <b />
                          </span>
                        </div>

                        <div className={css.capWbCanvas}>
                          <div className={css.capWbArtboard}>
                            <span className={css.capWbArtboardBar} />
                            <span className={css.capWbArtboardSub} />
                          </div>
                          <div className={css.capWbCapsule}>
                            <span data-active="true">
                              <svg
                                width="11"
                                height="11"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                  d="M4 2.5L12.5 8L8.4 9.1L6.6 13.2L4 2.5Z"
                                  fill="currentColor"
                                />
                              </svg>
                            </span>
                            <span>
                              <svg
                                width="11"
                                height="11"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <rect
                                  x="3"
                                  y="3"
                                  width="10"
                                  height="10"
                                  rx="2"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                />
                              </svg>
                            </span>
                            <span>
                              <svg
                                width="11"
                                height="11"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                  d="M3.5 4H12.5M8 4V12.5"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {card.variant === 'brand' && (
                  <div className={css.capVisualBrand}>
                    <div className={css.capBrandSpecimen}>
                      <div className={css.capBrandWordmarkSlot}>
                        <span
                          className={`${css.capBrandWordmarkMask} ${
                            isZh
                              ? css.capBrandWordmarkZh
                              : css.capBrandWordmarkEn
                          }`}
                          aria-label={isZh ? '米由' : 'MiYoo'}
                        />
                      </div>
                      <div className={css.capBrandDivider} />
                      <div className={css.capBrandPaletteRow}>
                        <span className={css.capBrandChip}>
                          <i style={{background: '#764FD1'}} />
                          <em>Iris</em>
                        </span>
                        <span className={css.capBrandChip}>
                          <i style={{background: '#3E481D'}} />
                          <em>Olive</em>
                        </span>
                        <span className={css.capBrandChip}>
                          <i style={{background: '#141318'}} />
                          <em>Ink</em>
                        </span>
                        <span className={css.capBrandChip}>
                          <i style={{background: '#FFFFFF'}} />
                          <em>White</em>
                        </span>
                      </div>
                    </div>

                    <div className={css.capBrandBuddyTile}>
                      <img
                        src="/brand/stickers/logo-buddy-06-thinking.webp"
                        alt=""
                        className={css.capBrandBuddyImg}
                      />
                      <span className={css.capBrandBuddyMeta}>3D · 24fps</span>
                    </div>
                  </div>
                )}
              </div>

              <div className={css.capabilityFooter}>
                <h3 className={css.capabilityTitle}>
                  {isZh ? card.titleZh : card.titleEn}
                </h3>
                <p className={css.capabilityDesc}>
                  {isZh ? card.descZh : card.descEn}
                </p>
              </div>
            </>
          );

          return isExternal ? (
            <a
              key={card.href}
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cardClassName}>
              {cardInner}
            </a>
          ) : (
            <Link key={card.href} href={card.href} className={cardClassName}>
              {cardInner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function ThemeCardMiniScene({
  variant,
  isZh,
}: {
  variant: ThemeCardVariant;
  isZh: boolean;
}) {
  if (variant === 'miyoo-light') {
    return (
      <div className={css.themeCardScene}>
        <div className={css.miniTopBar}>
          <span className={css.specSegOlive}>
            <b data-active="true">{isZh ? '全部' : 'All'}</b>
            <i>{isZh ? '精选' : 'Curated'}</i>
            <i>{isZh ? '同步' : 'Synced'}</i>
          </span>
          <span className={css.specSearchPillLight} aria-hidden="true">
            ⌘F
          </span>
        </div>

        <div className={css.specCardLight}>
          <div className={css.specRowBetween}>
            <strong className={css.specCardHeadingLight}>
              {isZh ? '米由相册同步' : 'MiYoo Album Sync'}
            </strong>
            <span className={css.specStatusOlive}>
              {isZh ? '已同步 · 36 项' : 'Synced · 36 items'}
            </span>
          </div>

          <div className={css.specSettingRowLight}>
            <span>{isZh ? '原图云端备份' : 'Original Cloud Backup'}</span>
            <span
              className={css.specSwitchOn}
              style={{background: '#3E481D'}}
              aria-hidden="true">
              <i />
            </span>
          </div>

          <div className={css.specButtonRow}>
            <span
              className={css.specBtnPrimary}
              style={{background: '#3E481D', color: '#FFFFFF'}}>
              {isZh ? '保存设置' : 'Save'}
            </span>
            <span className={css.specBtnOutlineLight}>
              {isZh ? '预览' : 'Preview'}
            </span>
          </div>
        </div>

        <div className={css.tokenStripLight}>
          <span>
            <i style={{background: '#3E481D'}} />
            #3E481D
          </span>
          <span>
            <i style={{background: '#F0F0E0'}} />
            #F0F0E0
          </span>
          <span>
            <i style={{background: '#FFFFFF'}} />
            #FFFFFF
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'canvas-light') {
    return (
      <div className={css.themeCardScene}>
        <div className={css.miniTopBar}>
          <span className={css.miniSegLight}>
            <b data-active="true">{isZh ? '画布' : 'Canvas'}</b>
            <i>{isZh ? '属性' : 'Inspect'}</i>
          </span>
          <span className={css.miniZoomTagLight}>100%</span>
        </div>

        <div className={css.specCardLight}>
          <div className={css.specInputPair}>
            <div className={css.specInputBoxLight}>
              <em>W</em>
              <strong>390</strong>
            </div>
            <div className={css.specInputBoxLight}>
              <em>H</em>
              <strong>844</strong>
            </div>
          </div>

          <div className={css.specSliderBlockLight}>
            <div className={css.specRowBetween}>
              <span>Radius</span>
              <code>18px</code>
            </div>
            <div className={css.specSliderTrackLight}>
              <span style={{width: '62%', background: '#18181B'}} />
              <i style={{left: '62%', borderColor: '#18181B'}} />
            </div>
          </div>

          <div className={css.specSettingRowLight}>
            <span>{isZh ? '辅助线吸附' : 'Snap Guides'}</span>
            <span
              className={css.specSwitchOn}
              style={{background: '#18181B'}}
              aria-hidden="true">
              <i />
            </span>
          </div>

          <div className={css.specToolCapsuleLight}>
            <span>ToolCapsule</span>
            <code>PanelShell</code>
          </div>
        </div>

        <div className={css.tokenStripLight}>
          <span>
            <i style={{background: '#18181B'}} />
            #18181B
          </span>
          <span>
            <i style={{background: '#F2F2F4'}} />
            #F2F2F4
          </span>
          <span>0-hue</span>
        </div>
      </div>
    );
  }

  if (variant === 'miyoo-dark') {
    return (
      <div className={css.themeCardScene}>
        <div className={css.miniTopBar}>
          <span className={css.specSegDarkOlive}>
            <b data-active="true">{isZh ? '色彩' : 'Tone'}</b>
            <i>{isZh ? '导出' : 'Export'}</i>
          </span>
          <span
            className={css.miniActionPill}
            style={{background: '#C0CBA9', color: '#141710'}}>
            #C0CBA9
          </span>
        </div>

        <div className={css.specCardDarkOlive}>
          <div className={css.specSliderBlockDark}>
            <div className={css.specRowBetween}>
              <span>{isZh ? '对比度' : 'Contrast'}</span>
              <code>+12%</code>
            </div>
            <div className={css.specSliderTrackDark}>
              <span style={{width: '68%', background: '#C0CBA9'}} />
              <i style={{left: '68%', borderColor: '#C0CBA9'}} />
            </div>
          </div>

          <div className={css.specSettingRowDark}>
            <span>{isZh ? '低眩光深色' : 'Low-Glare Dark'}</span>
            <span
              className={css.specSwitchOnDark}
              style={{background: '#C0CBA9'}}
              aria-hidden="true">
              <i />
            </span>
          </div>

          <div className={css.specButtonRow}>
            <span
              className={css.specBtnPrimary}
              style={{background: '#C0CBA9', color: '#141710'}}>
              {isZh ? '应用主题' : 'Apply'}
            </span>
            <span className={css.specBtnGhostDark}>
              {isZh ? '重置' : 'Reset'}
            </span>
          </div>
        </div>

        <div className={css.tokenStripDark}>
          <span>
            <i style={{background: '#C0CBA9'}} />
            #C0CBA9
          </span>
          <span>
            <i style={{background: '#12140E'}} />
            #12140E
          </span>
          <span>light-dark()</span>
        </div>
      </div>
    );
  }

  return (
    <div className={css.themeCardScene}>
      <div className={css.miniTopBar}>
        <span className={css.miniTopTitle} style={{color: '#F4F4F5'}}>
          Inspector
        </span>
        <span className={css.miniBlueStatus}>
          <i />
          #3DB0FF
        </span>
      </div>

      <div className={css.specCardDarkZinc}>
        <div className={css.specListRowFocused}>
          <span>PanelShell</span>
          <kbd className={css.specKbdDark}>⌘K</kbd>
        </div>
        <div className={css.specListRowDark}>
          <span>ToolCapsule</span>
          <kbd className={css.specKbdDark}>⌘A</kbd>
        </div>
        <div className={css.specListRowDark}>
          <span>Segmented</span>
          <span className={css.specRowMetaDark}>active</span>
        </div>

        <div className={css.specButtonRow}>
          <span
            className={css.specBtnPrimary}
            style={{background: '#F4F4F5', color: '#0E0E10'}}>
            {isZh ? '导出代码' : 'Export'}
          </span>
          <span className={css.specBtnGhostDark}>{isZh ? '复制' : 'Copy'}</span>
        </div>
      </div>

      <div className={css.tokenStripDark}>
        <span>
          <i style={{background: '#F4F4F5'}} />
          #F4F4F5
        </span>
        <span>
          <i style={{background: '#0E0E10'}} />
          #0E0E10
        </span>
        <span>{isZh ? '8 原语' : '8 Primitives'}</span>
      </div>
    </div>
  );
}

/* ============================================================================
 * Screen 3: 150px+ Giant Display Text + Rotated Stacked Theme Deck + Badges
 * ========================================================================== */
function ThemeShowcaseStage() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const dragRef = useRef({
    activePointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    dx: 0,
    velocityX: 0,
    lockedHorizontal: false,
    suppressClickUntil: 0,
  });

  const stepCard = useCallback((delta: number) => {
    setActiveIndex(
      prev =>
        (prev + delta + THEME_DECK_ITEMS.length) % THEME_DECK_ITEMS.length,
    );
  }, []);

  const total = THEME_DECK_ITEMS.length;
  const rotations = [-4.5, 4.2, -8, 6.8];

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) {
        return;
      }
      const d = dragRef.current;
      d.activePointerId = e.pointerId;
      d.startX = e.clientX;
      d.startY = e.clientY;
      d.lastX = e.clientX;
      d.lastTime = performance.now();
      d.dx = 0;
      d.velocityX = 0;
      d.lockedHorizontal = false;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    [],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const d = dragRef.current;
      if (d.activePointerId !== e.pointerId) {
        return;
      }
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const el = e.currentTarget;

      if (!d.lockedHorizontal) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
          d.activePointerId = -1;
          el.releasePointerCapture?.(e.pointerId);
          return;
        }
        if (Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) {
          d.lockedHorizontal = true;
          el.style.transition = 'none';
          el.style.cursor = 'grabbing';
        }
      }

      if (d.lockedHorizontal) {
        const now = performance.now();
        const dt = Math.max(1, now - d.lastTime);
        const instantVel = ((e.clientX - d.lastX) / dt) * 1000;
        d.velocityX = d.velocityX * 0.4 + instantVel * 0.6;
        d.lastX = e.clientX;
        d.lastTime = now;
        d.dx = dx;

        const baseRot = reduced ? 0 : (rotations[0] ?? 0);
        const tilt = reduced ? 0 : baseRot + dx * 0.055;
        const liftY = reduced ? 0 : Math.min(18, Math.abs(dx) * 0.08);
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(1)`;
      }
    },
    [reduced],
  );

  const finishPointerDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const d = dragRef.current;
      if (d.activePointerId !== e.pointerId) {
        return;
      }
      const el = e.currentTarget;
      el.releasePointerCapture?.(e.pointerId);
      el.style.transition = '';
      el.style.cursor = '';
      d.activePointerId = -1;

      if (d.lockedHorizontal) {
        d.suppressClickUntil = Date.now() + 260;
        const finalDx = d.dx;
        const finalVel = d.velocityX;
        d.lockedHorizontal = false;
        d.dx = 0;
        d.velocityX = 0;

        if (finalDx <= -50 || finalVel <= -320) {
          stepCard(1);
        } else if (finalDx >= 50 || finalVel >= 320) {
          stepCard(-1);
        } else {
          // Spring back smoothly to resting front transform
          const restRot = reduced ? 0 : (rotations[0] ?? 0);
          el.style.transform = `translate3d(0px, 0px, 0) rotate(${restRot}deg) scale(1)`;
        }
      } else if (Math.abs(e.clientX - d.startX) > 8) {
        d.suppressClickUntil = Date.now() + 260;
      }
    },
    [reduced, stepCard],
  );

  const handleDeckKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepCard(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepCard(1);
      }
    },
    [stepCard],
  );

  return (
    <section className={css.deckStageSection}>
      {/* Open whitespace header row: Top-left Circle Badge + Top-right Stepped Card */}
      <div className={css.deckBadgesRow}>
        <div className={css.circleDataBadge}>
          <span className={css.circleDataValue}>{isZh ? '2 套' : '2'}</span>
          <span className={css.circleDataLabel}>
            {isZh ? '生产级业务主题' : 'Production themes'}
          </span>
          <span className={css.circleDataSub}>Light &amp; Dark</span>
        </div>

        <div className={css.steppedDataWrap}>
          <div className={css.steppedDataTopTab}>
            <span className={css.steppedDataNum}>0.7.28</span>
          </div>
          <div className={css.steppedDataBody}>
            <span className={css.steppedDataTitle}>
              {isZh
                ? '基于 @astryxdesign/core 0.7.28'
                : 'Built on @astryxdesign/core 0.7.28'}
            </span>
            <span className={css.steppedDataMeta}>
              {isZh
                ? '兼容 React 19 · Apache-2.0 开源 · 8 个工作台原语'
                : 'React 19 · Apache-2.0 Open Source · 8 workbench primitives'}
            </span>
          </div>
        </div>
      </div>

      {/* Giant 150px+ two-tone background typography + centered rotated card deck in front */}
      <div className={css.deckArena}>
        <div className={css.giantBackdropText} aria-hidden="true">
          <span className={css.giantTextMuted}>
            {isZh ? '两种气质' : 'Two products'}
          </span>
          <span className={css.giantTextInk}>
            {isZh ? '同源构建' : 'same core'}
          </span>
        </div>

        <div
          className={css.rotatedDeckStack}
          tabIndex={0}
          role="region"
          aria-label={
            isZh ? '可左右拖拽切换的主题卡片堆叠' : 'Draggable theme card stack'
          }
          onKeyDown={handleDeckKeyDown}>
          {THEME_DECK_ITEMS.map((item, idx) => {
            const rel = (idx - activeIndex + total) % total;
            const isFront = rel === 0;
            const rot = reduced ? 0 : (rotations[rel] ?? 0);
            const translateX =
              rel === 0 ? 0 : rel === 1 ? 26 : rel === 2 ? -24 : 14;
            const translateY = rel * 8;
            const scale = 1 - rel * 0.045;
            const zIndex = total - rel;

            return (
              <article
                key={item.id}
                onPointerDown={isFront ? handlePointerDown : undefined}
                onPointerMove={isFront ? handlePointerMove : undefined}
                onPointerUp={isFront ? finishPointerDrag : undefined}
                onPointerCancel={isFront ? finishPointerDrag : undefined}
                onClick={() => {
                  if (Date.now() < dragRef.current.suppressClickUntil) {
                    return;
                  }
                  if (isFront) {
                    stepCard(1);
                  } else {
                    setActiveIndex(idx);
                  }
                }}
                style={{
                  zIndex,
                  backgroundColor: item.body,
                  color: item.ink,
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rot}deg) scale(${scale})`,
                  opacity: rel > 3 ? 0 : 1 - rel * 0.06,
                  cursor: isFront ? 'grab' : 'pointer',
                }}
                className={`${css.rotatedThemeCard} ${
                  item.isDarkCard
                    ? css.rotatedThemeCardDark
                    : css.rotatedThemeCardLight
                }`}>
                <ThemeCardMiniScene variant={item.id} isZh={isZh} />

                <div
                  className={
                    item.isDarkCard
                      ? css.themeCardCaptionDark
                      : css.themeCardCaptionLight
                  }>
                  <div className={css.themeCardCaptionLeft}>
                    <strong className={css.themeCardCaptionTitle}>
                      {isZh ? item.titleZh : item.titleEn}
                    </strong>
                    <code className={css.themeCardCaptionPath}>
                      {item.importPath}
                    </code>
                  </div>
                  <span className={css.themeCardCounter}>
                    {idx + 1} of {total}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Left / Right circular deck controls + subtle drag hint */}
        <div className={css.deckControlsWrap}>
          <div className={css.deckNavControls}>
            <button
              type="button"
              className={css.circleControlBtn}
              onClick={() => stepCard(-1)}
              aria-label={isZh ? '上一套主题' : 'Previous theme'}>
              ←
            </button>
            <span className={css.deckNavIndicator}>
              {activeIndex + 1} / {total}
            </span>
            <button
              type="button"
              className={css.circleControlBtn}
              onClick={() => stepCard(1)}
              aria-label={isZh ? '下一套主题' : 'Next theme'}>
              →
            </button>
          </div>
          <span className={css.deckDragHint}>
            {isZh ? '左右拖拽或点击切换' : 'Drag or click to cycle'}
          </span>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * Screen 4: True Sticky 3-Step Soft-to-Sharp Focus Stage
 * ========================================================================== */
function StickyFocusWorkflow({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  const {scrollYProgress} = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', v => {
      if (manualLock) {
        return;
      }
      if (v < 0.34) {
        setActiveStep(0);
      } else if (v < 0.68) {
        setActiveStep(1);
      } else {
        setActiveStep(2);
      }
    });
  }, [scrollYProgress, manualLock]);

  const selectStep = useCallback((idx: number) => {
    setManualLock(true);
    setActiveStep(idx);
    setTimeout(() => setManualLock(false), 900);
  }, []);

  const steps = [
    {
      num: '01',
      titleZh: '编写与构建主题',
      titleEn: 'Author & build theme',
      descZh:
        '在唯一 TypeScript 源码维护主题令牌，通过 CLI 编译为 light-dark() CSS 与类型声明',
      descEn:
        'Maintain tokens in one TypeScript source and compile light-dark() CSS with full types via CLI.',
      cmd: 'astryx theme build src/themes/miyooTheme.ts',
    },
    {
      num: '02',
      titleZh: '挂载 MiYooProvider',
      titleEn: 'Wrap with MiYooProvider',
      descZh: `在应用根节点接入 miyooTheme 或 canvasTheme，${coreComponentCount}+ 组件自动响应明暗与主题切换`,
      descEn: `Pass miyooTheme or canvasTheme at the root so all ${coreComponentCount}+ components follow mode and theme.`,
      cmd: '<MiYooProvider theme={miyooTheme}>',
    },
    {
      num: '03',
      titleZh: '装配 8 个工作台原语',
      titleEn: 'Compose 8 workbench primitives',
      descZh:
        '按需引入 PanelShell、ToolCapsule、Segmented 等 8 个导出原语，直接拼装工作台界面',
      descEn:
        'Import PanelShell, ToolCapsule, Segmented, and 5 more exported primitives straight into product panels.',
      cmd: "import { PanelShell, ToolCapsule, Segmented } from '@zhoujieh/miyoo-design'",
    },
  ];

  const current = steps[activeStep] ?? steps[0];
  const progressPct = ((activeStep + 1) / steps.length) * 100;

  return (
    <section ref={trackRef} className={css.stickyWorkflowTrack}>
      <div className={css.stickyWorkflowFrame}>
        {/* Left column: Giant two-tone heading + 3-step adoption flow */}
        <div className={css.workflowLeftCol}>
          <h2 className={css.workflowHeading}>
            <span className={css.workflowHeadingInk}>
              {isZh ? '从单一主题源' : 'Single theme source'}
            </span>
            <br />
            <span className={css.workflowHeadingMuted}>
              {isZh ? '三步接入产品' : 'three steps to adopt'}
            </span>
          </h2>

          <div className={css.workflowStepList} role="tablist">
            {steps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectStep(idx)}
                  className={`${css.workflowStepCard} ${
                    isActive
                      ? css.workflowStepCardActive
                      : css.workflowStepCardInactive
                  }`}>
                  <div className={css.workflowStepHeader}>
                    <span className={css.workflowStepTitle}>
                      {isZh ? step.titleZh : step.titleEn}
                    </span>
                  </div>
                  <div
                    className={css.workflowStepDescCollapse}
                    data-open={isActive ? 'true' : 'false'}>
                    <div className={css.workflowStepDescInner}>
                      <p className={css.workflowStepDesc}>
                        {isZh ? step.descZh : step.descEn}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Atmospheric visual focus stage with bottom-right inverted-fillet notch */}
        <div className={css.workflowStageCanvas} data-focus-step={activeStep}>
          <div className={css.workflowStageDots} aria-hidden="true" />
          <div
            className={css.workflowStageGlow}
            style={{
              transform: reduced
                ? 'scale(1)'
                : activeStep === 0
                  ? 'scale(1.18)'
                  : activeStep === 1
                    ? 'scale(1.04)'
                    : 'scale(0.92)',
              opacity: activeStep === 0 ? 0.55 : activeStep === 1 ? 0.78 : 1,
            }}
            aria-hidden="true"
          />

          <div className={css.workflowVisualMount}>
            {/* Step 0: Token Parameter Tuner */}
            <div
              className={css.workflowSceneLayer}
              data-step-state={activeStep === 0 ? 'active' : 'before'}
              aria-hidden={activeStep !== 0}>
              <div className={css.tokenTunerPanel}>
                <div className={css.tunerHeader}>
                  <span>
                    {isZh ? '主题令牌调节器' : 'Token Parameter Tuner'}
                  </span>
                  <code>miyooTheme.ts</code>
                </div>
                <div className={css.tunerRow}>
                  <span
                    className={css.tunerDot}
                    style={{background: '#3e481d'}}
                  />
                  <span className={css.tunerKey}>accent.olive</span>
                  <div className={css.tunerBar}>
                    <i style={{width: '74%', background: '#3e481d'}} />
                  </div>
                  <code>#3e481d</code>
                </div>
                <div className={css.tunerRow}>
                  <span
                    className={css.tunerDot}
                    style={{background: '#764FD1'}}
                  />
                  <span className={css.tunerKey}>brand.iris</span>
                  <div className={css.tunerBar}>
                    <i style={{width: '86%', background: '#764FD1'}} />
                  </div>
                  <code>#764FD1</code>
                </div>
                <div className={css.tunerRow}>
                  <span
                    className={css.tunerDot}
                    style={{background: '#EFEFF3'}}
                  />
                  <span className={css.tunerKey}>radius.scale</span>
                  <div className={css.tunerBar}>
                    <i style={{width: '62%', background: '#767480'}} />
                  </div>
                  <code>36 / 26 / 18px</code>
                </div>
              </div>
            </div>

            {/* Step 1: Dual-Theme Provider Mount */}
            <div
              className={css.workflowSceneLayer}
              data-step-state={
                activeStep === 1
                  ? 'active'
                  : activeStep > 1
                    ? 'before'
                    : 'after'
              }
              aria-hidden={activeStep !== 1}>
              <div className={css.providerMountPreview}>
                <div
                  className={css.providerMiniCard}
                  style={{background: '#f0f0e0', color: '#222614'}}>
                  <span
                    className={css.providerTag}
                    style={{background: '#3e481d', color: '#fff'}}>
                    miyooTheme
                  </span>
                  <strong>{isZh ? '米由相册' : 'MiYoo Album'}</strong>
                  <code>./themes/miyoo</code>
                </div>
                <div
                  className={css.providerMiniCard}
                  style={{background: '#18181B', color: '#F4F4F5'}}>
                  <span
                    className={css.providerTag}
                    style={{background: '#F4F4F5', color: '#0E0E10'}}>
                    canvasTheme
                  </span>
                  <strong>{isZh ? '米由设计' : 'MiYoo Canvas'}</strong>
                  <code>./themes/canvas</code>
                </div>
              </div>
            </div>

            {/* Step 2: 8 Primitives Assembly Board */}
            <div
              className={css.workflowSceneLayer}
              data-step-state={activeStep === 2 ? 'active' : 'after'}
              aria-hidden={activeStep !== 2}>
              <div className={css.primitivesAssemblyBoard}>
                <div className={css.assemblyHeader}>
                  <span>PanelShell · PanelHeader</span>
                  <span className={css.assemblyCloseBtn}>PanelClose ×</span>
                </div>
                <div className={css.assemblyBody}>
                  <div className={css.assemblyPills}>
                    {ALL_EIGHT_PRIMITIVES.map(name => (
                      <span key={name} className={css.assemblyPrimitivePill}>
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-left frosted live command bar */}
          <div className={css.workflowCmdBar}>
            <span className={css.workflowCmdPrompt}>$</span>
            <code key={activeStep} className={css.workflowCmdCode}>
              {current.cmd}
            </code>
          </div>

          {/* Bottom-right seamless inverted-fillet concave notch */}
          <div className={css.workflowNotch}>
            <span className={css.workflowNotchText}>
              {activeStep + 1} of {steps.length}
            </span>
            <div className={css.workflowProgressTrack}>
              <div
                className={css.workflowProgressFill}
                style={{width: `${progressPct}%`}}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * Screen 5: 3-Column Aligned Editorial Showcase (`Brand.` / `Product.` / `Motion.`)
 * ========================================================================== */
function EditorialCollageSection() {
  const {locale} = useLocale();
  const isZh = locale === 'zh-CN';
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);

  const {scrollYProgress} = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.75,
  });

  useEffect(() => {
    const applyProgress = (raw: number) => {
      const p = Math.min(1, Math.max(0, raw));
      const configs = [
        {startY: 20, startBlur: 3, startOpacity: 0.55, endAt: 0.72},
        {startY: 54, startBlur: 5, startOpacity: 0.42, endAt: 0.86},
        {startY: 88, startBlur: 6, startOpacity: 0.34, endAt: 1.0},
      ];
      for (let i = 0; i < configs.length; i++) {
        const el = colRefs.current[i];
        const cfg = configs[i];
        if (!el || !cfg) {
          continue;
        }
        if (reduced) {
          el.style.transform = '';
          el.style.opacity = '';
          el.style.filter = '';
          continue;
        }
        const local = Math.min(1, Math.max(0, p / cfg.endAt));
        const eased = 1 - (1 - local) * (1 - local) * (1 - local);
        const y = cfg.startY * (1 - eased);
        const blur = cfg.startBlur * (1 - eased);
        const opacity = cfg.startOpacity + (1 - cfg.startOpacity) * eased;

        el.style.transform =
          y > 0.2 ? `translate3d(0, ${y.toFixed(1)}px, 0)` : '';
        el.style.opacity = opacity < 0.995 ? opacity.toFixed(3) : '';
        el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : '';
      }
    };

    applyProgress(smoothProgress.get());
    return smoothProgress.on('change', applyProgress);
  }, [smoothProgress, reduced]);

  return (
    <section ref={sectionRef} className={css.collageSection}>
      {/* Top 3-column baseline-aligned display headings */}
      <div className={css.collageHeadingsGrid}>
        <h2 className={css.collageGiantWord}>{isZh ? '品牌' : 'Brand'}</h2>
        <h2 className={css.collageGiantWord}>{isZh ? '产品' : 'Product'}</h2>
        <h2 className={css.collageGiantWord}>{isZh ? '动效' : 'Motion'}</h2>
      </div>

      {/* Middle 3-column strictly aligned visual stages + staggered scroll reveal */}
      <div className={css.collageVisualGrid}>
        {/* Column 1: Brand — Monolingual Type Specimen + Unified Bottom Meta Strip */}
        <div
          ref={el => {
            colRefs.current[0] = el;
          }}
          className={css.collageCol}>
          <div className={`${css.collageStageCard} ${css.collageBrandStage}`}>
            <div className={css.specimenGuideLines} aria-hidden="true">
              <span className={css.specimenRuleTop}>+7%</span>
              <span className={css.specimenRuleBase}>baseline</span>
            </div>
            <div className={css.specimenWordmarkRow}>
              <span className={isZh ? css.specimenCjk : css.specimenLatin}>
                {isZh ? '米由' : 'MiYoó'}
              </span>
            </div>
            <div className={css.collageMetaFooter}>
              <span className={css.collageMetaLead}>
                {isZh ? 'C1 雕版人文体' : 'Plus Jakarta Sans Bold'}
              </span>
              <span className={css.collageMetaValue}>
                {isZh ? '+7% 光学字高' : '+7% optical lift'}
              </span>
            </div>
          </div>

          <div className={css.collageEditorialCopy}>
            <h3>
              {isZh ? '克制而清晰的识别系统' : 'Clear, restrained identity'}
            </h3>
            <p>
              {isZh
                ? '中英文独立字标、+7% 光学上提规则与 Iris Balanced 色盘统一归档在 miyoox.com/brand，与业务 UI 主题严格解耦'
                : 'Independent CJK & Latin wordmarks, +7% optical lift rules, and Iris Balanced tokens live at miyoox.com/brand — separate from product UI themes.'}
            </p>
          </div>
        </div>

        {/* Column 2: Product — 2x4 Workbench Primitives + Unified Bottom Meta Strip */}
        <div
          ref={el => {
            colRefs.current[1] = el;
          }}
          className={css.collageCol}>
          <div className={`${css.collageStageCard} ${css.collageProductStage}`}>
            <div className={css.workbenchCardTop}>
              <span>
                {isZh ? '米由设计 · 工作台' : 'MiYoo Canvas · Workbench'}
              </span>
              <span className={css.workbenchMiniSeg}>
                <i>Light</i>
                <b data-active="true">Dark</b>
              </span>
            </div>
            <div className={css.workbenchPrimitiveGrid}>
              {ALL_EIGHT_PRIMITIVES.map(primitive => (
                <span key={primitive} className={css.workbenchPrimitiveChip}>
                  {primitive}
                </span>
              ))}
            </div>
            <div className={css.collageMetaFooter}>
              <span className={css.collageMetaTokenPair}>
                <i className={css.metaDot8} style={{background: '#3E481D'}} />
                miyooTheme
              </span>
              <span className={css.collageMetaTokenPair}>
                <i className={`${css.metaDot8} ${css.metaDotCanvas}`} />
                canvasTheme
              </span>
            </div>
          </div>

          <div className={css.collageEditorialCopy}>
            <h3>
              {isZh
                ? '服务真实业务的工作台原语'
                : 'Built for real product flows'}
            </h3>
            <p>
              {isZh
                ? '同时支撑米由相册与米由设计，8 个高频面板原语与双业务主题同源打包、按版本交付'
                : 'Shared across MiYoo Album and MiYoo Canvas with 8 compact primitives and dual themes shipped as versioned packages.'}
            </p>
          </div>
        </div>

        {/* Column 3: Motion — Optical Spring Physics Curve + Unified Bottom Meta Strip */}
        <div
          ref={el => {
            colRefs.current[2] = el;
          }}
          className={css.collageCol}>
          <div className={`${css.collageStageCard} ${css.collageMotionStage}`}>
            <svg
              className={css.motionPhysicsSvg}
              viewBox="0 0 360 220"
              fill="none"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient
                  id="miyoo-spring-stroke"
                  x1="20"
                  y1="170"
                  x2="340"
                  y2="70"
                  gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#767480" stopOpacity="0.4" />
                  <stop offset="55%" stopColor="#52505A" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#141318" stopOpacity="0.85" />
                </linearGradient>
              </defs>
              {/* Concentric optical depth rings */}
              <circle
                cx="236"
                cy="92"
                r="74"
                stroke="#767480"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
              <circle
                cx="236"
                cy="92"
                r="48"
                stroke="#767480"
                strokeOpacity="0.22"
                strokeWidth="1"
              />
              <circle
                cx="236"
                cy="92"
                r="22"
                stroke="#141318"
                strokeOpacity="0.28"
                strokeWidth="1.2"
              />
              {/* Rest baseline */}
              <line
                x1="20"
                y1="92"
                x2="340"
                y2="92"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeDasharray="3 5"
              />
              {/* Damped harmonic spring trajectory */}
              <path
                d="M20 168 C 72 168, 92 42, 138 56 C 176 68, 188 112, 224 96 C 254 83, 274 95, 304 92 L 340 92"
                stroke="url(#miyoo-spring-stroke)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Keyframe anchor nodes */}
              <circle cx="20" cy="168" r="4" fill="#767480" />
              <circle cx="138" cy="56" r="4.5" fill="#52505A" />
              <circle cx="236" cy="92" r="5" fill="#764FD1" />
            </svg>

            <div className={css.collageMetaFooter}>
              <div className={css.metaSwatchDots} aria-hidden="true">
                <span style={{background: '#764FD1'}} />
                <span style={{background: '#3E481D'}} />
                <span style={{background: '#141318'}} />
                <span style={{background: '#EFEFF3'}} />
              </div>
              <span className={css.collageMetaValue}>
                {isZh ? '品牌与主题色盘' : 'Brand & theme ramp'}
              </span>
            </div>
          </div>

          <div className={css.collageEditorialCopy}>
            <h3>
              {isZh
                ? '物理阻尼与无障碍降级'
                : 'Spring physics with reduced motion'}
            </h3>
            <p>
              {isZh
                ? '统一使用弹簧阻尼与平滑状态过渡，在减弱动态偏好下自动切换为静态呈现'
                : 'Spring damping and smooth state transitions throughout, automatically respecting reduced-motion preferences.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * Screen 6: Closing Stage
 * ========================================================================== */
function ClosingFocusStage() {
  const {locale, t} = useLocale();
  const {mode} = useThemeMode();
  const isZh = locale === 'zh-CN';

  return (
    <section className={css.closingStageSection}>
      <MiyooSilkShaderCanvas
        variant="closing"
        mode={mode === 'dark' ? 'dark' : 'light'}
        className={css.closingSilkCanvas}
      />

      <div className={css.closingContentCol}>
        <h2 className={css.closingHeadline}>
          <span className={css.closingHeadlineInk}>
            {isZh ? '用同一套系统' : 'Start your next release'}
          </span>
          <span className={css.closingHeadlineMuted}>
            {isZh ? '开启下一次迭代' : 'with MiYoo Design'}
          </span>
        </h2>

        <p className={css.closingSubcopy}>
          {isZh
            ? '通过 @zhoujieh/miyoo-design v0.2.0 接入经过验证的主题、组件与品牌资产'
            : 'Install @zhoujieh/miyoo-design v0.2.0 for production themes, components, and shared brand assets.'}
        </p>

        <div className={css.closingActions}>
          <Link href="/docs/getting-started" className={css.softfocusCtaPill}>
            <span className={css.softfocusCtaBadge} aria-hidden="true">
              <span className={css.softfocusChevrons}>
                <svg
                  width="18"
                  height="10"
                  viewBox="0 0 20 10"
                  fill="none"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M1.625 1.75L4.875 5L1.625 8.25M6.125 1.75L9.375 5L6.125 8.25M10.625 1.75L13.875 5L10.625 8.25M15.125 1.75L18.375 5L15.125 8.25"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
            <span className={css.softfocusCtaText}>
              {isZh ? '开始使用' : t('Get started')}
            </span>
          </Link>

          <a
            href="https://miyoox.com/brand"
            target="_blank"
            rel="noopener noreferrer"
            className={css.closingBrandLink}>
            {isZh
              ? '前往品牌中心 miyoox.com/brand'
              : 'Browse Brand Hub · miyoox.com/brand'}{' '}
            →
          </a>
        </div>
      </div>
    </section>
  );
}

export function MiyooHomeSections({
  coreComponentCount,
}: {
  coreComponentCount: number;
}) {
  return (
    <div className={css.sectionsContainer}>
      <ManifestoAndCapabilities coreComponentCount={coreComponentCount} />
      <ThemeShowcaseStage />
      <StickyFocusWorkflow coreComponentCount={coreComponentCount} />
      <EditorialCollageSection />
      <ClosingFocusStage />
    </div>
  );
}
