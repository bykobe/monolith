'use client';

import React from 'react';
import { Printer, X } from 'lucide-react';
import type { BrandProfile, FontPairing } from '../types/brand';
import { findNearestPantone, formatCmykString, formatRgbString } from '../utils/colorMath';
import { BrandCoverPoster } from './BrandCoverPoster';

interface PrintPdfModalProps {
  open: boolean;
  brand: BrandProfile;
  pairing: FontPairing;
  onClose: () => void;
}

export const PrintPdfModal: React.FC<PrintPdfModalProps> = ({
  open,
  brand,
  pairing,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] overflow-y-auto p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-modal-title"
    >
      <div className="max-w-5xl mx-auto">
        <div className="no-print mb-6 p-4 bg-white border border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="print-modal-title"
              className="font-editorial text-[20px] font-normal text-[#111111]"
            >
              A4 Landscape · {brand.name}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#111111] text-white hover:bg-[#2A2A2A] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print A4 PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="p-2 border border-[#E2E2E2] text-[#555555] hover:text-[#111111] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div id="a4-print-sheet" className="space-y-8 text-[#111111]">
          {/* Spread 1: Cover */}
          <div className="bg-white border border-[#E5E5E5] p-10 aspect-[1.414/1] flex flex-col justify-between print-page-break">
            <div className="flex items-center justify-between text-[12px] text-[#777777]">
              <span>{brand.domain}</span>
              <span className="font-mono-spec">{brand.createdAt}</span>
            </div>

            <div className="my-auto flex items-center justify-between gap-10">
              <div>
                <h1
                  style={{ fontFamily: `"${pairing.displayFont}", sans-serif` }}
                  className="text-5xl font-normal tracking-tight mb-4"
                >
                  {brand.name}
                </h1>
                <p className="text-base text-[#666666] max-w-md">{brand.tagline}</p>
              </div>
              <BrandCoverPoster
                name={brand.name}
                color={brand.accentColor}
                symbolSvg={brand.symbolSvg}
                displayFont={pairing.displayFont}
                size="md"
                className="w-[180px] shrink-0"
              />
            </div>

            <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-between text-[11.5px] text-[#888888]">
              <span>Brand Guidelines</span>
              <span className="font-mono-spec">01 / 03</span>
            </div>
          </div>

          {/* Spread 2: Palette */}
          <div className="bg-white border border-[#E5E5E5] p-10 aspect-[1.414/1] flex flex-col justify-between print-page-break">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAEAEA]">
              <h3 className="text-2xl font-normal">Colors</h3>
              <span className="font-mono-spec text-[12px] text-[#777777]">
                HEX · RGB · CMYK · Pantone
              </span>
            </div>

            <div className="grid grid-cols-3 gap-5 my-auto">
              {brand.colors.map((c) => (
                <div key={c.id} className="border border-[#EAEAEA]">
                  <div className="h-24" style={{ backgroundColor: c.hex }} />
                  <div className="p-3.5 text-[12px] space-y-1">
                    <div className="font-medium">{c.name}</div>
                    <div className="font-mono-spec text-[#555555]">{c.hex}</div>
                    <div className="font-mono-spec text-[#777777]">RGB {formatRgbString(c.hex)}</div>
                    <div className="font-mono-spec text-[#777777]">CMYK {formatCmykString(c.hex)}</div>
                    <div className="font-mono-spec text-[#777777]">{findNearestPantone(c.hex).code}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-between text-[11.5px] text-[#888888]">
              <span>{brand.name}</span>
              <span className="font-mono-spec">02 / 03</span>
            </div>
          </div>

          {/* Spread 3: Typography */}
          <div className="bg-white border border-[#E5E5E5] p-10 aspect-[1.414/1] flex flex-col justify-between">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAEAEA]">
              <h3 className="text-2xl font-normal">Typography</h3>
              <span className="font-mono-spec text-[12px] text-[#777777]">
                {pairing.displayFont} + {pairing.bodyFont}
              </span>
            </div>

            <div className="divide-y divide-[#EFEFEF] my-auto">
              {brand.typeScale.map((t) => (
                <div key={t.id} className="py-3.5 flex items-center justify-between gap-6 text-[12px]">
                  <div className="w-32 font-medium">{t.role}</div>
                  <div className="w-28 font-mono-spec text-[#666666]">{t.desktopSize}</div>
                  <div className="w-20 font-mono-spec text-[#666666]">LH {t.lineHeight}</div>
                  <div className="flex-1 truncate">{t.sample}</div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-between text-[11.5px] text-[#888888]">
              <span>{brand.name}</span>
              <span className="font-mono-spec">03 / 03</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
