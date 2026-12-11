import { isLightColor } from '../utils/colorMath';
import { SvgSymbol } from './SvgSymbol';

interface BrandCoverPosterProps {
  name: string;
  color: string;
  symbolSvg: string;
  displayFont?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandCoverPoster({
  name,
  color,
  symbolSvg,
  displayFont = 'DM Sans',
  className = '',
  size = 'md',
}: BrandCoverPosterProps) {
  const light = isLightColor(color);
  const ink = light ? '#0A0A0A' : '#FFFFFF';
  const cleanLabel = (name.trim() || 'YOUR BRAND').toUpperCase();

  const iconSize =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';
  const aaSize =
    size === 'sm'
      ? 'text-[22px]'
      : size === 'lg'
        ? 'text-[38px]'
        : 'text-[28px]';
  const pad = size === 'sm' ? 'p-2.5' : size === 'lg' ? 'p-4' : 'p-3';

  return (
    <div
      className={`aspect-[3/4] relative overflow-hidden select-none flex flex-col justify-between ${pad} ${className}`}
      style={{
        backgroundColor: color,
        color: ink,
      }}
    >
      {/* Top-right symbol */}
      <div className="flex justify-end">
        <SvgSymbol svg={symbolSvg} className={iconSize} />
      </div>

      {/* Bottom Aa specimen + vertical spine label */}
      <div className="flex items-end justify-between gap-1">
        <span
          className={`${aaSize} leading-none tracking-[-0.03em] font-normal`}
          style={{ fontFamily: `"${displayFont}", sans-serif` }}
        >
          Aa
        </span>
        <span
          className="text-[6px] tracking-[0.09em] uppercase opacity-55 leading-none whitespace-nowrap"
          style={{
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
          }}
        >
          BRANDBOOK — {cleanLabel}
        </span>
      </div>
    </div>
  );
}
