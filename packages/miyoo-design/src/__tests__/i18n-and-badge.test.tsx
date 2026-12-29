// Copyright (c) MiYoo.

import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {describe, it, expect} from 'vitest';
import {render, screen} from '../../../../internal/test-utils/src/index';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {Badge} from '@astryxdesign/core/Badge';
import {MiYooProvider} from '../MiYooProvider';
import {OverlayPortal} from '../OverlayPortal';

const SOFT_VARIANTS = [
  'soft',
  'soft-info',
  'soft-success',
  'soft-warning',
  'soft-error',
] as const;

type RGBA = [number, number, number, number];

function parseColor(raw: string): RGBA {
  const value = raw.trim();
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return [r, g, b, a];
  }
  const rgbMatch = value.match(
    /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)%\s*\)$/,
  );
  if (rgbMatch) {
    return [
      Number(rgbMatch[1]),
      Number(rgbMatch[2]),
      Number(rgbMatch[3]),
      Number(rgbMatch[4]) / 100,
    ];
  }
  throw new Error(`Unsupported color format: ${raw}`);
}

function composite(fg: RGBA, bg: RGBA): RGBA {
  const a = fg[3];
  return [
    fg[0] * a + bg[0] * (1 - a),
    fg[1] * a + bg[1] * (1 - a),
    fg[2] * a + bg[2] * (1 - a),
    1,
  ];
}

