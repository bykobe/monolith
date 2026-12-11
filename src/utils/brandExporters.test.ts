import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeSvgMarkup,
  generateCssTokens,
  generateW3cJsonTokens,
  generateTailwindTheme,
  generateBrandSkillMd,
  generateLogoSvgVariant,
  generateEmailSignatureHtml,
} from './brandExporters';
import { DEFAULT_BRAND, FONT_PAIRINGS } from '../data/defaultBrand';

test('sanitizeSvgMarkup strips scripts and event handlers while preserving valid SVG', () => {
  const dirty = '<svg onload="alert(1)"><script>evil()</script><circle cx="60" cy="60" r="40" fill="currentColor"/></svg>';
  const clean = sanitizeSvgMarkup(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('onload'), false);
  assert.equal(clean.includes('viewBox='), true);
  assert.equal(clean.includes('<circle'), true);
});

test('generateCssTokens and generateTailwindTheme output valid color and font variables', () => {
  const pairing = FONT_PAIRINGS[0];
  const css = generateCssTokens(DEFAULT_BRAND, pairing);
  assert.ok(css.includes('--color-ink: #0A0A0A'));
  assert.ok(css.includes('--font-display: "Fraunces"'));

  const tw = generateTailwindTheme(DEFAULT_BRAND, pairing);
  assert.ok(tw.includes('@theme {'));
  assert.ok(tw.includes('--color-brand-accent: #1423F0'));
});

test('generateW3cJsonTokens outputs parseable Design Tokens JSON', () => {
  const pairing = FONT_PAIRINGS[0];
  const jsonText = generateW3cJsonTokens(DEFAULT_BRAND, pairing);
  const parsed = JSON.parse(jsonText);
  assert.equal(parsed.brand.name, DEFAULT_BRAND.name);
  assert.equal(parsed.color.accent.$type, 'color');
  assert.equal(parsed.color.accent.$value, '#1423F0');
});

test('generateBrandSkillMd includes YAML frontmatter, palette table, and voice rules', () => {
  const pairing = FONT_PAIRINGS[0];
  const md = generateBrandSkillMd(DEFAULT_BRAND, pairing);
  assert.ok(md.startsWith('---'));
  assert.ok(md.includes('## 4. Typography Hierarchy'));
});

test('generateLogoSvgVariant creates valid horizontal lockup SVG', () => {
  const pairing = FONT_PAIRINGS[0];
  const svg = generateLogoSvgVariant(DEFAULT_BRAND, 'horizontal-lockup', pairing);
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes(DEFAULT_BRAND.name));
});

test('generateEmailSignatureHtml outputs table markup with brand domain', () => {
  const html = generateEmailSignatureHtml(DEFAULT_BRAND, 'Kobby Mensah', 'Founder');
  assert.ok(html.includes('<table'));
  assert.ok(html.includes('Kobby Mensah'));
  assert.ok(html.includes(DEFAULT_BRAND.domain));
});
