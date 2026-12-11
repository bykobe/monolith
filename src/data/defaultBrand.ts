import type { BrandPageId, BrandProfile, FontPairing, NavItemSpec, PresetSymbol } from '../types/brand';

export const SYMBL_HEAD_MARK_SVG = `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path fill-rule="evenodd" clip-rule="evenodd" d="M24 28C24 19.1634 31.1634 12 40 12H64C86.0914 12 104 29.9086 104 52V66L112 78H96V98C96 104.627 90.6274 110 84 110H40C31.1634 110 24 102.837 24 94V28ZM68 42H84V58H68V42Z" fill="currentColor"/>
</svg>`;

export const MENADZE_LOOP_SVG = `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M18 38C40 38 48 56 48 82C48 56 58 42 70 42C82 42 88 54 88 82" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M68 62C68 50 78 42 90 42C100 42 104 52 104 68V84" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const PRESET_SYMBOLS: PresetSymbol[] = [
  {
    id: 'menadze-loop',
    name: 'Menadze Loop',
    description: 'Continuous geometric ribbon letterform.',
    svg: MENADZE_LOOP_SVG,
  },
  {
    id: 'symbl-head',
    name: 'Symbl Monolith',
    description: 'Minimal geometric profile mark.',
    svg: SYMBL_HEAD_MARK_SVG,
  },
  {
    id: 'symbl-prism',
    name: 'Prism Grid',
    description: 'Four-quadrant Swiss modular aperture.',
    svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="14" y="14" width="40" height="40" rx="8" fill="currentColor"/>
  <rect x="66" y="14" width="40" height="40" rx="20" fill="currentColor"/>
  <rect x="14" y="66" width="40" height="40" rx="20" fill="currentColor"/>
  <path d="M66 66H106V86C106 97.0457 97.0457 106 86 106H66V66Z" fill="currentColor"/>
</svg>`,
  },
  {
    id: 'monolith-arch',
    name: 'Monolith Arch',
    description: 'Architectural portal proportion.',
    svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path fill-rule="evenodd" clip-rule="evenodd" d="M20 102V54C20 31.9086 37.9086 14 60 14C82.0914 14 100 31.9086 100 54V102H74V56C74 48.268 67.732 42 60 42C52.268 42 46 48.268 46 56V102H20Z" fill="currentColor"/>
  <rect x="52" y="72" width="16" height="30" fill="currentColor"/>
</svg>`,
  },
];

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'fraunces-dmsans',
    label: 'Fraunces + DM Sans',
    displayFont: 'Fraunces',
    bodyFont: 'DM Sans',
    monoFont: 'JetBrains Mono',
    classification: 'Editorial Optical Serif',
    notes: 'High-contrast editorial serif headlines paired with crisp geometric UI sans.',
  },
  {
    id: 'bricolage-jakarta',
    label: 'Bricolage + Jakarta',
    displayFont: 'Bricolage Grotesque',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'JetBrains Mono',
    classification: 'Contemporary Neo-Grotesque',
    notes: 'Expressive geometric display forms balanced with clean tabular sans.',
  },
  {
    id: 'archivo-public',
    label: 'Archivo + Public Sans',
    displayFont: 'Archivo',
    bodyFont: 'Public Sans',
    monoFont: 'JetBrains Mono',
    classification: 'Swiss Industrial Grotesk',
    notes: 'Tight architectural headlines for systems documentation.',
  },
  {
    id: 'outfit-manrope',
    label: 'Outfit + Manrope',
    displayFont: 'Outfit',
    bodyFont: 'Manrope',
    monoFont: 'JetBrains Mono',
    classification: 'Geometric Studio Sans',
    notes: 'Circular geometric construction engineered for digital products.',
  },
];

export const BRANDBOOK_NAV_PAGES: NavItemSpec[] = [
  { id: 'symbol-logo', label: 'Logo', group: 'symbol' },
  { id: 'symbol-sizes', label: 'Sizes', group: 'symbol' },
  { id: 'symbol-construction', label: 'Construction', group: 'symbol' },
  { id: 'symbol-clearspace', label: 'Clearspace', group: 'symbol' },
  { id: 'symbol-background', label: 'Background', group: 'symbol' },
  { id: 'symbol-brandwall', label: 'Brandwall', group: 'symbol' },
  { id: 'symbol-patterns', label: 'Patterns', group: 'symbol' },
  { id: 'symbol-3d', label: '3D logo', group: 'symbol' },
  { id: 'symbol-interdictions', label: 'Interdictions', group: 'symbol' },
  { id: 'logotype-lockups', label: 'Lockups', group: 'logotype' },
  { id: 'logotype-wordmark', label: 'Wordmark', group: 'logotype' },
  { id: 'colors-palette', label: 'Palette', group: 'colors' },
  { id: 'colors-contrast', label: 'Contrast', group: 'colors' },
  { id: 'typography', label: 'Typography', group: 'foundations' },
  { id: 'visuals', label: 'Visuals', group: 'foundations' },
  { id: 'apps-social', label: 'Social media', group: 'applications' },
  { id: 'apps-icon', label: 'App icon', group: 'applications' },
  { id: 'apps-email', label: 'Email signature', group: 'applications' },
  { id: 'apps-billboard', label: 'Billboard', group: 'applications' },
];

export const PAGE_TITLES: Record<BrandPageId, string> = {
  'symbol-logo': 'Symbol',
  'symbol-sizes': 'Sizes',
  'symbol-construction': 'Construction',
  'symbol-clearspace': 'Clearspace',
  'symbol-background': 'Background',
  'symbol-brandwall': 'Brandwall',
  'symbol-patterns': 'Patterns',
  'symbol-3d': '3D logo',
  'symbol-interdictions': 'Interdictions',
  'logotype-lockups': 'Lockups',
  'logotype-wordmark': 'Wordmark',
  'colors-palette': 'Colors',
  'colors-contrast': 'Contrast',
  typography: 'Typography',
  visuals: 'Visuals',
  'apps-social': 'Social media',
  'apps-icon': 'App icon',
  'apps-email': 'Email signature',
  'apps-billboard': 'Billboard',
};

const BASE_TYPE_SCALE: BrandProfile['typeScale'] = [
  {
    id: 'display',
    role: 'Display',
    fontRole: 'display',
    desktopSize: '60px',
    mobileSize: '36px',
    clampRule: 'clamp(2.25rem, 4.2vw, 3.75rem)',
    lineHeight: '1.05',
    letterSpacing: '-0.03em',
    weight: 600,
    sample: 'Aa Bb Cc',
    usage: 'Brandbook covers and display titles.',
  },
  {
    id: 'h2',
    role: 'Heading',
    fontRole: 'display',
    desktopSize: '36px',
    mobileSize: '26px',
    clampRule: 'clamp(1.625rem, 2.5vw, 2.25rem)',
    lineHeight: '1.15',
    letterSpacing: '-0.02em',
    weight: 500,
    sample: 'Visual architecture',
    usage: 'Section openers.',
  },
  {
    id: 'body',
    role: 'Body',
    fontRole: 'body',
    desktopSize: '16px',
    mobileSize: '15px',
    clampRule: '1rem',
    lineHeight: '1.55',
    letterSpacing: '0em',
    weight: 400,
    sample: 'Precision identity specifications.',
    usage: 'Editorial captions and interface copy.',
  },
  {
    id: 'mono',
    role: 'Spec',
    fontRole: 'mono',
    desktopSize: '12px',
    mobileSize: '12px',
    clampRule: '0.75rem',
    lineHeight: '1.45',
    letterSpacing: '0.02em',
    weight: 500,
    sample: '#1423F0 · 20, 35, 240',
    usage: 'Color values and token identifiers.',
  },
];

export const DEFAULT_BRAND: BrandProfile = {
  id: 'symbl-demo',
  slug: 'symbl-demo',
  name: 'Symbl Demo',
  status: 'draft',
  createdAt: 'Nov 17, 2026',
  accentColor: '#0A0A0A',
  tagline: 'Identity guidelines and live asset system.',
  domain: 'symbl.space',
  industry: 'Design Studio',
  version: '2.4',
  updatedAt: 'Nov 17, 2026',
  mission: 'Minimalist identity systems built from a single geometric mark.',
  symbolSvg: SYMBL_HEAD_MARK_SVG,
  selectedPairingId: 'fraunces-dmsans',
  colors: [
    {
      id: 'ink',
      name: 'Obsidian',
      token: 'ink',
      hex: '#0A0A0A',
      role: 'primary',
      proportion: 50,
      usage: 'Primary mark and surfaces',
    },
    {
      id: 'accent',
      name: 'Cobalt',
      token: 'accent',
      hex: '#1423F0',
      role: 'primary',
      proportion: 20,
      usage: 'Editorial accent and covers',
    },
    {
      id: 'canvas',
      name: 'Paper',
      token: 'canvas',
      hex: '#F4F4F4',
      role: 'neutral',
      proportion: 30,
      usage: 'Gallery canvas background',
    },
  ],
  principles: [
    { index: '01', title: 'Reduction', description: 'Strip away ornament until only geometry remains.' },
    { index: '02', title: 'Contrast', description: 'Pair stark surfaces with disciplined negative space.' },
  ],
  voiceRules: [
    {
      attribute: 'Direct',
      doExample: 'Maintain 1x clearspace around the symbol.',
      dontExample: 'Always give your logo lots of room!',
    },
  ],
  typeScale: BASE_TYPE_SCALE,
};

export const INITIAL_BRANDBOOKS: BrandProfile[] = [
  {
    id: 'menadze-crunchies',
    slug: 'menadze-crunchies',
    name: 'MENADZE CRUNCHIES',
    status: 'draft',
    createdAt: 'Dec 11, 2026',
    accentColor: '#54FF5E',
    tagline: 'Bold snack identity built on vivid volt green.',
    domain: 'menadze.com',
    industry: 'Food & Beverage',
    version: '1.0',
    updatedAt: 'Dec 11, 2026',
    mission: 'High-visibility packaging and sharp monoline identity.',
    symbolSvg: MENADZE_LOOP_SVG,
    selectedPairingId: 'outfit-manrope',
    colors: [
      {
        id: 'volt',
        name: 'Crunch Volt',
        token: 'accent',
        hex: '#54FF5E',
        role: 'primary',
        proportion: 40,
        usage: 'Signature brand ground',
      },
      {
        id: 'ink',
        name: 'Carbon',
        token: 'ink',
        hex: '#0A0A0A',
        role: 'primary',
        proportion: 35,
        usage: 'Logotype and dark stages',
      },
      {
        id: 'canvas',
        name: 'Gallery',
        token: 'canvas',
        hex: '#F4F4F4',
        role: 'neutral',
        proportion: 25,
        usage: 'Editorial canvas',
      },
    ],
    principles: DEFAULT_BRAND.principles,
    voiceRules: DEFAULT_BRAND.voiceRules,
    typeScale: BASE_TYPE_SCALE,
  },
  DEFAULT_BRAND,
  {
    id: 'atelier-nord',
    slug: 'atelier-nord',
    name: 'Atelier Nord',
    status: 'published',
    createdAt: 'Dec 02, 2026',
    accentColor: '#1423F0',
    tagline: 'Architectural identity and spatial typography.',
    domain: 'ateliernord.ch',
    industry: 'Architecture',
    version: '2.1',
    updatedAt: 'Dec 09, 2026',
    mission: 'Swiss modular proportions across print and spatial signage.',
    symbolSvg: PRESET_SYMBOLS[3].svg,
    selectedPairingId: 'archivo-public',
    colors: [
      {
        id: 'cobalt',
        name: 'Studio Cobalt',
        token: 'accent',
        hex: '#1423F0',
        role: 'primary',
        proportion: 30,
        usage: 'Covers and primary plates',
      },
      {
        id: 'ink',
        name: 'Graphite',
        token: 'ink',
        hex: '#111111',
        role: 'primary',
        proportion: 40,
        usage: 'Primary text and symbols',
      },
      {
        id: 'canvas',
        name: 'Alabaster',
        token: 'canvas',
        hex: '#F5F5F3',
        role: 'neutral',
        proportion: 30,
        usage: 'Clean gallery background',
      },
    ],
    principles: DEFAULT_BRAND.principles,
    voiceRules: DEFAULT_BRAND.voiceRules,
    typeScale: BASE_TYPE_SCALE,
  },
];
