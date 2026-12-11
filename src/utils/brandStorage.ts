import type { BrandFilter, BrandPageId, BrandProfile, ColorSwatch } from '../types/brand';
import { BRANDBOOK_NAV_PAGES, DEFAULT_BRAND, PRESET_SYMBOLS } from '../data/defaultBrand';
import { normalizeHex } from './colorMath';
import { sanitizeSvgMarkup } from './brandExporters';

export function slugifyBrandName(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'untitled-brand';
}

export function formatShortDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export interface CreateBrandInput {
  name: string;
  symbolSvg: string;
  wordmarkSvg?: string;
  colors: string[];
}

export function createBrandbookFromInput(
  input: CreateBrandInput,
  existing: BrandProfile[]
): BrandProfile {
  const cleanName = input.name.trim() || 'Acme Studio';
  const baseSlug = slugifyBrandName(cleanName);
  let slug = baseSlug;
  let counter = 2;
  while (existing.some((b) => b.slug === slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const sanitizedSymbol = sanitizeSvgMarkup(input.symbolSvg) || PRESET_SYMBOLS[1].svg;
  const sanitizedWordmark = input.wordmarkSvg ? sanitizeSvgMarkup(input.wordmarkSvg) : undefined;
  const validColors = input.colors.filter(Boolean).map(normalizeHex);
  const accentColor = validColors[0] || '#1423F0';
  const today = formatShortDate();

  const swatches: ColorSwatch[] =
    validColors.length > 0
      ? [
          ...validColors.map((hex, i) => ({
            id: `custom-${i}`,
            name: i === 0 ? 'Primary' : `Accent ${i + 1}`,
            token: i === 0 ? 'accent' : `accent-${i + 1}`,
            hex,
            role: 'primary' as const,
            proportion: Math.round(60 / validColors.length),
            usage: i === 0 ? 'Signature brand surface' : 'Secondary identity swatch',
          })),
          {
            id: 'ink',
            name: 'Ink',
            token: 'ink',
            hex: '#0A0A0A',
            role: 'neutral',
            proportion: 20,
            usage: 'Primary text and monochrome mark',
          },
          {
            id: 'canvas',
            name: 'Canvas',
            token: 'canvas',
            hex: '#F4F4F4',
            role: 'neutral',
            proportion: 20,
            usage: 'Editorial background',
          },
        ]
      : [
          {
            id: 'accent',
            name: 'Cobalt',
            token: 'accent',
            hex: accentColor,
            role: 'primary',
            proportion: 30,
            usage: 'Signature brand surface',
          },
          {
            id: 'ink',
            name: 'Ink',
            token: 'ink',
            hex: '#0A0A0A',
            role: 'neutral',
            proportion: 35,
            usage: 'Primary text',
          },
          {
            id: 'canvas',
            name: 'Canvas',
            token: 'canvas',
            hex: '#F4F4F4',
            role: 'neutral',
            proportion: 35,
            usage: 'Editorial canvas',
          },
        ];

  return {
    ...DEFAULT_BRAND,
    id: `${slug}-${Date.now().toString(36)}`,
    slug,
    name: cleanName,
    status: 'draft',
    createdAt: today,
    updatedAt: today,
    accentColor,
    domain: `${slug}.com`,
    tagline: `${cleanName} identity guidelines.`,
    symbolSvg: sanitizedSymbol,
    wordmarkSvg: sanitizedWordmark || undefined,
    colors: swatches,
  };
}

export function filterBrandbooks(books: BrandProfile[], filter: BrandFilter): BrandProfile[] {
  if (filter === 'published') return books.filter((b) => b.status === 'published');
  if (filter === 'drafts') return books.filter((b) => b.status === 'draft');
  return books;
}

export function getAdjacentPage(
  current: BrandPageId,
  direction: 'prev' | 'next'
): BrandPageId {
  const index = BRANDBOOK_NAV_PAGES.findIndex((p) => p.id === current);
  if (index === -1) return 'symbol-logo';
  const targetIndex =
    direction === 'next'
      ? (index + 1) % BRANDBOOK_NAV_PAGES.length
      : (index - 1 + BRANDBOOK_NAV_PAGES.length) % BRANDBOOK_NAV_PAGES.length;
  return BRANDBOOK_NAV_PAGES[targetIndex].id;
}
