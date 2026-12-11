'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { BrandPageId, BrandProfile, EditorMode, FontPairing } from '../../types/brand';
import { isLightColor } from '../../utils/colorMath';
import { generateEmailSignatureHtml } from '../../utils/brandExporters';
import { SvgSymbol } from '../SvgSymbol';

interface ApplicationsPagesProps {
  page: BrandPageId;
  brand: BrandProfile;
  pairing: FontPairing;
  editorMode: EditorMode;
}

export function ApplicationsPages({
  page,
  brand,
  pairing,
  editorMode,
}: ApplicationsPagesProps) {
  const [personName, setPersonName] = useState('Alex Rivera');
  const [personRole, setPersonRole] = useState('Creative Director');
  const [copiedHtml, setCopiedHtml] = useState(false);

  const accentFg = isLightColor(brand.accentColor) ? '#0A0A0A' : '#FFFFFF';

  /* 1. Social Media */
  if (page === 'apps-social') {
    return (
      <div className="bg-white border border-[#EAEAEA] overflow-hidden">
        <div
          className="h-44 sm:h-52 relative flex items-center justify-center p-8"
          style={{ backgroundColor: brand.accentColor, color: accentFg }}
        >
          <div className="flex items-center gap-3">
            <SvgSymbol svg={brand.symbolSvg} className="w-10 h-10" />
            <span
              className="text-[26px] tracking-tight"
              style={{ fontFamily: `"${pairing.displayFont}", sans-serif` }}
            >
              {brand.name}
            </span>
          </div>
        </div>

        <div className="px-6 sm:px-8 pb-8">
          <div className="-mt-10 relative z-10 w-20 h-20 rounded-full bg-[#080808] text-white border-4 border-white flex items-center justify-center">
            <SvgSymbol svg={brand.symbolSvg} className="w-9 h-9" />
          </div>
          <div className="mt-4">
            <h2 className="text-[18px] font-medium text-[#111111]">{brand.name}</h2>
            <p className="text-[13px] text-[#777777] mt-0.5">@{brand.slug}</p>
            <p className="text-[13.5px] text-[#444444] mt-3 max-w-md">{brand.tagline}</p>
          </div>
        </div>
      </div>
    );
  }

  /* 2. App Icon */
  if (page === 'apps-icon') {
    const variants = [
      { label: 'Brand', bg: brand.accentColor, fg: accentFg },
      { label: 'Dark', bg: '#0A0A0A', fg: '#FFFFFF' },
      { label: 'Light', bg: '#FFFFFF', fg: '#0A0A0A' },
      { label: '1-Bit', bg: '#1E1E1E', fg: brand.accentColor },
    ];

    return (
      <div className="space-y-6">
        <div className="bg-white border border-[#EAEAEA] p-8 sm:p-10 grid grid-cols-2 sm:grid-cols-4 gap-8 place-items-center">
          {variants.map((v) => (
            <div key={v.label} className="flex flex-col items-center gap-3">
              <div
                className="w-20 h-20 rounded-[18px] border border-black/10 shadow-sm flex items-center justify-center"
                style={{ backgroundColor: v.bg, color: v.fg }}
              >
                <SvgSymbol svg={brand.symbolSvg} className="w-10 h-10" />
              </div>
              <span className="text-[12px] text-[#666666]">{v.label}</span>
            </div>
          ))}
        </div>

        <div className="bg-[#080808] text-white p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 bg-[#1B1B1E] px-3.5 py-2 max-w-[260px]">
            <SvgSymbol svg={brand.symbolSvg} className="w-4 h-4 text-white shrink-0" />
            <span className="text-[12px] truncate">{brand.name}</span>
          </div>
          <span className="font-mono-spec text-[12px] text-white/60">16×16 · 512×512</span>
        </div>
      </div>
    );
  }

  /* 3. Email Signature */
  if (page === 'apps-email') {
    const html = generateEmailSignatureHtml(brand, personName, personRole);

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(html);
      } catch {
        /* fallback ignored */
      }
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 1500);
    };

    return (
      <div className="space-y-5">
        <div className="bg-white border border-[#EAEAEA] p-8 sm:p-12">
          <div className="flex items-start gap-4">
            <div
              className="w-11 h-11 rounded-[4px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: brand.accentColor, color: accentFg }}
            >
              <SvgSymbol svg={brand.symbolSvg} className="w-6 h-6" />
            </div>
            <div className="border-l border-[#E5E5E5] pl-4">
              <p className="text-[15px] font-semibold text-[#111111] leading-tight">
                {personName}
              </p>
              <p className="text-[12.5px] text-[#666666] mt-1">
                {personRole} · {brand.name}
              </p>
              <p className="text-[12.5px] text-[#111111] mt-2 font-mono-spec">{brand.domain}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#EAEAEA] p-5 flex flex-wrap items-center justify-between gap-4">
          {editorMode === 'editor' ? (
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                aria-label="Signature Name"
                className="border border-[#DEDEDE] px-3 py-1.5 text-[13px] text-[#111111]"
              />
              <input
                type="text"
                value={personRole}
                onChange={(e) => setPersonRole(e.target.value)}
                aria-label="Signature Role"
                className="border border-[#DEDEDE] px-3 py-1.5 text-[13px] text-[#111111]"
              />
            </div>
          ) : (
            <span className="text-[13px] text-[#777777]">HTML Email Block</span>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium bg-[#111111] text-white cursor-pointer"
          >
            {copiedHtml ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedHtml ? 'Copied HTML' : 'Copy HTML'}
          </button>
        </div>
      </div>
    );
  }

  /* 4. Billboard & Physical Print */
  return (
    <div className="space-y-4">
      <div
        className="min-h-[300px] p-10 sm:p-14 flex flex-col justify-between border border-black/10"
        style={{ backgroundColor: brand.accentColor, color: accentFg }}
      >
        <div className="flex items-center justify-between">
          <SvgSymbol svg={brand.symbolSvg} className="w-10 h-10" />
          <span className="font-mono-spec text-[12px] opacity-75">{brand.domain}</span>
        </div>
        <p
          className="text-[36px] sm:text-[52px] leading-[1.02] tracking-[-0.03em] max-w-lg"
          style={{ fontFamily: `"${pairing.displayFont}", sans-serif` }}
        >
          {brand.name}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#080808] text-white p-7 aspect-[1.75/1] flex flex-col justify-between">
          <SvgSymbol svg={brand.symbolSvg} className="w-7 h-7" />
          <div>
            <p className="text-[14px] font-medium">{brand.name}</p>
            <p className="font-mono-spec text-[11px] text-white/55 mt-0.5">{brand.domain}</p>
          </div>
        </div>

        <div className="bg-white border border-[#EAEAEA] text-[#111111] p-7 aspect-[1.75/1] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <SvgSymbol svg={brand.symbolSvg} className="w-7 h-7" />
            <span className="font-mono-spec text-[11px] text-[#888888]">STUDIO PASS</span>
          </div>
          <p className="text-[15px] font-medium">{brand.name}</p>
        </div>
      </div>
    </div>
  );
}
