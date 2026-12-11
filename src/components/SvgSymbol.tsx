'use client';

import React from 'react';
import { extractSvgInner } from '../utils/brandExporters';

interface SvgSymbolProps {
  svg?: string;
  svgMarkup?: string;
  className?: string;
  color?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

export const SvgSymbol: React.FC<SvgSymbolProps> = ({
  svg,
  svgMarkup,
  className = 'w-12 h-12',
  color,
  style,
  ariaLabel = 'Brand symbol',
}) => {
  const { viewBox, inner } = extractSvgInner(svg ?? svgMarkup ?? '');

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ color, ...style }}
      role="img"
      aria-label={ariaLabel}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
};
