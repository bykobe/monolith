'use client';

import { useRef, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import type { BrandProfile } from '../types/brand';
import { sanitizeSvgMarkup } from '../utils/brandExporters';
import { SvgSymbol } from './SvgSymbol';

interface BrandSettingsModalProps {
  brand: BrandProfile;
  canDelete: boolean;
  onClose: () => void;
  onSave: (patch: Partial<BrandProfile>) => void;
  onDelete: () => void;
}

export function BrandSettingsModal({
  brand,
  canDelete,
  onClose,
  onSave,
  onDelete,
}: BrandSettingsModalProps) {
  const [name, setName] = useState(brand.name);
  const [domain, setDomain] = useState(brand.domain);
  const [tagline, setTagline] = useState(brand.tagline);
  const [accentColor, setAccentColor] = useState(brand.accentColor);
  const [symbolSvg, setSymbolSvg] = useState(brand.symbolSvg);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSvgFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const clean = sanitizeSvgMarkup(String(reader.result || ''));
      if (clean) setSymbolSvg(clean);
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || brand.name,
      domain: domain.trim() || brand.domain,
      tagline: tagline.trim() || brand.tagline,
      accentColor: accentColor.toUpperCase(),
      symbolSvg,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Brandbook settings"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white max-w-lg w-full border border-[#E5E5E5] shadow-2xl p-7 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-[26px] font-normal text-[#111111] leading-none">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1 text-[#777777] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="settings-brand-name" className="block text-[12px] text-[#666666] mb-1">
              Brand Name
            </label>
            <input
              id="settings-brand-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-[#DEDEDE] px-3 py-2 text-[14px] text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-brand-domain" className="block text-[12px] text-[#666666] mb-1">
                Domain
              </label>
              <input
                id="settings-brand-domain"
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full border border-[#DEDEDE] px-3 py-2 text-[14px] text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label htmlFor="settings-accent-color" className="block text-[12px] text-[#666666] mb-1">
                Sidebar &amp; Cover Color
              </label>
              <div className="flex items-center gap-2 border border-[#DEDEDE] px-2.5 py-1.5">
                <input
                  id="settings-accent-color"
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value.toUpperCase())}
                  className="w-7 h-7 p-0 border border-black/15 cursor-pointer"
                />
                <span className="font-mono-spec text-[12.5px] text-[#111111]">
                  {accentColor.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="settings-brand-tagline" className="block text-[12px] text-[#666666] mb-1">
              Tagline
            </label>
            <input
              id="settings-brand-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full border border-[#DEDEDE] px-3 py-2 text-[14px] text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#F0F0F0]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#0A0A0A] text-white flex items-center justify-center">
                <SvgSymbol svg={symbolSvg} className="w-6 h-6" />
              </div>
              <span className="text-[12.5px] text-[#666666]">Primary Symbol</span>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".svg,image/svg+xml"
              className="hidden"
              onChange={(e) => handleSvgFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] border border-[#DEDEDE] hover:border-[#111111] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Replace SVG
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-between gap-3">
          {canDelete ? (
            <button
              type="button"
              onClick={() => {
                onDelete();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-[12.5px] text-[#DC2626] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] text-[#555555] hover:text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-[13px] font-medium bg-[#111111] text-white hover:bg-[#2A2A2A] cursor-pointer"
            >
              Save changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
