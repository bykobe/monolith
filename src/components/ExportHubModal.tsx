'use client';

import { useState } from 'react';
import { Archive, Check, Copy, Download, Printer, X } from 'lucide-react';
import type { BrandProfile, FontPairing } from '../types/brand';
import {
  downloadBrandZipPack,
  downloadSvgAsPng,
  downloadTextFile,
  generateBrandSkillMd,
  generateCssTokens,
  generateLogoSvgVariant,
  generateTailwindTheme,
  generateW3cJsonTokens,
} from '../utils/brandExporters';

interface ExportHubModalProps {
  brand: BrandProfile;
  pairing: FontPairing;
  onClose: () => void;
  onOpenPrintModal: () => void;
}

type TokenTab = 'skill' | 'css' | 'json' | 'tailwind';

export function ExportHubModal({
  brand,
  pairing,
  onClose,
  onOpenPrintModal,
}: ExportHubModalProps) {
  const [tab, setTab] = useState<TokenTab>('skill');
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);

  const slug = brand.slug || 'brand';

  const tokenContent =
    tab === 'skill'
      ? generateBrandSkillMd(brand, pairing)
      : tab === 'css'
        ? generateCssTokens(brand, pairing)
        : tab === 'json'
          ? generateW3cJsonTokens(brand, pairing)
          : generateTailwindTheme(brand, pairing);

  const tokenFilename =
    tab === 'skill'
      ? 'SKILL.md'
      : tab === 'css'
        ? 'tokens.css'
        : tab === 'json'
          ? 'tokens.json'
          : 'tailwind.theme.css';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(tokenContent);
    } catch {
      /* fallback ignored */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleZip = async () => {
    setZipping(true);
    try {
      await downloadBrandZipPack(brand, pairing);
    } finally {
      setZipping(false);
    }
  };

  const primarySvg = generateLogoSvgVariant(brand, 'primary-dark', pairing);
  const horizSvg = generateLogoSvgVariant(brand, 'horizontal-lockup', pairing);

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export brand pack and AI tokens"
    >
      <div className="bg-white max-w-3xl w-full border border-[#E5E5E5] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-7 py-5 border-b border-[#EAEAEA] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-[26px] font-normal text-[#111111] leading-none">
              Export · {brand.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export hub"
            className="p-1.5 text-[#777777] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-7 overflow-y-auto space-y-6">
          {/* Primary Download Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleZip}
              disabled={zipping}
              className="bg-[#0A0A0A] text-white p-4 flex items-center justify-between hover:bg-[#222222] transition-colors cursor-pointer"
            >
              <span className="text-[13.5px] font-medium">
                {zipping ? 'Preparing ZIP...' : 'Download Brand Pack (.zip)'}
              </span>
              <Archive className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrintModal();
              }}
              className="bg-[#F4F4F4] text-[#111111] border border-[#E2E2E2] p-4 flex items-center justify-between hover:border-[#111111] transition-colors cursor-pointer"
            >
              <span className="text-[13.5px] font-medium">A4 Landscape PDF</span>
              <Printer className="w-4 h-4" />
            </button>
          </div>

          {/* Vector & Raster Quick Downloads */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(`${slug}-symbol.svg`, primarySvg, 'image/svg+xml;charset=utf-8')
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-[#DEDEDE] hover:border-[#111111] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Symbol SVG
            </button>
            <button
              type="button"
              onClick={() => downloadSvgAsPng(primarySvg, `${slug}-symbol.png`, 2)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-[#DEDEDE] hover:border-[#111111] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Symbol PNG 2x
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(`${slug}-lockup.svg`, horizSvg, 'image/svg+xml;charset=utf-8')
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-[#DEDEDE] hover:border-[#111111] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Lockup SVG
            </button>
          </div>

          {/* Code / AI Context Tabs */}
          <div className="border border-[#EAEAEA]">
            <div className="bg-[#F7F7F7] px-4 py-2.5 border-b border-[#EAEAEA] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'skill', label: 'SKILL.md' },
                    { id: 'css', label: 'CSS' },
                    { id: 'json', label: 'W3C JSON' },
                    { id: 'tailwind', label: 'Tailwind v4' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                      tab === t.id
                        ? 'bg-[#111111] text-white'
                        : 'text-[#666666] hover:text-[#111111]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[12px] border border-[#DEDEDE] bg-white hover:border-[#111111] cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(tokenFilename, tokenContent)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[12px] bg-[#111111] text-white cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  {tokenFilename}
                </button>
              </div>
            </div>

            <pre className="p-4 bg-[#FAFAFA] font-mono-spec text-[11.5px] leading-relaxed text-[#222222] max-h-64 overflow-y-auto whitespace-pre-wrap break-words">
              {tokenContent}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
