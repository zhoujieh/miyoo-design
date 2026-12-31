// Copyright (c) MiYoo.

import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {describe, it, expect, vi, afterEach} from 'vitest';
import {
  render,
  screen,
  fireEvent,
  act,
} from '../../../../internal/test-utils/src/index';
import {canvasTheme} from '../../themes/canvas/canvas.js';
import {MiYooProvider, useMiYooTheme} from '../MiYooProvider';
import {OverlayPortal} from '../OverlayPortal';
import {AnchoredPanel} from '../AnchoredPanel';
import {SettingsGroup, SettingsSheet} from '../SettingsSheet';
import {ChoiceCard} from '../ChoiceCard';
import {SelectableRow} from '../SelectableRow';

const originalInnerWidth = window.innerWidth;
const originalInnerHeight = window.innerHeight;

afterEach(() => {
  delete document.documentElement.dataset.theme;
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: originalInnerWidth,
  });
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: originalInnerHeight,
  });
  vi.restoreAllMocks();
});

describe('OverlayPortal & useMiYooTheme', () => {
  it('inherits canvasTheme and dark mode from MiYooProvider inside document.body', () => {
    function ThemeProbe() {
      const ctx = useMiYooTheme();
      return (
        <span data-testid="probe">
          {ctx?.theme.name}:{ctx?.mode}
        </span>
      );
    }

    const {container} = render(
      <MiYooProvider theme={canvasTheme} mode="dark" reducedMotion="always">
        <OverlayPortal>
          <div data-testid="portaled-content">
            <ThemeProbe />
          </div>
        </OverlayPortal>
      </MiYooProvider>,
    );

    const content = screen.getByTestId('portaled-content');
    expect(container.contains(content)).toBe(false);
    expect(document.body.contains(content)).toBe(true);

    const themeWrapper = content.closest('[data-astryx-theme]');
    expect(themeWrapper).not.toBeNull();
    expect(themeWrapper).toHaveAttribute('data-astryx-theme', 'canvas');
    expect(themeWrapper).toHaveAttribute('data-theme', 'dark');
    expect(screen.getByTestId('probe')).toHaveTextContent('canvas:dark');
  });

  it('observes document.documentElement.dataset.theme when outside a provider', async () => {
    document.documentElement.dataset.theme = 'dark';

    render(
      <OverlayPortal>
        <div data-testid="standalone-portal">overlay</div>
      </OverlayPortal>,
    );

    const getWrapper = () =>
      screen.getByTestId('standalone-portal').closest('[data-astryx-theme]');
    expect(getWrapper()).toHaveAttribute('data-theme', 'dark');

    await act(async () => {
      document.documentElement.dataset.theme = 'light';
      await Promise.resolve();
    });

    expect(getWrapper()).toHaveAttribute('data-theme', 'light');
  });
});

