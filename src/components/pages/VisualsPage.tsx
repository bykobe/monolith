import { useState } from 'react';
import { Grid } from 'lucide-react';
import type { BrandProfile } from '../../types/brand';
import { BrandCoverPoster } from '../BrandCoverPoster';
import { FONT_PAIRINGS } from '../../data/defaultBrand';

interface VisualsPageProps {
  brand: BrandProfile;
}

const STUDIO_PLATES = [
  {
    src: '/src/assets/images/brand_architectural_signage_1797000231309.jpg',
    caption: 'Architectural Signage',
  },
  {
    src: '/src/assets/images/brand_stationery_flatlay_1797000230795.jpg',
    caption: 'Tactile Stationery',
  },
  {
    src: '/src/assets/images/brand_editorial_packaging_1797000230998.jpg',
    caption: 'Editorial Packaging',
  },
];

export function VisualsPage({ brand }: VisualsPageProps) {
  const [showGrid, setShowGrid] = useState(false);
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const pairing =
    FONT_PAIRINGS.find((p) => p.id === brand.selectedPairingId) || FONT_PAIRINGS[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-[#777777]">Brand Cover &amp; Art Direction</span>
        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] border transition-colors cursor-pointer ${
            showGrid
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#555555] border-[#DEDEDE] hover:border-[#111111]'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          12-Col Grid
        </button>
      </div>

      {/* Live Brand Cover Showcase */}
      <div className="bg-[#080808] p-10 sm:p-14 flex items-center justify-center relative overflow-hidden">
        {showGrid && (
          <div className="absolute inset-0 grid grid-cols-12 gap-2 px-6 pointer-events-none">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-[#1423F0]/20 border-x border-[#1423F0]/35 h-full" />
            ))}
          </div>
        )}
        <BrandCoverPoster
          name={brand.name}
          color={brand.accentColor}
          symbolSvg={brand.symbolSvg}
          displayFont={pairing.displayFont}
          size="lg"
          className="w-[210px] sm:w-[240px] relative z-10"
        />
      </div>

      {/* Curated Studio Photography Plates */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {STUDIO_PLATES.map((plate) => (
          <figure key={plate.caption} className="bg-white border border-[#EAEAEA] overflow-hidden">
            <div className="aspect-[4/3] relative bg-[#EAEAEA] overflow-hidden">
              {!broken[plate.src] ? (
                <img
                  src={plate.src}
                  alt={plate.caption}
                  referrerPolicy="no-referrer"
                  onError={() => setBroken((b) => ({ ...b, [plate.src]: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#1A1A1A] text-white/70 text-[12px]">
                  {plate.caption}
                </div>
              )}

              {showGrid && (
                <div className="absolute inset-0 grid grid-cols-6 gap-1 px-2 pointer-events-none">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="bg-[#1423F0]/15 border-x border-[#1423F0]/30 h-full" />
                  ))}
                </div>
              )}
            </div>
            <figcaption className="px-4 py-3 text-[12.5px] text-[#555555]">
              {plate.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
