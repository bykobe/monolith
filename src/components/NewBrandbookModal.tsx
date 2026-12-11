'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Plus, X } from 'lucide-react';
import { PRESET_SYMBOLS, SYMBL_HEAD_MARK_SVG } from '../data/defaultBrand';
import { sanitizeSvgMarkup } from '../utils/brandExporters';
import type { CreateBrandInput } from '../utils/brandStorage';
import { BrandCoverPoster } from './BrandCoverPoster';
import { SvgSymbol } from './SvgSymbol';

interface NewBrandbookModalProps {
  onClose: () => void;
  onCreate: (input: CreateBrandInput) => void;
}

export function NewBrandbookModal({ onClose, onCreate }: NewBrandbookModalProps) {
  const [name, setName] = useState('');
  const [symbolSvg, setSymbolSvg] = useState<string>('');
  const [wordmarkSvg, setWordmarkSvg] = useState<string>('');
  const [colors, setColors] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const symbolInputRef = useRef<HTMLInputElement>(null);
  const wordmarkInputRef = useRef<HTMLInputElement>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !modalCardRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(modalCardRef.current, {
        y: 16,
        scale: 0.985,
        opacity: 0,
        duration: 0.24,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, modalCardRef);
    return () => ctx.revert();
  }, []);

  const handleSvgFile = (
    file: File | undefined,
    setter: (svg: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const clean = sanitizeSvgMarkup(text);
      if (!clean) {
        setErrorMsg('Please select a valid .svg file.');
        return;
      }
      setErrorMsg(null);
      setter(clean);
    };
    reader.readAsText(file);
  };

  const handleAddColor = () => {
    if (colors.length >= 3) return;
    const defaults = ['#1423F0', '#54FF5E', '#FF3B30'];
    setColors((prev) => [...prev, defaults[prev.length] || '#111111']);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Enter a brand name to continue.');
      return;
    }
    onCreate({
      name: name.trim(),
      symbolSvg: symbolSvg || SYMBL_HEAD_MARK_SVG,
      wordmarkSvg: wordmarkSvg || undefined,
      colors: colors.length > 0 ? colors : ['#1423F0'],
    });
  };

  const previewColor = colors[0] || '#1423F0';
  const previewSymbol = symbolSvg || SYMBL_HEAD_MARK_SVG;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="New brandbook"
    >
      <div
        ref={modalCardRef}
        className="w-full max-w-[820px] bg-[#F4F4F4] grid grid-cols-1 md:grid-cols-2 shadow-2xl overflow-hidden"
      >
        {/* Left Creation Form */}
        <form onSubmit={handleSubmit} className="p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="font-editorial text-[32px] font-normal tracking-[-0.02em] leading-none text-[#111111]">
              New brandbook
            </h2>
            <p className="text-[12.5px] text-[#777777] mt-2.5 leading-relaxed">
              Your logo is all it takes: the cover, the favicon and the share image are made from it.
            </p>

            {/* Name */}
            <div className="mt-5">
              <label
                htmlFor="new-brand-name"
                className="block text-[12px] text-[#555555] mb-1.5"
              >
                Name
              </label>
              <input
                id="new-brand-name"
                type="text"
                placeholder="Acme Studio"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                autoFocus
                className="w-full bg-white border border-[#DEDEDE] px-3 py-2 text-[14px] text-[#111111] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#111111]"
              />
            </div>

            {/* Dual SVG Upload Boxes */}
            <div className="grid grid-cols-2 gap-3.5 mt-4">
              <div>
                <span className="block text-[11.5px] text-[#555555] mb-1.5 whitespace-nowrap">
                  Symbol
                </span>
                <input
                  ref={symbolInputRef}
                  type="file"
                  accept=".svg,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handleSvgFile(e.target.files?.[0], setSymbolSvg)}
                />
                <button
                  type="button"
                  onClick={() => symbolInputRef.current?.click()}
                  className="w-full aspect-[4/3] bg-[#E8E8E8] hover:bg-[#DFDFDF] transition-colors flex flex-col items-center justify-center p-3 text-center cursor-pointer"
                >
                  {symbolSvg ? (
                    <>
                      <SvgSymbol svg={symbolSvg} className="w-8 h-8 text-[#111111]" />
                      <span className="text-[11px] text-[#666666] mt-2">Replace SVG</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-[#111111] mb-2" />
                      <span className="text-[12.5px] font-medium text-[#111111]">
                        Upload an SVG
                      </span>
                    </>
                  )}
                </button>
              </div>

              <div>
                <span className="block text-[11.5px] text-[#555555] mb-1.5 whitespace-nowrap truncate">
                  Symbol + wordmark (optional)
                </span>
                <input
                  ref={wordmarkInputRef}
                  type="file"
                  accept=".svg,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handleSvgFile(e.target.files?.[0], setWordmarkSvg)}
                />
                <button
                  type="button"
                  onClick={() => wordmarkInputRef.current?.click()}
                  className="w-full aspect-[4/3] bg-[#E8E8E8] hover:bg-[#DFDFDF] transition-colors flex flex-col items-center justify-center p-3 text-center cursor-pointer"
                >
                  {wordmarkSvg ? (
                    <>
                      <SvgSymbol svg={wordmarkSvg} className="w-10 h-8 text-[#111111]" />
                      <span className="text-[11px] text-[#666666] mt-2">Replace SVG</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-[#111111] mb-2" />
                      <span className="text-[12.5px] font-medium text-[#111111]">
                        Upload an SVG
                      </span>
                      <span className="text-[10.5px] text-[#7A7A7A] mt-0.5">
                        Or add it later in Settings
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick SVG mark preset selector for rapid testing */}
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#888888]">
                Both logos can be replaced anytime in Settings.
              </span>
              <div className="flex items-center gap-1 shrink-0" aria-label="Preset marks">
                {PRESET_SYMBOLS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    onClick={() => setSymbolSvg(preset.svg)}
                    className={`w-6 h-6 p-1 border transition-colors cursor-pointer ${
                      symbolSvg === preset.svg
                        ? 'border-[#111111] bg-white text-[#111111]'
                        : 'border-transparent hover:border-[#CCCCCC] text-[#666666]'
                    }`}
                  >
                    <SvgSymbol svg={preset.svg} className="w-full h-full" />
                  </button>
                ))}
              </div>
            </div>

            {/* Colors (optional) */}
            <div className="mt-4">
              <span className="block text-[12px] text-[#555555] mb-1.5">
                Colors (optional)
              </span>
              <div className="flex items-center gap-2.5 flex-wrap">
                {colors.map((hex, idx) => (
                  <div key={idx} className="relative flex items-center">
                    <input
                      type="color"
                      value={hex}
                      onChange={(e) =>
                        setColors((prev) =>
                          prev.map((c, i) => (i === idx ? e.target.value.toUpperCase() : c))
                        )
                      }
                      aria-label={`Color ${idx + 1}`}
                      className="w-9 h-9 p-0 border border-[#CCCCCC] bg-white cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setColors((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove color ${idx + 1}`}
                      className=" -ml-2 -mt-6 w-4 h-4 rounded-full bg-[#111111] text-white flex items-center justify-center text-[10px] cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}

                {colors.length < 3 && (
                  <button
                    type="button"
                    onClick={handleAddColor}
                    aria-label="Add brand color"
                    className="w-9 h-9 border border-dashed border-[#BDBDBD] bg-white hover:border-[#111111] flex items-center justify-center text-[#555555] hover:text-[#111111] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}

                <span className="text-[12px] text-[#888888]">
                  Up to three, more can be added later.
                </span>
              </div>
            </div>

            {errorMsg && (
              <p className="mt-3 text-[12px] text-[#DC2626]">{errorMsg}</p>
            )}
          </div>

          <div className="mt-7 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-[13px] font-medium text-[#111111] hover:opacity-70 transition-opacity cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-5 py-2.5 text-[13px] font-medium bg-[#111111] text-white disabled:bg-[#8E8E8E] hover:bg-[#2A2A2A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Create brandbook
            </button>
          </div>
        </form>

        {/* Right Live Cover Preview Stage */}
        <div className="bg-[#080808] p-8 hidden md:flex items-center justify-center">
          <BrandCoverPoster
            name={name || 'YOUR BRAND'}
            color={previewColor}
            symbolSvg={previewSymbol}
            displayFont="DM Sans"
            size="lg"
            className="w-[196px]"
          />
        </div>
      </div>
    </div>
  );
}