describe('AnchoredPanel', () => {
  it('positions near anchorRect, clamps to viewport, and avoids 100dvh fixed height', () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 800,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 600,
    });

    const {rerender} = render(
      <MiYooProvider theme={canvasTheme} mode="light" reducedMotion="always">
        <AnchoredPanel
          open
          anchorRect={{
            top: 120,
            right: 160,
            bottom: 160,
            left: 100,
            width: 60,
            height: 40,
          }}
          placement="right-start"
          offset={8}
          viewportPadding={12}
          width={280}
          label="Anchored test"
          data-testid="anchored-panel">
          <div>content</div>
        </AnchoredPanel>
      </MiYooProvider>,
    );

    const panel = screen.getByTestId('anchored-panel');
    expect(panel).toHaveAttribute('role', 'dialog');
    expect(panel.style.left).toBe('168px');
    expect(panel.style.top).toBe('120px');
    expect(panel.style.height).not.toBe('100dvh');
    expect(panel.style.maxHeight).toBe('min(680px, calc(100dvh - 24px))');

    // Near the right edge -> clamped strictly inside viewportPadding (800 - 280 - 12 = 508)
    rerender(
      <MiYooProvider theme={canvasTheme} mode="light" reducedMotion="always">
        <AnchoredPanel
          open
          anchorRect={{
            top: 580,
            right: 790,
            bottom: 598,
            left: 740,
            width: 50,
            height: 18,
          }}
          placement="right-start"
          offset={8}
          viewportPadding={12}
          width={280}
          label="Anchored test"
          data-testid="anchored-panel">
          <div>content</div>
        </AnchoredPanel>
      </MiYooProvider>,
    );

    const clamped = screen.getByTestId('anchored-panel');
    expect(Number.parseInt(clamped.style.left, 10)).toBeLessThanOrEqual(508);
    expect(Number.parseInt(clamped.style.left, 10)).toBeGreaterThanOrEqual(12);
    expect(Number.parseInt(clamped.style.top, 10)).toBeGreaterThanOrEqual(12);
    expect(Number.parseInt(clamped.style.top, 10)).toBeLessThanOrEqual(588);
  });

  it('closes on Escape and backdrop click without closing on inner panel click', () => {
    const onClose = vi.fn();

    render(
      <MiYooProvider theme={canvasTheme} mode="dark" reducedMotion="always">
        <AnchoredPanel
          open
          onClose={onClose}
          label="Dismissible"
          data-testid="dismissible-panel">
          <button type="button">Inside</button>
        </AnchoredPanel>
      </MiYooProvider>,
    );

    fireEvent.click(screen.getByRole('button', {name: 'Inside'}));
    expect(onClose).not.toHaveBeenCalled();

    const backdrop = document.querySelector('[data-anchored-panel-backdrop]');
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, {key: 'Escape'});
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('SettingsSheet & SettingsGroup', () => {
  it('switches categories via click and arrow keys and renders semantic group headings', () => {
    render(
      <MiYooProvider theme={canvasTheme} mode="dark" reducedMotion="always">
        <SettingsSheet
          open
          title="Canvas Settings"
          categories={[
            {
              id: 'general',
              label: 'General',
              content: (
                <SettingsGroup title="Appearance">
                  <div>Theme controls</div>
                </SettingsGroup>
              ),
            },
            {
              id: 'shortcuts',
              label: 'Shortcuts',
              content: (
                <SettingsGroup title="Keybindings">
                  <div>Keyboard controls</div>
                </SettingsGroup>
              ),
            },
          ]}
        />
      </MiYooProvider>,
    );

    const sheetTitle = document.querySelector('.ui-settings-sheet-title');
    expect(sheetTitle).toHaveTextContent('Canvas Settings');

    const groupTitle = document.querySelector('.ui-settings-group-title');
    expect(groupTitle).toHaveTextContent('Appearance');
    expect(document.querySelector('.ui-settings-group-card')).not.toBeNull();

    const generalTab = screen.getByRole('tab', {name: 'General'});
    const shortcutsTab = screen.getByRole('tab', {name: 'Shortcuts'});
    expect(generalTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(shortcutsTab);
    expect(shortcutsTab).toHaveAttribute('aria-selected', 'true');
    expect(
      document.querySelector('.ui-settings-group-title'),
    ).toHaveTextContent('Keybindings');

    fireEvent.keyDown(shortcutsTab, {key: 'ArrowUp'});
    expect(generalTab).toHaveAttribute('aria-selected', 'true');
    expect(
      document.querySelector('.ui-settings-group-title'),
    ).toHaveTextContent('Appearance');
  });
});

describe('ChoiceCard & SelectableRow', () => {
  it('exposes radio/checkbox aria-checked and data-selected on ChoiceCard', () => {
    const onSelect = vi.fn();
    render(
      <div>
        <ChoiceCard
          role="radio"
          selected
          label="Compact"
          description="Dense workbench spacing"
          onClick={onSelect}
        />
        <ChoiceCard
          role="checkbox"
          selected={false}
          label="Show grid"
          onClick={onSelect}
        />
      </div>,
    );

    const radio = screen.getByRole('radio', {name: /Compact/});
    expect(radio).toHaveAttribute('aria-checked', 'true');
    expect(radio).toHaveAttribute('data-selected', 'true');
    expect(radio.querySelector('.ui-selection-check')).not.toBeNull();

    const checkbox = screen.getByRole('checkbox', {name: /Show grid/});
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
    expect(checkbox).not.toHaveAttribute('data-selected');

    fireEvent.click(checkbox);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('switches ARIA attributes properly between radio and option on SelectableRow', () => {
    const onSelect = vi.fn();
    render(
      <div>
        <SelectableRow
          role="radio"
          selected
          label="Light"
          meta="L"
          onClick={onSelect}
        />
        <SelectableRow
          role="option"
          selected
          label="Dark"
          meta="D"
          onClick={onSelect}
        />
      </div>,
    );

    const radio = screen.getByRole('radio', {name: /Light/});
    expect(radio).toHaveAttribute('aria-checked', 'true');
    expect(radio).not.toHaveAttribute('aria-selected');
    expect(radio).toHaveAttribute('data-selected', 'true');

    const option = screen.getByRole('option', {name: /Dark/});
    expect(option).toHaveAttribute('aria-selected', 'true');
    expect(option).not.toHaveAttribute('aria-checked');
    expect(option).toHaveAttribute('data-selected', 'true');

    fireEvent.click(option);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe('themes/canvas/canvas.css single-source tokens', () => {
  const cssPath = resolve(
    process.cwd(),
    'packages/miyoo-design/themes/canvas/canvas.css',
  );
  const css = readFileSync(cssPath, 'utf8');

  it('includes light and dark root semantic tokens with high-opacity float & solid cards', () => {
    expect(css).toContain(':root,');
    expect(css).toContain(":root[data-theme='dark']");
    expect(css).toContain('--color-brand-accent: #764FD1;');
    expect(css).toContain('--color-brand-accent: #B091E2;');

    const lightFloatMatch = css.match(
      /--surface-floating-bg:\s*rgb\(250 250 252 \/ (\d+)%\)/,
    );
    const darkFloatMatch = css.match(
      /--surface-floating-bg:\s*rgb\(24 24 28 \/ (\d+)%\)/,
    );
    expect(lightFloatMatch).not.toBeNull();
    expect(darkFloatMatch).not.toBeNull();
    expect(Number(lightFloatMatch![1])).toBeGreaterThanOrEqual(90);
    expect(Number(darkFloatMatch![1])).toBeGreaterThanOrEqual(90);

    expect(css).toContain('--surface-card-bg: #FFFFFF;');
    expect(css).toContain('--surface-card-bg: #232328;');
    expect(css).toContain(
      '--surface-floating-filter: blur(18px) saturate(1.25);',
    );
    expect(css).toContain('prefers-reduced-transparency: reduce');
  });

  it('defines strictly decreasing 5-level semantic typography scale and scaled tiers', () => {
    const extractPx = (name: string) => {
      const m = css.match(new RegExp(`${name}:\\s*([\\d.]+)px;`));
      expect(m, `Missing token ${name}`).not.toBeNull();
      return Number(m![1]);
    };

    const panelTitle = extractPx('--text-panel-title-size');
    const sectionTitle = extractPx('--text-section-title-size');
    const fieldLabel = extractPx('--text-field-label-size');
    const caption = extractPx('--text-caption-size');
    const micro = extractPx('--text-micro-size');

    expect(panelTitle).toBeGreaterThan(sectionTitle);
    expect(sectionTitle).toBeGreaterThan(fieldLabel);
    expect(fieldLabel).toBeGreaterThan(caption);
    expect(caption).toBeGreaterThan(micro);

    expect(css).toContain("[data-font-size='large']");
    expect(css).toContain('--ui-font-scale: 1.15;');
    expect(css).toContain("[data-font-size='xlarge']");
    expect(css).toContain('--ui-font-scale: 1.3;');
  });

  it('defines chart, status, and borderless native Astryx skin tokens', () => {
    for (const token of [
      '--chart-surface',
      '--chart-grid',
      '--chart-axis',
      '--chart-label',
      '--chart-tooltip-bg',
      '--chart-series-1',
      '--chart-series-5',
      '--status-success-bg',
      '--status-success-fg',
      '--status-warning-bg',
      '--status-danger-bg',
      '--status-info-bg',
      '--status-accent-bg',
      '--status-neutral-bg',
      '.astryx-text-input',
      '.astryx-segmented-control',
      '.astryx-popover',
      '.astryx-dialog',
      '.astryx-dropdown-menu',
      '.astryx-context-menu',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('defines 3-level border hierarchy without top white highlight and control radius context', () => {
    expect(css).toContain('--hairline-width: 0.5px;');
    expect(css).toContain('--divider-short-width: 1px;');
    expect(css).toContain('--edge-weak: rgb(24 24 27 / 6%);');
    expect(css).toContain('--edge-weak: rgb(255 255 255 / 8%);');
    expect(css).toContain('--edge-float: rgb(24 24 27 / 8%);');
    expect(css).toContain('--edge-float: rgb(255 255 255 / 16%);');
    expect(css).toContain('--workspace-card-border:');

    const floatBlocks = css.match(/--surface-elevation-float:[^;]+;/g) ?? [];
    expect(floatBlocks.length).toBeGreaterThanOrEqual(2);
    for (const block of floatBlocks) {
      expect(block).toContain('0 0 0 var(--hairline-width) var(--edge-float)');
      expect(block).not.toContain('inset 0 1px 0');
    }

    expect(css).toContain('--control-radius-compact: 6px;');
    expect(css).toContain('--control-radius: 8px;');
    expect(css).toContain('--control-radius-pill: 9999px;');
    expect(css).toContain('--control-inset: 3px;');
    expect(css).toContain('--rounded-sm: 4px;');
    expect(css).toContain('--rounded-md: 8px;');
    expect(css).toContain('--rounded-lg: 12px;');
    expect(css).toContain('--rounded-panel: 22px;');
    expect(css).toContain('--rounded-full: 9999px;');

    expect(css).toContain("[data-control-density='compact']");
    expect(css).toContain('.ui-inspector');
    expect(css).toContain('.ui-panel-grid');
    expect(css).toContain('--control-radius: var(--control-radius-compact');
  });

  it('lowers specificity of native input background rules and excludes composite shells', () => {
    expect(css).toContain(':where(');
    expect(css).toContain(':not(:is(.ui-field, .canvas-comment-input) *)');
    expect(css).toContain('background-color: transparent;');
  });

  it('defines primitive polarity, thumb/border/scroll, and liquid-glass material tokens with reduced-transparency fallback', () => {
    for (const token of [
      '--canvas-shell-bg',
      '--canvas-bg',
      '--canvas-dot',
      '--color-pure-black: #000000;',
      '--color-pure-white: #FFFFFF;',
      '--color-on-solid: #FFFFFF;',
      '--surface-thumb-bg: #FFFFFF;',
      '--surface-thumb-bg: #4A4A50;',
      '--surface-card-border: var(--edge-weak);',
      '--surface-card-border: rgb(255 255 255 / 12%);',
      '--edge-scroll: var(--edge-weak);',
      '--edge-scroll: rgb(255 255 255 / 6%);',
      '--edge-shadow-soft: rgb(0 0 0 / 6%);',
      '--surface-liquid-glass-bg:',
      '--surface-liquid-glass-filter: blur(32px) saturate(1.75);',
      '--surface-liquid-glass-shadow:',
      '--surface-liquid-glass-bubble-bg:',
      '--surface-liquid-glass-bubble-shadow:',
    ]) {
      expect(css).toContain(token);
    }

    const supportsBlock = css.match(
      /@supports not \(\s*\(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter: blur\(1px\)\)\s*\)\s*\{[\s\S]*?\n\}/,
    );
    const reducedBlock = css.match(
      /@media \(prefers-reduced-transparency: reduce\)\s*\{[\s\S]*?\n\}/,
    );
    expect(supportsBlock).not.toBeNull();
    expect(reducedBlock).not.toBeNull();

    for (const fallback of [supportsBlock![0], reducedBlock![0]]) {
      expect(fallback).toContain(
        '--surface-floating-bg: var(--surface-floating-opaque);',
      );
      expect(fallback).toContain(
        '--surface-liquid-glass-bg: var(--surface-floating-opaque);',
      );
      expect(fallback).toContain('--surface-liquid-glass-filter: none;');
      expect(fallback).toContain(':root[data-canvas-bg]');
    }

    // Fallbacks must come after all global tone preset blocks
    const lastToneIndex = css.lastIndexOf("[data-canvas-bg='sage']");
    expect(lastToneIndex).toBeGreaterThan(-1);
    expect(css.indexOf('@supports not (')).toBeGreaterThan(lastToneIndex);
    expect(
      css.indexOf('@media (prefers-reduced-transparency: reduce)'),
    ).toBeGreaterThan(lastToneIndex);
  });

  it('defines 5 global workbench tones (light/dark) penetrating OverlayPortal with WCAG AA >= 4.5 contrast and 6 swatch previews', () => {
    const hexToRgb = (hex: string): [number, number, number] => {
      const normalized = hex.replace('#', '');
      return [
        parseInt(normalized.slice(0, 2), 16),
        parseInt(normalized.slice(2, 4), 16),
        parseInt(normalized.slice(4, 6), 16),
      ];
    };
    const relativeLuminance = ([r, g, b]: [number, number, number]) => {
      const channel = (v: number) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const contrastRatio = (fg: string, bg: string) => {
      const l1 = relativeLuminance(hexToRgb(fg));
      const l2 = relativeLuminance(hexToRgb(bg));
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };

    const readVar = (block: string, name: string): string | null => {
      const m = block.match(new RegExp(`${name}:\\s*([^;]+);`));
      return m ? m[1].trim() : null;
    };

    const presets = ['pure', 'soft', 'warm', 'cool', 'sage'] as const;
    const defaultText = {
      light: {primary: '#18181B', secondary: '#52525B'},
      dark: {primary: '#F4F4F5', secondary: '#A8A8B3'},
    };

    for (const id of presets) {
      const lightRe = new RegExp(
        `:root:not\\(\\[data-theme='dark'\\]\\)\\[data-canvas-bg='${id}'\\],[\\s\\S]*?\\{([^}]+)\\}`,
      );
      const darkRe = new RegExp(
        `:root\\[data-theme='dark'\\]\\[data-canvas-bg='${id}'\\],[\\s\\S]*?\\{([^}]+)\\}`,
      );

      const lightFull = css.match(lightRe);
      const darkFull = css.match(darkRe);
      expect(lightFull, `Missing light tone block for ${id}`).not.toBeNull();
      expect(darkFull, `Missing dark tone block for ${id}`).not.toBeNull();

      // Both light and dark selectors must penetrate OverlayPortal [data-astryx-theme='canvas']
      expect(lightFull![0]).toContain(
        `:root:not([data-theme='dark'])[data-canvas-bg='${id}']`,
      );
      expect(lightFull![0]).toContain(
        `[data-astryx-theme='canvas']:not([data-theme='dark'])`,
      );
      expect(darkFull![0]).toContain(
        `:root[data-theme='dark'][data-canvas-bg='${id}']`,
      );
      expect(darkFull![0]).toContain(
        `[data-astryx-theme='canvas']:not([data-theme='light'])`,
      );

      for (const [mode, body] of [
        ['light', lightFull![1]],
        ['dark', darkFull![1]],
      ] as const) {
        const bgBody = readVar(body, '--color-background-body');
        const canvasBg = readVar(body, '--canvas-bg');
        const floatingBg = readVar(body, '--surface-floating-bg');
        const floatingOpaque = readVar(body, '--surface-floating-opaque');
        const cardBg = readVar(body, '--surface-card-bg');
        const border = readVar(body, '--color-border');

        expect(bgBody, `${id}/${mode} --color-background-body`).not.toBeNull();
        expect(canvasBg, `${id}/${mode} --canvas-bg`).not.toBeNull();
        expect(
          floatingBg,
          `${id}/${mode} --surface-floating-bg`,
        ).not.toBeNull();
        expect(
          floatingOpaque,
          `${id}/${mode} --surface-floating-opaque`,
        ).not.toBeNull();
        expect(cardBg, `${id}/${mode} --surface-card-bg`).not.toBeNull();
        expect(border, `${id}/${mode} --color-border`).not.toBeNull();

        const alphaMatch = floatingBg!.match(/\/\s*(\d+)%\)/);
        expect(alphaMatch, `${id}/${mode} floating alpha`).not.toBeNull();
        expect(Number(alphaMatch![1])).toBeGreaterThanOrEqual(90);

        const textPrimary =
          readVar(body, '--color-text-primary') ?? defaultText[mode].primary;
        const textSecondary =
          readVar(body, '--color-text-secondary') ??
          defaultText[mode].secondary;

        for (const [surfaceName, bgHex] of [
          ['body', bgBody!],
          ['card', cardBg!],
          ['floating-opaque', floatingOpaque!],
        ] as const) {
          expect(
            contrastRatio(textPrimary, bgHex),
            `${id}/${mode} text-primary vs ${surfaceName}`,
          ).toBeGreaterThanOrEqual(4.5);
          expect(
            contrastRatio(textSecondary, bgHex),
            `${id}/${mode} text-secondary vs ${surfaceName}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }

    for (const swatch of ['default', 'pure', 'soft', 'warm', 'cool', 'sage']) {
      const lightSwatch = css.match(
        new RegExp(`\\[data-canvas-bg-swatch='${swatch}'\\]\\s*\\{([^}]+)\\}`),
      );
      const darkSwatch = css.match(
        new RegExp(
          `:root\\[data-theme='dark'\\] \\[data-canvas-bg-swatch='${swatch}'\\],[\\s\\S]*?\\{([^}]+)\\}`,
        ),
      );
      expect(lightSwatch, `Missing light swatch ${swatch}`).not.toBeNull();
      expect(darkSwatch, `Missing dark swatch ${swatch}`).not.toBeNull();

      for (const [mode, body] of [
        ['light', lightSwatch![1]],
        ['dark', darkSwatch![1]],
      ] as const) {
        expect(body, `${swatch}/${mode} --canvas-swatch`).toContain(
          '--canvas-swatch:',
        );
        expect(body, `${swatch}/${mode} --canvas-swatch-dot`).toContain(
          '--canvas-swatch-dot:',
        );
        expect(body, `${swatch}/${mode} --canvas-swatch-label`).toContain(
          '--canvas-swatch-label:',
        );
        expect(
          body,
          `${swatch}/${mode} --canvas-swatch-label-active`,
        ).toContain('--canvas-swatch-label-active:');
        expect(body, `${swatch}/${mode} --canvas-swatch-ring`).toContain(
          '--canvas-swatch-ring:',
        );
        expect(
          body,
          `${swatch}/${mode} must not hardcode background-color`,
        ).not.toContain('background-color:');
      }
    }
  });
});

describe('themes/workbench.css interaction state unification', () => {
  const workbenchPath = resolve(
    process.cwd(),
    'packages/miyoo-design/themes/workbench.css',
  );
  const css = readFileSync(workbenchPath, 'utf8');

  it('removes SectionHeader hover grey fill', () => {
    const match = css.match(/button\.ui-section-header:hover\s*\{([^}]+)\}/);
    expect(match).not.toBeNull();
    expect(match![1]).toContain('background-color: transparent;');
  });

  it('preserves solid ToolButton active background on hover and unifies disabled states', () => {
    expect(css).toContain(
      ".ui-tool-button:hover:not(:disabled):not([aria-disabled='true']):not([aria-pressed='true']):not([data-active='true'])",
    );
    expect(css).toContain(
      ".ui-tool-button[aria-pressed='true']:hover:not(:disabled):not([aria-disabled='true'])",
    );
    expect(css).toContain(
      ".ui-tool-button[data-active='true']:hover:not(:disabled):not([aria-disabled='true'])",
    );
    expect(css).toContain(".ui-tool-button[aria-disabled='true']");
    expect(css).toContain('opacity: 0.4;');
  });

  it('applies concentric Segmented thumb formula and pill shape', () => {
    expect(css).toContain(
      'calc(var(--control-radius, 8px) - var(--control-inset, 3px))',
    );
    expect(css).toContain(".ui-segmented[data-shape='pill']");
    expect(css).toContain('var(--control-radius-pill, 9999px)');
  });

  it('separates ListRow hover from selected/disabled states and respects data-has-pill', () => {
    expect(css).toContain(
      ".ui-list-row:hover:not(:disabled):not([aria-disabled='true']):not([data-selected]):not([data-selected='true']):not([aria-selected='true'])",
    );
    expect(css).toContain("[data-has-pill='true'] .ui-list-row:hover");
  });

  it('wires --surface-thumb-bg on Segmented thumb and hairline --surface-card-border on SettingsGroup card', () => {
    const thumbBlock = css.match(/\.ui-segment-thumb\s*\{([^}]+)\}/);
    expect(thumbBlock).not.toBeNull();
    expect(thumbBlock![1]).toContain(
      'background-color: var(--surface-thumb-bg, var(--color-background-surface, #ffffff));',
    );

    const cardBlock = css.match(/\.ui-settings-group-card\s*\{([^}]+)\}/);
    expect(cardBlock).not.toBeNull();
    expect(cardBlock![1]).toContain(
      'box-shadow: inset 0 0 0 var(--hairline-width, 0.5px)',
    );
    expect(cardBlock![1]).toContain(
      'var(--surface-card-border, var(--edge-weak))',
    );
  });
});
