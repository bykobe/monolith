import type { VisionMode } from '../types/brand';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface CmykColor {
  c: number;
  m: number;
  y: number;
  k: number;
}

export interface PantoneMatch {
  code: string;
  name: string;
  hex: string;
}

export type WcagRating = 'AAA' | 'AA' | 'AA Large' | 'Fail';

const PANTONE_SWATCHES: PantoneMatch[] = [
  { code: 'PMS Black 6 C', name: 'Obsidian Ink', hex: '#0D0E11' },
  { code: 'PMS Cool Gray 1 C', name: 'Gallery Alabaster', hex: '#F3F3F1' },
  { code: 'PMS Warm Gray 1 C', name: 'Warm Stone', hex: '#ECEAE4' },
  { code: 'PMS Cool Gray 3 C', name: 'Slate Hairline', hex: '#C8CBD2' },
  { code: 'PMS Cool Gray 8 C', name: 'Graphite Slate', hex: '#636873' },
  { code: 'PMS 2728 C', name: 'Electric Cobalt', hex: '#1D4ED8' },
  { code: 'PMS 286 C', name: 'Studio Blue', hex: '#0033A0' },
  { code: 'PMS 2925 C', name: 'Cerulean Signal', hex: '#0284C7' },
  { code: 'PMS 185 C', name: 'Signal Vermilion', hex: '#DC2626' },
  { code: 'PMS 1795 C', name: 'Swiss Scarlet', hex: '#D22630' },
  { code: 'PMS 355 C', name: 'Forest Sage', hex: '#15803D' },
  { code: 'PMS 130 C', name: 'Marigold Ochre', hex: '#D97706' },
  { code: 'PMS 2685 C', name: 'Deep Indigo', hex: '#3730A3' },
  { code: 'PMS 7541 C', name: 'Mist Canvas', hex: '#F8F9FA' },
  { code: 'PMS 432 C', name: 'Charcoal Steel', hex: '#333F48' },
];

export function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return '#0D0E11';
}

export function isValidHex(hex: string): boolean {
  return /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex.trim());
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function rgbToCmyk({ r, g, b }: RgbColor): CmykColor {
  if (r === 0 && g === 0 && b === 0) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k >= 1) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }
  const c = (1 - rn - k) / (1 - k);
  const m = (1 - gn - k) / (1 - k);
  const y = (1 - bn - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function findNearestPantone(hex: string): PantoneMatch {
  const target = hexToRgb(hex);
  let best = PANTONE_SWATCHES[0];
  let minDistance = Infinity;

  for (const swatch of PANTONE_SWATCHES) {
    const candidate = hexToRgb(swatch.hex);
    const dr = target.r - candidate.r;
    const dg = target.g - candidate.g;
    const db = target.b - candidate.b;
    // Weighted perceptual Euclidean distance
    const dist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
    if (dist < minDistance) {
      minDistance = dist;
      best = swatch;
    }
  }

  return best;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function getWcagRating(ratio: number): WcagRating {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

export function isLightColor(hex: string): boolean {
  return getRelativeLuminance(hex) > 0.36;
}

export function simulateColorVision(hex: string, mode: VisionMode): string {
  if (mode === 'normal') return normalizeHex(hex);
  const { r, g, b } = hexToRgb(hex);

  // Standard Brettel/Machado-inspired 3x3 linear approximation matrices
  const matrices: Record<Exclude<VisionMode, 'normal'>, number[][]> = {
    protanopia: [
      [0.567, 0.433, 0.0],
      [0.558, 0.442, 0.0],
      [0.0, 0.242, 0.758],
    ],
    deuteranopia: [
      [0.625, 0.375, 0.0],
      [0.7, 0.3, 0.0],
      [0.0, 0.3, 0.7],
    ],
    tritanopia: [
      [0.95, 0.05, 0.0],
      [0.0, 0.433, 0.567],
      [0.0, 0.475, 0.525],
    ],
    achromatopsia: [
      [0.299, 0.587, 0.114],
      [0.299, 0.587, 0.114],
      [0.299, 0.587, 0.114],
    ],
  };

  const m = matrices[mode];
  return rgbToHex({
    r: m[0][0] * r + m[0][1] * g + m[0][2] * b,
    g: m[1][0] * r + m[1][1] * g + m[1][2] * b,
    b: m[2][0] * r + m[2][1] * g + m[2][2] * b,
  });
}

export function formatRgbString(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
}

export function formatHslString(hex: string): string {
  const { h, s, l } = rgbToHsl(hexToRgb(hex));
  return `${h}° ${s}% ${l}%`;
}

export function formatCmykString(hex: string): string {
  const { c, m, y, k } = rgbToCmyk(hexToRgb(hex));
  return `${c} / ${m} / ${y} / ${k}`;
}
