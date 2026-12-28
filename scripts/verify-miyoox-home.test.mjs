// Copyright (c) MiYoo.

import {describe, expect, it} from 'vitest';

import {
  evaluateOverflow,
  isGreenDominantColor,
  parseCssColor,
} from './verify-miyoox-home.mjs';

describe('verify-miyoox-home helpers', () => {
  it('parses rgb, rgba, hex, and transparent CSS colors', () => {
    expect(parseCssColor('rgb(34, 197, 94)')).toEqual({
      r: 34,
      g: 197,
      b: 94,
      a: 1,
    });
    expect(parseCssColor('rgba(16, 185, 129, 0.5)')).toEqual({
      r: 16,
      g: 185,
      b: 129,
      a: 0.5,
    });
    expect(parseCssColor('#22c55e')).toEqual({
      r: 34,
      g: 197,
      b: 94,
      a: 1,
    });
    expect(parseCssColor('#0f0')).toEqual({
      r: 0,
      g: 255,
      b: 0,
      a: 1,
    });
    expect(parseCssColor('transparent')).toEqual({r: 0, g: 0, b: 0, a: 0});
    expect(parseCssColor('not-a-color')).toBeNull();
  });

  it('detects green-dominant colors while ignoring low-alpha and neutral/brand colors', () => {
    expect(isGreenDominantColor('rgb(34, 197, 94)')).toBe(true);
    expect(isGreenDominantColor('#10b981')).toBe(true);
    expect(isGreenDominantColor('#16a34a')).toBe(true);
    expect(isGreenDominantColor('#198100')).toBe(true);
    expect(isGreenDominantColor('#388360')).toBe(true);
    expect(isGreenDominantColor('#4fb285')).toBe(true);
    expect(isGreenDominantColor('rgba(34, 197, 94, 0.02)')).toBe(false);
    expect(isGreenDominantColor('#141318')).toBe(false);
    expect(isGreenDominantColor('#f5f5f7')).toBe(false);
    expect(isGreenDominantColor('#635bff')).toBe(false);
    expect(isGreenDominantColor('#ef4444')).toBe(false);
  });

  it('evaluates viewport horizontal overflow with 1px tolerance', () => {
    expect(evaluateOverflow({scrollWidth: 390, innerWidth: 390})).toEqual({
      ok: true,
      overflowPx: 0,
    });
    expect(evaluateOverflow({scrollWidth: 391, innerWidth: 390})).toEqual({
      ok: true,
      overflowPx: 1,
    });
    expect(evaluateOverflow({scrollWidth: 480, innerWidth: 390})).toEqual({
      ok: false,
      overflowPx: 90,
    });
  });
});
