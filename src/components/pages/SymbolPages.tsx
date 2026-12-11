import { useRef, useState } from 'react';
import { Download, Pencil, Upload, X } from 'lucide-react';
import type { BrandPageId, BrandProfile, EditorMode, FontPairing } from '../../types/brand';
import { PRESET_SYMBOLS } from '../../data/defaultBrand';
import { getContrastRatio, getWcagRating, isLightColor } from '../../utils/colorMath';
import {
  downloadSvgAsPng,
  downloadTextFile,
  generateLogoSvgVariant,
  sanitizeSvgMarkup,
} from '../../utils/brandExporters';
import { SvgSymbol } from '../SvgSymbol';

interface SymbolPagesProps {
  page: BrandPageId;
  brand: BrandProfile;
  pairing: FontPairing;
  editorMode: EditorMode;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
}

export function SymbolPages({
  page,
  brand,
  pairing,
  editorMode,
  onUpdateBrand,
}: SymbolPagesProps) {
  const [showEditorDrawer, setShowEditorDrawer] = useState(false);
  const [svgDraft, setSvgDraft] = useState(brand.symbolSvg);
  const [blurPx, setBlurPx] = useState(0);
  const [clearspaceScale, setClearspaceScale] = useState<0.5 | 1 | 1.5>(1);
  const [tiltX, setTiltX] = useState(14);
  const [tiltY, setTiltY] = useState(-18);
  const [finish3d, setFinish3d] = useState<'obsidian' | 'accent' | 'chrome'>('accent');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const slug = brand.slug || 'brand';
  const primarySvg = generateLogoSvgVariant(brand, 'primary-dark', pairing);
  const reversedSvg = generateLogoSvgVariant(brand, 'reversed-light', pairing);

  const handleUploadSvg = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const clean = sanitizeSvgMarkup(String(reader.result || ''));
      if (clean) {
        setSvgDraft(clean);
        onUpdateBrand({ symbolSvg: clean });
      }
    };
    reader.readAsText(file);
  };

  const renderEditButton = () =>
    editorMode === 'editor' ? (
      <button
        type="button"
        onClick={() => {
          setSvgDraft(brand.symbolSvg);
          setShowEditorDrawer((v) => !v);
        }}
        aria-label="Edit symbol"
        className="w-8 h-8 bg-[#1F1F1F] hover:bg-[#2E2E2E] text-white/85 flex items-center justify-center transition-colors cursor-pointer"
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>
    ) : null;

  const renderEditorPanel = () => {
    if (editorMode !== 'editor' || !showEditorDrawer) return null;
    return (
      <div className="bg-white border border-[#E2E2E2] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#111111]">Symbol Source</span>
          <button
            type="button"
            onClick={() => setShowEditorDrawer(false)}
            className="text-[#777777] hover:text-[#111111] p-1 cursor-pointer"
            aria-label="Close symbol editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".svg,image/svg+xml"
            className="hidden"
            onChange={(e) => handleUploadSvg(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-[12.5px] font-medium bg-[#111111] text-white cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload SVG
          </button>

          {PRESET_SYMBOLS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setSvgDraft(preset.svg);
                onUpdateBrand({ symbolSvg: preset.svg });
              }}
              className={`px-3 py-2 text-[12.5px] border transition-colors cursor-pointer ${
                brand.symbolSvg === preset.svg
                  ? 'border-[#111111] bg-[#F4F4F4] text-[#111111] font-medium'
                  : 'border-[#E2E2E2] text-[#666666] hover:border-[#111111]'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>

        <div>
          <textarea
            value={svgDraft}
            onChange={(e) => setSvgDraft(e.target.value)}
            rows={4}
            aria-label="Inline SVG markup"
            className="w-full border border-[#E2E2E2] bg-[#FAFAFA] p-3 font-mono-spec text-[11.5px] text-[#111111] focus:outline-none focus:border-[#111111]"
          />
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                const clean = sanitizeSvgMarkup(svgDraft);
                if (clean) onUpdateBrand({ symbolSvg: clean });
              }}
              className="px-4 py-1.5 text-[12.5px] font-medium bg-[#111111] text-white cursor-pointer"
            >
              Apply SVG
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* 1. Symbol -> Logo (Exact Screenshot 3 Match) */
  if (page === 'symbol-logo') {
    return (
      <div className="space-y-6 pb-8">
        <div className="bg-[#080808] min-h-[360px] sm:min-h-[410px] relative flex items-center justify-center p-12">
          <div className="absolute top-4 right-4">{renderEditButton()}</div>
          <SvgSymbol svg={brand.symbolSvg} className="w-28 h-28 sm:w-36 sm:h-36 text-white" />
        </div>

        {renderEditorPanel()}

        <div className="flex flex-wrap items-center justify-between gap-4 py-1">
          <span className="text-[13px] text-[#777777]">Primary symbol · Vector &amp; 2x raster</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(`${slug}-symbol.svg`, primarySvg, 'image/svg+xml;charset=utf-8')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium bg-white border border-[#DEDEDE] hover:border-[#111111] text-[#111111] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              SVG
            </button>
            <button
              type="button"
              onClick={() => downloadSvgAsPng(primarySvg, `${slug}-symbol-dark.png`, 2)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium bg-white border border-[#DEDEDE] hover:border-[#111111] text-[#111111] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG Dark
            </button>
            <button
              type="button"
              onClick={() => downloadSvgAsPng(reversedSvg, `${slug}-symbol-light.png`, 2, '#0A0A0A')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium bg-[#111111] text-white hover:bg-[#2A2A2A] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG Light
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-[#EAEAEA] p-8 flex items-center justify-center min-h-[190px]">
            <SvgSymbol svg={brand.symbolSvg} className="w-20 h-20 text-[#0A0A0A]" />
          </div>
          <div
            className="p-8 flex items-center justify-center min-h-[190px]"
            style={{
              backgroundColor: brand.accentColor,
              color: isLightColor(brand.accentColor) ? '#0A0A0A' : '#FFFFFF',
            }}
          >
            <SvgSymbol svg={brand.symbolSvg} className="w-20 h-20" />
          </div>
        </div>
      </div>
    );
  }

  /* 2. Symbol -> Sizes & Stress Test */
  if (page === 'symbol-sizes') {
    const scales = [16, 24, 32, 48, 64];
    return (
      <div className="space-y-6">
        <div className="bg-white border border-[#EAEAEA] p-8 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-8">
            {scales.map((px) => (
              <div key={px} className="flex flex-col items-center gap-4">
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: 72,
                    height: 72,
                    filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                  }}
                >
                  <div style={{ width: px, height: px }} className="text-[#111111]">
                    <SvgSymbol svg={brand.symbolSvg} className="w-full h-full" />
                  </div>
                </div>
                <span className="font-mono-spec text-[12px] text-[#777777]">{px}px</span>
              </div>
            ))}
          </div>
        </div>

        {/* Browser Favicon Strip + Optical Blur Stress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#080808] text-white p-6 flex flex-col justify-between min-h-[156px]">
            <span className="text-[12px] text-[#8E8E8E]">16px Browser Favicon</span>
            <div className="bg-[#1C1C1F] px-3 py-2 flex items-center gap-2.5 max-w-[260px]">
              <SvgSymbol svg={brand.symbolSvg} className="w-4 h-4 text-white shrink-0" />
              <span className="text-[12px] text-white/90 truncate">{brand.name}</span>
            </div>
            <span className="font-mono-spec text-[11.5px] text-[#7A7A7A]">Minimum digital · 16px</span>
          </div>

          <div className="bg-white border border-[#EAEAEA] p-6 flex flex-col justify-between min-h-[156px]">
            <div className="flex items-center justify-between">
              <label htmlFor="blur-stress-range" className="text-[12.5px] text-[#555555]">
                Optical Blur Test
              </label>
              <span className="font-mono-spec text-[12px] text-[#111111]">{blurPx.toFixed(1)}px</span>
            </div>
            <input
              id="blur-stress-range"
              type="range"
              min={0}
              max={4}
              step={0.5}
              value={blurPx}
              onChange={(e) => setBlurPx(Number(e.target.value))}
              className="w-full accent-[#111111] cursor-pointer"
            />
            <span className="font-mono-spec text-[11.5px] text-[#888888]">Minimum print · 10mm</span>
          </div>
        </div>
      </div>
    );
  }

  /* 3. Symbol -> Construction */
  if (page === 'symbol-construction') {
    return (
      <div className="space-y-6">
        <div className="bg-[#080808] min-h-[400px] relative flex items-center justify-center p-10 overflow-hidden">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div className="relative w-56 h-56 border border-white/30 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-dashed border-white/25" />
            <div className="absolute inset-x-0 top-1/2 border-t border-white/20" />
            <div className="absolute inset-y-0 left-1/2 border-l border-white/20" />
            <SvgSymbol svg={brand.symbolSvg} className="w-40 h-40 text-white relative z-10" />
          </div>
        </div>

        <div className="bg-white border border-[#EAEAEA] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[12.5px] text-[#777777]">Vector Geometry</span>
            <span className="font-mono-spec text-[12px] text-[#777777]">viewBox 0 0 120 120</span>
          </div>
          <pre className="bg-[#F7F7F7] p-4 font-mono-spec text-[11.5px] text-[#333333] whitespace-pre-wrap break-words">
            {brand.symbolSvg.trim()}
          </pre>
        </div>
      </div>
    );
  }

  /* 4. Symbol -> Clearspace */
  if (page === 'symbol-clearspace') {
    const padPx = Math.round(40 * clearspaceScale);
    return (
      <div className="space-y-6">
        <div className="bg-white border border-[#EAEAEA] min-h-[400px] flex items-center justify-center p-10">
          <div
            className="relative border border-dashed border-[#1423F0] transition-all"
            style={{ padding: `${padPx}px` }}
          >
            <span
              className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono-spec text-[11.5px] text-[#1423F0]"
            >
              {clearspaceScale}x
            </span>
            <span
              className="absolute top-1/2 -left-8 -translate-y-1/2 font-mono-spec text-[11.5px] text-[#1423F0]"
            >
              {clearspaceScale}x
            </span>
            <div className="border border-[#E5E5E5] p-3">
              <SvgSymbol svg={brand.symbolSvg} className="w-24 h-24 text-[#111111]" />
            </div>
          </div>
        </div>

        {editorMode === 'editor' && (
          <div className="flex items-center gap-2">
            {([0.5, 1, 1.5] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => setClearspaceScale(unit)}
                className={`px-4 py-1.5 text-[12.5px] font-mono-spec border transition-colors cursor-pointer ${
                  clearspaceScale === unit
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#555555] border-[#DEDEDE] hover:border-[#111111]'
                }`}
              >
                {unit}x
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* 5. Symbol -> Background Polarity */
  if (page === 'symbol-background') {
    const surfaces = [
      { label: 'White', bg: '#FFFFFF', fg: '#0A0A0A' },
      { label: 'Paper', bg: '#F4F4F4', fg: '#0A0A0A' },
      {
        label: 'Brand',
        bg: brand.accentColor,
        fg: isLightColor(brand.accentColor) ? '#0A0A0A' : '#FFFFFF',
      },
      { label: 'Obsidian', bg: '#080808', fg: '#FFFFFF' },
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {surfaces.map((s) => {
          const ratio = getContrastRatio(s.fg, s.bg);
          const rating = getWcagRating(ratio);
          return (
            <div
              key={s.label}
              className="border border-black/10 p-8 min-h-[210px] flex flex-col justify-between"
              style={{ backgroundColor: s.bg, color: s.fg }}
            >
              <div className="flex items-center justify-between text-[12px] opacity-70">
                <span>{s.label}</span>
                <span className="font-mono-spec">
                  {ratio.toFixed(1)}:1 · {rating}
                </span>
              </div>
              <div className="flex items-center justify-center py-4">
                <SvgSymbol svg={brand.symbolSvg} className="w-16 h-16" />
              </div>
              <span className="font-mono-spec text-[11px] opacity-60">{s.bg}</span>
            </div>
          );
        })}
      </div>
    );
  }

  /* 6. Symbol -> Brandwall */
  if (page === 'symbol-brandwall') {
    const accentFg = isLightColor(brand.accentColor) ? '#0A0A0A' : '#FFFFFF';
    return (
      <div className="space-y-4">
        <div
          className="p-8 sm:p-10 grid grid-cols-4 sm:grid-cols-6 gap-8 place-items-center min-h-[320px]"
          style={{ backgroundColor: brand.accentColor, color: accentFg }}
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <SvgSymbol
              key={i}
              svg={brand.symbolSvg}
              className={`w-8 h-8 ${i % 2 === 0 ? 'opacity-95' : 'opacity-45'}`}
            />
          ))}
        </div>

        <div className="bg-white border border-[#EAEAEA] p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {PRESET_SYMBOLS.map((peer) => {
            const isCurrent = peer.svg === brand.symbolSvg;
            return (
              <div
                key={peer.id}
                className={`p-5 flex flex-col items-center gap-3 border ${
                  isCurrent ? 'border-[#111111] bg-[#F8F8F8]' : 'border-[#EAEAEA]'
                }`}
              >
                <SvgSymbol svg={peer.svg} className="w-9 h-9 text-[#111111]" />
                <span className="text-[11.5px] text-[#777777]">
                  {isCurrent ? brand.name : peer.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* 7. Symbol -> Patterns & Material Surfaces */
  if (page === 'symbol-patterns') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#EFECE6] sim-halftone p-8 min-h-[210px] flex flex-col justify-between border border-[#E2DFD7]">
          <span className="text-[12px] text-[#555555]">Halftone Print</span>
          <div className="flex justify-center py-4">
            <SvgSymbol svg={brand.symbolSvg} className="w-16 h-16 text-[#111111]" />
          </div>
          <span className="font-mono-spec text-[11px] text-[#777777]">600 LPI · Uncoated</span>
        </div>

        <div className="sim-crt text-white p-8 min-h-[210px] flex flex-col justify-between">
          <span className="text-[12px] text-white/60">CRT Phosphor</span>
          <div className="flex justify-center py-4">
            <SvgSymbol
              svg={brand.symbolSvg}
              className="w-16 h-16"
              style={{ color: isLightColor(brand.accentColor) ? brand.accentColor : '#FFFFFF' }}
            />
          </div>
          <span className="font-mono-spec text-[11px] text-white/50">Scanline · 60Hz</span>
        </div>

        <div className="bg-[#F9FAFB] sim-thermal p-8 min-h-[210px] flex flex-col justify-between border border-[#E5E7EB]">
          <span className="text-[12px] text-[#666666]">Thermal Paper</span>
          <div className="flex justify-center py-4">
            <SvgSymbol svg={brand.symbolSvg} className="w-16 h-16 text-[#111111] opacity-85" />
          </div>
          <span className="font-mono-spec text-[11px] text-[#888888]">203 DPI · Mono</span>
        </div>

        <div className="bg-[#E8E6E1] p-8 min-h-[210px] flex flex-col justify-between border border-[#DCD9D2]">
          <span className="text-[12px] text-[#666666]">Blind Deboss</span>
          <div className="flex justify-center py-4">
            <div className="drop-shadow-[1px_1px_0px_rgba(255,255,255,0.85)]">
              <SvgSymbol svg={brand.symbolSvg} className="w-16 h-16 text-[#CFCBC2]" />
            </div>
          </div>
          <span className="font-mono-spec text-[11px] text-[#888888]">400gsm Cotton</span>
        </div>
      </div>
    );
  }

  /* 8. Symbol -> 3D Logo */
  if (page === 'symbol-3d') {
    const surfaceBg =
      finish3d === 'obsidian'
        ? '#080808'
        : finish3d === 'chrome'
          ? '#D4D6DC'
          : brand.accentColor;
    const fgColor =
      finish3d === 'obsidian'
        ? '#FFFFFF'
        : finish3d === 'chrome'
          ? '#111111'
          : isLightColor(brand.accentColor)
            ? '#0A0A0A'
            : '#FFFFFF';

    return (
      <div className="space-y-5">
        <div
          className="min-h-[380px] perspective-stage flex items-center justify-center p-12 border border-black/10"
          style={{ backgroundColor: surfaceBg }}
        >
          <div
            className="relative transition-transform duration-150"
            style={{
              transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {[6, 4, 2].map((depth) => (
              <div
                key={depth}
                aria-hidden="true"
                className="absolute inset-0 opacity-25"
                style={{
                  color: fgColor,
                  transform: `translateZ(-${depth * 4}px) translate(${depth}px, ${depth}px)`,
                }}
              >
                <SvgSymbol svg={brand.symbolSvg} className="w-32 h-32 sm:w-40 sm:h-40" />
              </div>
            ))}
            <div style={{ color: fgColor }} className="relative">
              <SvgSymbol svg={brand.symbolSvg} className="w-32 h-32 sm:w-40 sm:h-40" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#EAEAEA] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {(['accent', 'obsidian', 'chrome'] as const).map((mat) => (
              <button
                key={mat}
                type="button"
                onClick={() => setFinish3d(mat)}
                className={`px-3.5 py-1.5 text-[12.5px] capitalize border cursor-pointer ${
                  finish3d === mat
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#555555] border-[#DEDEDE]'
                }`}
              >
                {mat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-5">
            <label className="flex items-center gap-2 text-[12px] text-[#666666]">
              <span>X</span>
              <input
                type="range"
                min={-30}
                max={30}
                value={tiltX}
                onChange={(e) => setTiltX(Number(e.target.value))}
                className="w-24 accent-[#111111]"
              />
            </label>
            <label className="flex items-center gap-2 text-[12px] text-[#666666]">
              <span>Y</span>
              <input
                type="range"
                min={-35}
                max={35}
                value={tiltY}
                onChange={(e) => setTiltY(Number(e.target.value))}
                className="w-24 accent-[#111111]"
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  /* 9. Symbol -> Interdictions */
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[
        { label: 'Do not stretch', style: { transform: 'scaleX(1.45) scaleY(0.75)' } },
        { label: 'Do not rotate', style: { transform: 'rotate(24deg)' } },
        {
          label: 'Do not add drop shadows',
          style: { filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.45))' },
        },
        { label: 'Do not reduce contrast', style: { opacity: 0.16 } },
      ].map((rule) => (
        <div
          key={rule.label}
          className="bg-white border border-[#EAEAEA] p-8 min-h-[210px] flex flex-col justify-between relative"
        >
          <span className="text-[12px] font-medium text-[#DC2626]">Never</span>
          <div className="flex items-center justify-center py-4">
            <div style={rule.style}>
              <SvgSymbol svg={brand.symbolSvg} className="w-16 h-16 text-[#111111]" />
            </div>
          </div>
          <span className="text-[13px] text-[#555555]">{rule.label}</span>
        </div>
      ))}
    </div>
  );
}
