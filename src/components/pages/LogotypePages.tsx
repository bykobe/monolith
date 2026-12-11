'use client';

import { useRef, useState } from 'react';
import { Download, Pencil } from 'lucide-react';
import type { BrandPageId, BrandProfile, EditorMode, FontPairing } from '../../types/brand';
import {
  downloadSvgAsPng,
  downloadTextFile,
  generateLogoSvgVariant,
  sanitizeSvgMarkup,
} from '../../utils/brandExporters';
import { SvgSymbol } from '../SvgSymbol';

interface LogotypePagesProps {
  page: BrandPageId;
  brand: BrandProfile;
  pairing: FontPairing;
  editorMode: EditorMode;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
}

export function LogotypePages({
  page,
  brand,
  pairing,
  editorMode,
  onUpdateBrand,
}: LogotypePagesProps) {
  const [trackingEm, setTrackingEm] = useState(-0.03);
  const [weight, setWeight] = useState(600);
  const [showUpload, setShowUpload] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const slug = brand.slug || 'brand';
  const horizSvg = generateLogoSvgVariant(brand, 'horizontal-lockup', pairing);
  const stackedSvg = generateLogoSvgVariant(brand, 'stacked-lockup', pairing);

  const handleUploadWordmark = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const clean = sanitizeSvgMarkup(String(reader.result || ''));
      if (clean) {
        onUpdateBrand({ wordmarkSvg: clean });
      }
    };
    reader.readAsText(file);
  };

  if (page === 'logotype-lockups') {
    return (
      <div className="space-y-6">
        {/* Horizontal Lockup Stage */}
        <div className="bg-[#080808] text-white min-h-[260px] p-10 relative flex items-center justify-center">
          {editorMode === 'editor' && (
            <button
              type="button"
              onClick={() => setShowUpload((v) => !v)}
              aria-label="Edit lockup"
              className="absolute top-4 right-4 w-8 h-8 bg-[#1F1F1F] hover:bg-[#2E2E2E] text-white/85 flex items-center justify-center cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}

          {brand.wordmarkSvg ? (
            <SvgSymbol svg={brand.wordmarkSvg} className="max-w-[300px] h-16 text-white" />
          ) : (
            <div className="flex items-center gap-4">
              <SvgSymbol svg={brand.symbolSvg} className="w-12 h-12 text-white shrink-0" />
              <span
                className="text-[32px] sm:text-[40px] leading-none"
                style={{
                  fontFamily: `"${pairing.displayFont}", sans-serif`,
                  fontWeight: weight,
                  letterSpacing: `${trackingEm}em`,
                }}
              >
                {brand.name}
              </span>
            </div>
          )}
        </div>

        {editorMode === 'editor' && showUpload && (
          <div className="bg-white border border-[#EAEAEA] p-5 flex flex-wrap items-center justify-between gap-4">
            <input
              ref={fileRef}
              type="file"
              accept=".svg,image/svg+xml"
              className="hidden"
              onChange={(e) => handleUploadWordmark(e.target.files?.[0])}
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-4 py-2 text-[12.5px] font-medium bg-[#111111] text-white cursor-pointer"
              >
                Upload Custom Wordmark SVG
              </button>
              {brand.wordmarkSvg && (
                <button
                  type="button"
                  onClick={() => onUpdateBrand({ wordmarkSvg: undefined })}
                  className="px-3 py-2 text-[12.5px] text-[#777777] hover:text-[#111111] cursor-pointer"
                >
                  Revert to Type Lockup
                </button>
              )}
            </div>
          </div>
        )}

        {/* Stacked & Light Pair */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-[#EAEAEA] p-10 min-h-[220px] flex flex-col items-center justify-center gap-4 text-[#111111]">
            <SvgSymbol svg={brand.symbolSvg} className="w-12 h-12" />
            <span
              className="text-[22px] leading-none"
              style={{
                fontFamily: `"${pairing.displayFont}", sans-serif`,
                fontWeight: weight,
                letterSpacing: `${trackingEm}em`,
              }}
            >
              {brand.name}
            </span>
          </div>

          <div className="bg-white border border-[#EAEAEA] p-6 flex flex-col justify-between">
            <span className="text-[12.5px] text-[#777777]">Lockup Assets</span>
            <div className="flex flex-wrap gap-2 pt-4">
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(`${slug}-horizontal.svg`, horizSvg, 'image/svg+xml;charset=utf-8')
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium border border-[#DEDEDE] hover:border-[#111111] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Horizontal SVG
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(`${slug}-stacked.svg`, stackedSvg, 'image/svg+xml;charset=utf-8')
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium border border-[#DEDEDE] hover:border-[#111111] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Stacked SVG
              </button>
              <button
                type="button"
                onClick={() => downloadSvgAsPng(horizSvg, `${slug}-lockup.png`, 2)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium bg-[#111111] text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                PNG 2x
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Logotype -> Wordmark */
  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#EAEAEA] min-h-[320px] p-12 flex items-center justify-center">
        <span
          className="text-[44px] sm:text-[64px] text-[#111111] text-center leading-none"
          style={{
            fontFamily: `"${pairing.displayFont}", sans-serif`,
            fontWeight: weight,
            letterSpacing: `${trackingEm}em`,
          }}
        >
          {brand.name}
        </span>
      </div>

      {editorMode === 'editor' && (
        <div className="bg-white border border-[#EAEAEA] p-5 flex flex-wrap items-center justify-between gap-5">
          <label className="flex items-center gap-3 text-[12.5px] text-[#555555]">
            <span>Tracking</span>
            <input
              type="range"
              min={-0.06}
              max={0.12}
              step={0.01}
              value={trackingEm}
              onChange={(e) => setTrackingEm(Number(e.target.value))}
              className="w-28 accent-[#111111]"
            />
            <span className="font-mono-spec text-[12px] text-[#111111]">
              {trackingEm.toFixed(2)}em
            </span>
          </label>

          <div className="flex items-center gap-2">
            {[400, 500, 600, 700].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWeight(w)}
                className={`px-3 py-1.5 font-mono-spec text-[12px] border cursor-pointer ${
                  weight === w
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#555555] border-[#DEDEDE]'
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
