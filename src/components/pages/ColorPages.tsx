'use client';

import { useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import type { BrandPageId, BrandProfile, ColorSwatch, EditorMode, VisionMode } from '../../types/brand';
import {
  findNearestPantone,
  formatCmykString,
  formatHslString,
  formatRgbString,
  getContrastRatio,
  getWcagRating,
  isLightColor,
  simulateColorVision,
} from '../../utils/colorMath';

interface ColorPagesProps {
  page: BrandPageId;
  brand: BrandProfile;
  editorMode: EditorMode;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
}

const VISION_MODES: { id: VisionMode; label: string }[] = [
  { id: 'normal', label: 'Normal' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
  { id: 'achromatopsia', label: 'Mono' },
];

export function ColorPages({
  page,
  brand,
  editorMode,
  onUpdateBrand,
}: ColorPagesProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [visionMode, setVisionMode] = useState<VisionMode>('normal');
  const [fgIndex, setFgIndex] = useState(1);
  const [bgIndex, setBgIndex] = useState(0);

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      /* fallback ignored */
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1300);
  };

  const updateSwatch = (id: string, patch: Partial<ColorSwatch>) => {
    const updated = brand.colors.map((c) => (c.id === id ? { ...c, ...patch } : c));
    const firstPrimary = updated.find((c) => c.role === 'primary');
    onUpdateBrand({
      colors: updated,
      ...(firstPrimary ? { accentColor: firstPrimary.hex } : {}),
    });
  };

  const addSwatch = () => {
    const idx = brand.colors.length + 1;
    const next: ColorSwatch = {
      id: `swatch-${Date.now().toString(36)}`,
      name: `Swatch ${idx}`,
      token: `swatch-${idx}`,
      hex: '#3B82F6',
      role: 'secondary',
      proportion: 10,
      usage: 'Accent plate',
    };
    onUpdateBrand({ colors: [...brand.colors, next] });
  };

  const removeSwatch = (id: string) => {
    if (brand.colors.length <= 2) return;
    onUpdateBrand({ colors: brand.colors.filter((c) => c.id !== id) });
  };

  if (page === 'colors-palette') {
    const totalProp = brand.colors.reduce((acc, c) => acc + c.proportion, 0) || 1;
    return (
      <div className="space-y-6">
        {/* Minimalist Spatial Ratio Strip */}
        <div className="h-3 w-full flex overflow-hidden border border-black/10">
          {brand.colors.map((c) => (
            <div
              key={c.id}
              style={{
                width: `${(c.proportion / totalProp) * 100}%`,
                backgroundColor: c.hex,
              }}
              title={`${c.name} (${c.hex})`}
            />
          ))}
        </div>

        {/* Full-bleed Editorial Swatch Plates */}
        <div className="space-y-4">
          {brand.colors.map((swatch) => {
            const light = isLightColor(swatch.hex);
            const ink = light ? '#0A0A0A' : '#FFFFFF';
            const pantone = findNearestPantone(swatch.hex);
            const hexKey = `${swatch.id}-hex`;

            return (
              <div
                key={swatch.id}
                className="symbl-swatch-card p-7 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6 min-h-[168px] relative"
                style={{ backgroundColor: swatch.hex, color: ink }}
              >
                {editorMode === 'editor' && brand.colors.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeSwatch(swatch.id)}
                    aria-label={`Remove ${swatch.name}`}
                    className="absolute top-4 right-4 opacity-60 hover:opacity-100 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <div className="space-y-2">
                  {editorMode === 'editor' ? (
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={swatch.hex}
                        onChange={(e) =>
                          updateSwatch(swatch.id, { hex: e.target.value.toUpperCase() })
                        }
                        aria-label={`Edit ${swatch.name} color`}
                        className="w-8 h-8 p-0 border border-black/25 bg-white cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={swatch.name}
                        onChange={(e) => updateSwatch(swatch.id, { name: e.target.value })}
                        aria-label="Swatch name"
                        className="bg-transparent border-b border-current/30 focus:outline-none focus:border-current text-[20px] font-medium w-44"
                      />
                    </div>
                  ) : (
                    <h2 className="text-[22px] font-medium tracking-tight">{swatch.name}</h2>
                  )}

                  <button
                    type="button"
                    onClick={() => copyValue(hexKey, swatch.hex)}
                    className="inline-flex items-center gap-2 font-mono-spec text-[14px] opacity-90 hover:opacity-100 cursor-pointer"
                  >
                    <span>{swatch.hex}</span>
                    {copiedKey === hexKey ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-spec text-[12px] opacity-80">
                  <button
                    type="button"
                    onClick={() => copyValue(`${swatch.id}-rgb`, formatRgbString(swatch.hex))}
                    className="hover:opacity-100 cursor-pointer whitespace-nowrap"
                  >
                    RGB {formatRgbString(swatch.hex)}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyValue(`${swatch.id}-cmyk`, formatCmykString(swatch.hex))}
                    className="hover:opacity-100 cursor-pointer whitespace-nowrap"
                  >
                    CMYK {formatCmykString(swatch.hex)}
                  </button>
                  <span className="whitespace-nowrap">HSL {formatHslString(swatch.hex)}</span>
                  <span className="whitespace-nowrap">{pantone.code}</span>
                </div>
              </div>
            );
          })}
        </div>

        {editorMode === 'editor' && (
          <button
            type="button"
            onClick={addSwatch}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-white border border-[#DEDEDE] hover:border-[#111111] text-[#111111] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Swatch
          </button>
        )}
      </div>
    );
  }

  /* Colors -> Contrast & Vision */
  const fg = brand.colors[fgIndex % brand.colors.length] || brand.colors[0];
  const bg = brand.colors[bgIndex % brand.colors.length] || brand.colors[0];
  const simFg = simulateColorVision(fg.hex, visionMode);
  const simBg = simulateColorVision(bg.hex, visionMode);
  const ratio = getContrastRatio(simFg, simBg);
  const rating = getWcagRating(ratio);

  return (
    <div className="space-y-6">
      <div
        className="border border-black/10 p-10 min-h-[260px] flex flex-col justify-between"
        style={{ backgroundColor: simBg, color: simFg }}
      >
        <div className="flex items-center justify-between font-mono-spec text-[12.5px]">
          <span>
            {fg.name} on {bg.name}
          </span>
          <span>
            {ratio.toFixed(2)}:1 · WCAG {rating}
          </span>
        </div>

        <p className="text-[36px] sm:text-[48px] font-normal tracking-tight leading-none py-6">
          Legibility Specimen
        </p>

        <div className="flex flex-wrap items-center gap-4 font-mono-spec text-[12px] opacity-80">
          <span>FG {simFg}</span>
          <span>BG {simBg}</span>
        </div>
      </div>

      <div className="bg-white border border-[#EAEAEA] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="text-[12.5px] text-[#555555] flex items-center gap-2">
            <span>Foreground</span>
            <select
              value={fgIndex % brand.colors.length}
              onChange={(e) => setFgIndex(Number(e.target.value))}
              className="border border-[#DEDEDE] px-2.5 py-1.5 text-[12.5px] text-[#111111] bg-white"
            >
              {brand.colors.map((c, i) => (
                <option key={c.id} value={i}>
                  {c.name} ({c.hex})
                </option>
              ))}
            </select>
          </label>

          <label className="text-[12.5px] text-[#555555] flex items-center gap-2">
            <span>Background</span>
            <select
              value={bgIndex % brand.colors.length}
              onChange={(e) => setBgIndex(Number(e.target.value))}
              className="border border-[#DEDEDE] px-2.5 py-1.5 text-[12.5px] text-[#111111] bg-white"
            >
              {brand.colors.map((c, i) => (
                <option key={c.id} value={i}>
                  {c.name} ({c.hex})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {VISION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setVisionMode(m.id)}
              className={`px-3 py-1.5 text-[12px] border transition-colors cursor-pointer ${
                visionMode === m.id
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#555555] border-[#DEDEDE]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
