import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeHex,
  isValidHex,
  hexToRgb,
  rgbToHsl,
  rgbToCmyk,
  getContrastRatio,
  getWcagRating,
  findNearestPantone,
  simulateColorVision,
} from './colorMath';

test('normalizeHex handles 3-char and 6-char hex values', () => {
  assert.equal(normalizeHex('#fff'), '#FFFFFF');
  assert.equal(normalizeHex('1d4ed8'), '#1D4ED8');
  assert.equal(normalizeHex('invalid'), '#0D0E11');
  assert.equal(isValidHex('#1D4ED8'), true);
  assert.equal(isValidHex('#12345'), false);
});

test('hexToRgb and rgbToHsl convert primary colors accurately', () => {
  const rgb = hexToRgb('#1D4ED8');
  assert.deepEqual(rgb, { r: 29, g: 78, b: 216 });
  const hsl = rgbToHsl(rgb);
  assert.equal(hsl.h, 224);
  assert.equal(hsl.s, 76);
  assert.equal(hsl.l, 48);
});

test('rgbToCmyk handles pure black and white accurately', () => {
  assert.deepEqual(rgbToCmyk({ r: 0, g: 0, b: 0 }), { c: 0, m: 0, y: 0, k: 100 });
  assert.deepEqual(rgbToCmyk({ r: 255, g: 255, b: 255 }), { c: 0, m: 0, y: 0, k: 0 });
});

test('getContrastRatio and getWcagRating compute exact WCAG AA/AAA ratios', () => {
  assert.equal(getContrastRatio('#FFFFFF', '#000000'), 21);
  assert.equal(getWcagRating(21), 'AAA');
  const cobaltOnWhite = getContrastRatio('#1D4ED8', '#FFFFFF');
  assert.ok(cobaltOnWhite >= 6.5);
  assert.equal(getWcagRating(cobaltOnWhite), 'AA');
  assert.equal(getWcagRating(3.5), 'AA Large');
  assert.equal(getWcagRating(1.8), 'Fail');
});

test('findNearestPantone returns expected Pantone match', () => {
  const match = findNearestPantone('#1D4ED8');
  assert.equal(match.code, 'PMS 2728 C');
});

test('simulateColorVision converts to grayscale in achromatopsia', () => {
  const gray = simulateColorVision('#DC2626', 'achromatopsia');
  const rgb = hexToRgb(gray);
  assert.equal(rgb.r, rgb.g);
  assert.equal(rgb.g, rgb.b);
});
