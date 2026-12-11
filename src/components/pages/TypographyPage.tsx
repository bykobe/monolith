'use client';

import { useState } from 'react';
import type { BrandProfile, EditorMode, FontPairing } from '../../types/brand';
import { FONT_PAIRINGS } from '../../data/defaultBrand';

interface TypographyPageProps {
  brand: BrandProfile;
  pairing: FontPairing;
  editorMode: EditorMode;
  onUpdateBrand: (patch: Partial<BrandProfile>) => void;
}

export function TypographyPage({
  brand,
  pairing,
  editorMode,
  onUpdateBrand,
}: TypographyPageProps) {
  const [sampleText, setSampleText] = useState(brand.name);
  const [fontSizePx, setFontSizePx] = useState(52);
  const [weight, setWeight] = useState(500);

  return (
    <div className="space-y-6">
      {/* Primary Specimen Stage */}
      <div className="bg-white border border-[#EAEAEA] p-8 sm:p-12 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#EFEFEF] pb-8">
          <div
            className="text-[84px] sm:text-[116px] leading-none tracking-[-0.03em] text-[#111111]"
            style={{ fontFamily: `"${pairing.displayFont}", sans-serif` }}
          >
            Aa
          </div>
          <div className="text-right">
            <p className="text-[18px] font-medium text-[#111111]">{pairing.displayFont}</p>
            <p className="text-[13px] text-[#777777] mt-1">
              {pairing.bodyFont} · {pairing.monoFont}
            </p>
          </div>
        </div>

        <p
          className="text-[22px] sm:text-[26px] leading-relaxed text-[#333333] tracking-tight"
          style={{ fontFamily: `"${pairing.bodyFont}", sans-serif` }}
        >
          A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
          <br />
          a b c d e f g h i j k l m n o p q r s t u v w x y z · 0 1 2 3 4 5 6 7 8 9
        </p>
      </div>

      {/* Pairing Switcher (Editor mode) */}
      {editorMode === 'editor' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FONT_PAIRINGS.map((p) => {
            const active = p.id === pairing.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onUpdateBrand({ selectedPairingId: p.id })}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#111111] border-[#EAEAEA] hover:border-[#111111]'
                }`}
              >
                <p
                  className="text-[18px] leading-tight"
                  style={{ fontFamily: `"${p.displayFont}", sans-serif` }}
                >
                  {p.displayFont}
                </p>
                <p
                  className={`text-[12px] mt-1.5 ${
                    active ? 'text-white/70' : 'text-[#777777]'
                  }`}
                >
                  {p.bodyFont}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Playground */}
      <div className="bg-white border border-[#EAEAEA] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-[12.5px] text-[#777777]">Specimen</span>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-[12px] text-[#666666]">
              <span>Size</span>
              <input
                type="range"
                min={24}
                max={88}
                value={fontSizePx}
                onChange={(e) => setFontSizePx(Number(e.target.value))}
                className="w-24 accent-[#111111]"
              />
              <span className="font-mono-spec text-[#111111]">{fontSizePx}px</span>
            </label>
            <div className="flex gap-1">
              {[400, 500, 600, 700].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeight(w)}
                  className={`px-2.5 py-1 font-mono-spec text-[11.5px] border cursor-pointer ${
                    weight === w
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'border-[#E2E2E2] text-[#666666]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        <input
          type="text"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          aria-label="Live typography specimen text"
          className="w-full bg-transparent border-b border-[#EFEFEF] pb-3 focus:outline-none focus:border-[#111111] text-[#111111]"
          style={{
            fontFamily: `"${pairing.displayFont}", sans-serif`,
            fontSize: `${fontSizePx}px`,
            fontWeight: weight,
            lineHeight: 1.1,
          }}
        />
      </div>

      {/* Type Scale Table */}
      <div className="bg-white border border-[#EAEAEA] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EAEAEA] text-[12px] text-[#777777]">
              <th className="py-3.5 px-5 font-normal">Role</th>
              <th className="py-3.5 px-5 font-normal">Size</th>
              <th className="py-3.5 px-5 font-normal">Leading</th>
              <th className="py-3.5 px-5 font-normal">Tracking</th>
              <th className="py-3.5 px-5 font-normal">Weight</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0F0] text-[13px]">
            {brand.typeScale.map((step) => (
              <tr key={step.id}>
                <td className="py-3.5 px-5 font-medium text-[#111111]">{step.role}</td>
                <td className="py-3.5 px-5 font-mono-spec text-[#555555]">
                  {step.desktopSize}
                </td>
                <td className="py-3.5 px-5 font-mono-spec text-[#555555]">{step.lineHeight}</td>
                <td className="py-3.5 px-5 font-mono-spec text-[#555555]">
                  {step.letterSpacing}
                </td>
                <td className="py-3.5 px-5 font-mono-spec text-[#555555]">{step.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