function relativeLuminance(rgb: RGBA): number {
  const [r, g, b] = rgb.slice(0, 3).map(channel => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: RGBA, bg: RGBA): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('MiYooProvider i18n defaults & overrides', () => {
  it('renders Chinese required/optional labels by default for TextInput and TextArea', () => {
    render(
      <MiYooProvider>
        <TextInput label="项目名称" isRequired />
        <TextInput label="备注" isOptional />
        <TextArea label="需求描述" isRequired />
        <TextArea label="补充说明" isOptional />
      </MiYooProvider>,
    );

    expect(screen.getAllByText(/必填/)).toHaveLength(2);
    expect(screen.getAllByText(/可选/)).toHaveLength(2);
    expect(screen.queryByText(/Required/)).toBeNull();
    expect(screen.queryByText(/Optional/)).toBeNull();
  });

  it('supports sparse per-locale overrides on top of the built-in zh-CN catalog', () => {
    render(
      <MiYooProvider overrides={{'zh-CN': {'@astryx.field.required': '必选'}}}>
        <TextInput label="所属项目" isRequired />
        <TextInput label="备注" isOptional />
      </MiYooProvider>,
    );

    expect(screen.getByText(/必选/)).toBeInTheDocument();
    expect(screen.getByText(/可选/)).toBeInTheDocument();
  });

  it('merges consumer zh-CN messages without losing built-in defaults', () => {
    render(
      <MiYooProvider messages={{'zh-CN': {'@astryx.field.required': '必需'}}}>
        <TextInput label="名称" isRequired />
        <TextInput label="说明" isOptional />
      </MiYooProvider>,
    );

    expect(screen.getByText(/必需/)).toBeInTheDocument();
    expect(screen.getByText(/可选/)).toBeInTheDocument();
  });

  it('switches back to English labels when locale="en"', () => {
    render(
      <MiYooProvider locale="en">
        <TextInput label="Project Name" isRequired />
        <TextArea label="Description" isOptional />
      </MiYooProvider>,
    );

    expect(screen.getByText(/Required/)).toBeInTheDocument();
    expect(screen.getByText(/Optional/)).toBeInTheDocument();
    expect(screen.queryByText(/必填/)).toBeNull();
  });

  it('preserves default zh-CN and custom locale/overrides inside OverlayPortal', () => {
    const {rerender} = render(
      <MiYooProvider>
        <OverlayPortal>
          <TextInput label="弹窗字段" isRequired />
        </OverlayPortal>
      </MiYooProvider>,
    );

    const input = screen.getByLabelText(/弹窗字段/);
    expect(document.body.contains(input)).toBe(true);
    expect(screen.getByText(/必填/)).toBeInTheDocument();

    rerender(
      <MiYooProvider locale="en">
        <OverlayPortal>
          <TextInput label="Dialog Field" isRequired />
        </OverlayPortal>
      </MiYooProvider>,
    );

    expect(screen.getByText(/Required/)).toBeInTheDocument();
    expect(screen.queryByText(/必填/)).toBeNull();

    rerender(
      <MiYooProvider overrides={{'zh-CN': {'@astryx.field.required': '必选'}}}>
        <OverlayPortal>
          <TextInput label="弹窗字段" isRequired />
        </OverlayPortal>
      </MiYooProvider>,
    );

    expect(screen.getByText(/必选/)).toBeInTheDocument();
  });
});

describe('Badge soft variants (canvas & miyoo themes)', () => {
  it('renders data-variant attributes for all soft variants', () => {
    render(
      <div>
        {SOFT_VARIANTS.map(variant => (
          <Badge key={variant} variant={variant} label={variant} />
        ))}
      </div>,
    );

    for (const variant of SOFT_VARIANTS) {
      const badge = screen.getByText(variant).closest('.astryx-badge');
      expect(badge).not.toBeNull();
      expect(badge).toHaveAttribute('data-variant', variant);
    }
  });

  it('emits soft badge CSS rules and BadgeVariantMap declarations for both themes', () => {
    for (const themeName of ['canvas', 'miyoo'] as const) {
      const css = readFileSync(
        resolve(
          process.cwd(),
          `packages/miyoo-design/themes/${themeName}/${themeName}.css`,
        ),
        'utf8',
      );
      const variantsDts = readFileSync(
        resolve(
          process.cwd(),
          `packages/miyoo-design/themes/${themeName}/${themeName}.variants.d.ts`,
        ),
        'utf8',
      );

      expect(variantsDts).toContain(
        "declare module '@astryxdesign/core/Badge'",
      );
      for (const variant of SOFT_VARIANTS) {
        expect(css).toContain(`.astryx-badge[data-variant="${variant}"]`);
        expect(variantsDts).toContain(`'${variant}': true;`);
      }
    }
  });

  it('meets >= 4.5:1 WCAG contrast for all soft badge pairs in light and dark modes', () => {
    const cases: Array<{
      name: string;
      surface: string;
      fg: string;
      bg: string;
    }> = [
      // canvas light (#FFFFFF surface)
      {
        name: 'canvas light soft',
        surface: '#FFFFFF',
        fg: '#52525B',
        bg: 'rgb(120 120 128 / 16%)',
      },
      {
        name: 'canvas light soft-info',
        surface: '#FFFFFF',
        fg: '#0066B8',
        bg: 'rgb(0 155 255 / 12%)',
      },
      {
        name: 'canvas light soft-success',
        surface: '#FFFFFF',
        fg: '#246447',
        bg: 'rgb(56 131 96 / 12%)',
      },
      {
        name: 'canvas light soft-warning',
        surface: '#FFFFFF',
        fg: '#8A5A10',
        bg: 'rgb(183 121 31 / 12%)',
      },
      {
        name: 'canvas light soft-error',
        surface: '#FFFFFF',
        fg: '#B52B10',
        bg: 'rgb(242 72 34 / 12%)',
      },
      // canvas dark (#1A1A1D surface)
      {
        name: 'canvas dark soft',
        surface: '#1A1A1D',
        fg: '#A8A8B3',
        bg: 'rgb(120 120 128 / 28%)',
      },
      {
        name: 'canvas dark soft-info',
        surface: '#1A1A1D',
        fg: '#7AC9FF',
        bg: 'rgb(61 176 255 / 16%)',
      },
      {
        name: 'canvas dark soft-success',
        surface: '#1A1A1D',
        fg: '#7DD3AC',
        bg: 'rgb(79 178 133 / 16%)',
      },
      {
        name: 'canvas dark soft-warning',
        surface: '#1A1A1D',
        fg: '#E9BE6A',
        bg: 'rgb(217 164 65 / 16%)',
      },
      {
        name: 'canvas dark soft-error',
        surface: '#1A1A1D',
        fg: '#FF947B',
        bg: 'rgb(255 112 80 / 16%)',
      },
      // miyoo light (#ffffff surface)
      {
        name: 'miyoo light soft',
        surface: '#ffffff',
        fg: '#3e481d',
        bg: '#3e481d0f',
      },
      {
        name: 'miyoo light soft-info',
        surface: '#ffffff',
        fg: '#2e4a6e',
        bg: '#3a5e8c33',
      },
      {
        name: 'miyoo light soft-success',
        surface: '#ffffff',
        fg: '#3d7a00',
        bg: '#4d990020',
      },
      {
        name: 'miyoo light soft-warning',
        surface: '#ffffff',
        fg: '#836700',
        bg: '#f2c00020',
      },
      {
        name: 'miyoo light soft-error',
        surface: '#ffffff',
        fg: '#cc0000',
        bg: '#fd000020',
      },
      // miyoo dark (#1a1c14 surface)
      {
        name: 'miyoo dark soft',
        surface: '#1a1c14',
        fg: '#c0cba9',
        bg: '#c0cba91a',
      },
      {
        name: 'miyoo dark soft-info',
        surface: '#1a1c14',
        fg: '#8dbce0',
        bg: '#3a5e8c33',
      },
      {
        name: 'miyoo dark soft-success',
        surface: '#1a1c14',
        fg: '#80d43a',
        bg: '#6dbf2a20',
      },
      {
        name: 'miyoo dark soft-warning',
        surface: '#1a1c14',
        fg: '#ffe08b',
        bg: '#f6d06620',
      },
      {
        name: 'miyoo dark soft-error',
        surface: '#1a1c14',
        fg: '#ff7a7a',
        bg: '#ff5c5c20',
      },
    ];

    for (const {name, surface, fg, bg} of cases) {
      const compositedBg = composite(parseColor(bg), parseColor(surface));
      const ratio = contrastRatio(parseColor(fg), compositedBg);
      expect(
        ratio,
        `${name} contrast ${ratio.toFixed(2)} < 4.5`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
