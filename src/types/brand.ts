export type SwatchRole = 'primary' | 'secondary' | 'neutral';

export type BrandStatus = 'draft' | 'published';

export type BrandFilter = 'all' | 'published' | 'drafts';

export type EditorMode = 'editor' | 'viewer';

export type BrandPageId =
  | 'symbol-logo'
  | 'symbol-sizes'
  | 'symbol-construction'
  | 'symbol-clearspace'
  | 'symbol-background'
  | 'symbol-brandwall'
  | 'symbol-patterns'
  | 'symbol-3d'
  | 'symbol-interdictions'
  | 'logotype-lockups'
  | 'logotype-wordmark'
  | 'colors-palette'
  | 'colors-contrast'
  | 'typography'
  | 'visuals'
  | 'apps-social'
  | 'apps-icon'
  | 'apps-email'
  | 'apps-billboard';

export type VisionMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia';

export interface ColorSwatch {
  id: string;
  name: string;
  token: string;
  hex: string;
  role: SwatchRole;
  proportion: number;
  usage: string;
}

export interface FontPairing {
  id: string;
  label: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  classification: string;
  notes: string;
}

export interface TypeScaleStep {
  id: string;
  role: string;
  fontRole: 'display' | 'body' | 'mono';
  desktopSize: string;
  mobileSize: string;
  clampRule: string;
  lineHeight: string;
  letterSpacing: string;
  weight: number;
  sample: string;
  usage: string;
}

export interface BrandPrinciple {
  index: string;
  title: string;
  description: string;
}

export interface VoiceRule {
  attribute: string;
  doExample: string;
  dontExample: string;
}

export interface PresetSymbol {
  id: string;
  name: string;
  description: string;
  svg: string;
}

export interface BrandProfile {
  id: string;
  slug: string;
  name: string;
  status: BrandStatus;
  createdAt: string;
  accentColor: string;
  tagline: string;
  domain: string;
  industry: string;
  version: string;
  updatedAt: string;
  mission: string;
  symbolSvg: string;
  wordmarkSvg?: string;
  selectedPairingId: string;
  colors: ColorSwatch[];
  principles: BrandPrinciple[];
  voiceRules: VoiceRule[];
  typeScale: TypeScaleStep[];
}

export interface NavItemSpec {
  id: BrandPageId;
  label: string;
  group: 'symbol' | 'logotype' | 'colors' | 'foundations' | 'applications';
}
