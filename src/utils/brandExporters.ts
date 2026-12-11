import JSZip from 'jszip';
import type { BrandProfile, FontPairing } from '../types/brand';
import { formatCmykString, formatRgbString, findNearestPantone } from './colorMath';

export function sanitizeSvgMarkup(rawSvg: string): string {
  const trimmed = rawSvg.trim();
  if (!trimmed.toLowerCase().includes('<svg')) {
    return '';
  }
  // Strip script tags, foreignObject, and inline event handlers
  let clean = trimmed
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
    .replace(/javascript:/gi, '');

  // Ensure viewBox exists for consistent scaling
  if (!/viewBox\s*=/i.test(clean)) {
    clean = clean.replace(/<svg/i, '<svg viewBox="0 0 120 120"');
  }
  return clean;
}

export function extractSvgInner(svgMarkup: string): { viewBox: string; inner: string } {
  const clean = sanitizeSvgMarkup(svgMarkup);
  const viewBoxMatch = clean.match(/viewBox\s*=\s*["']([^"']+)["']/i);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 120 120';
  const inner = clean
    .replace(/^[\s\S]*?<svg[^>]*>/i, '')
    .replace(/<\/svg>[\s\S]*$/i, '')
    .trim();
  return { viewBox, inner };
}

export function generateLogoSvgVariant(
  brand: BrandProfile,
  variant: 'primary-dark' | 'reversed-light' | 'monochrome' | 'horizontal-lockup' | 'stacked-lockup',
  pairing?: FontPairing
): string {
  const { viewBox, inner } = extractSvgInner(brand.symbolSvg);
  const ink =
    brand.colors.find((c) => c.token === 'ink')?.hex ||
    brand.colors.find((c) => c.role === 'neutral' && c.hex !== '#FAFAFA')?.hex ||
    '#0D0E11';
  const canvas =
    brand.colors.find((c) => c.token === 'canvas')?.hex || '#FFFFFF';
  const displayFont = pairing?.displayFont || 'Bricolage Grotesque';
  const safeName = brand.name
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (variant === 'primary-dark') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="240" height="240" fill="none" style="color:${ink}">
  <rect width="100%" height="100%" fill="none"/>
  <g color="${ink}">${inner}</g>
</svg>`;
  }

  if (variant === 'reversed-light') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="240" height="240" fill="none" style="color:${canvas}">
  <g color="${canvas}">${inner}</g>
</svg>`;
  }

  if (variant === 'monochrome') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="240" height="240" fill="none" style="color:#000000">
  <g color="#000000">${inner}</g>
</svg>`;
  }

  if (variant === 'horizontal-lockup') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 120" width="420" height="120" fill="none">
  <svg x="12" y="12" width="96" height="96" viewBox="${viewBox}" style="color:${ink}">
    ${inner}
  </svg>
  <text x="128" y="74" fill="${ink}" font-family="${displayFont}, sans-serif" font-size="44" font-weight="700" letter-spacing="-0.03em">${safeName}</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" width="240" height="200" fill="none">
  <svg x="72" y="16" width="96" height="96" viewBox="${viewBox}" style="color:${ink}">
    ${inner}
  </svg>
  <text x="120" y="156" text-anchor="middle" fill="${ink}" font-family="${displayFont}, sans-serif" font-size="32" font-weight="700" letter-spacing="-0.03em">${safeName}</text>
</svg>`;
}

export function generateCssTokens(brand: BrandProfile, pairing: FontPairing): string {
  const colorLines = brand.colors
    .map(
      (c) =>
        `  --color-${c.token}: ${c.hex}; /* ${c.name} · ${findNearestPantone(c.hex).code} */`
    )
    .join('\n');

  return `:root {
  /* ${brand.name} — Brand Color Tokens */
${colorLines}

  /* Typography */
  --font-display: "${pairing.displayFont}", sans-serif;
  --font-body: "${pairing.bodyFont}", sans-serif;
  --font-mono: "${pairing.monoFont}", monospace;

  /* Spatial Grid */
  --grid-unit: 8px;
  --container-max: 1200px;
}
`;
}

export function generateTailwindTheme(brand: BrandProfile, pairing: FontPairing): string {
  const colorLines = brand.colors
    .map((c) => `  --color-brand-${c.token}: ${c.hex};`)
    .join('\n');

  return `@theme {
${colorLines}
  --font-display: "${pairing.displayFont}", sans-serif;
  --font-sans: "${pairing.bodyFont}", sans-serif;
  --font-mono: "${pairing.monoFont}", monospace;
}
`;
}

export function generateW3cJsonTokens(brand: BrandProfile, pairing: FontPairing): string {
  const colorsObj: Record<string, { $value: string; $type: string; $description: string }> = {};
  for (const swatch of brand.colors) {
    colorsObj[swatch.token] = {
      $value: swatch.hex,
      $type: 'color',
      $description: `${swatch.name} (${swatch.role}) — ${swatch.usage}`,
    };
  }

  const payload = {
    $schema: 'https://tr.designtokens.org/format/',
    brand: {
      name: brand.name,
      version: brand.version,
      domain: brand.domain,
    },
    color: colorsObj,
    typography: {
      display: { $value: pairing.displayFont, $type: 'fontFamily' },
      body: { $value: pairing.bodyFont, $type: 'fontFamily' },
      mono: { $value: pairing.monoFont, $type: 'fontFamily' },
    },
  };

  return JSON.stringify(payload, null, 2);
}

export function generateBrandSkillMd(brand: BrandProfile, pairing: FontPairing): string {
  const slug = brand.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const colorTable = brand.colors
    .map(
      (c) =>
        `| ${c.name} | \`${c.token}\` | \`${c.hex}\` | \`${formatRgbString(c.hex)}\` | \`${formatCmykString(c.hex)}\` | ${findNearestPantone(c.hex).code} | ${c.usage} |`
    )
    .join('\n');

  const scaleTable = brand.typeScale
    .map(
      (t) =>
        `| ${t.role} | ${t.fontRole} | ${t.desktopSize} | ${t.mobileSize} | ${t.lineHeight} | ${t.letterSpacing} | ${t.weight} |`
    )
    .join('\n');

  return `---
name: ${slug}-brand-guidelines
description: Official machine-readable brand guidelines for ${brand.name} (${brand.domain}). Use whenever generating UI, copy, graphics, or marketing collateral for ${brand.name}.
---

# ${brand.name} — Brand Guidelines (v${brand.version})

> ${brand.tagline}

## 1. Core Identity & Mission
${brand.mission}

## 2. Logo Rules
- **Clearspace**: Maintain at least \`1x\` symbol unit clearspace around all sides of the mark.
- **Minimum Size**: \`16px\` digital favicon / \`10mm\` print minimum.
- **Usage**: Never stretch, add drop shadows, rotate, or place the mark on low-contrast backgrounds (< 4.5:1).

## 3. Color Palette
| Name | Token | HEX | RGB | CMYK | Pantone | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${colorTable}

## 4. Typography Hierarchy
- **Display Font**: ${pairing.displayFont}
- **Body Font**: ${pairing.bodyFont}
- **Monospace Specs**: ${pairing.monoFont}

| Role | Family Role | Desktop | Mobile | Line Height | Tracking | Weight |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${scaleTable}

## 5. Voice & Tone
${brand.voiceRules
  .map((v) => `- **${v.attribute}**: Write *"${v.doExample}"* — Avoid *"${v.dontExample}"*`)
  .join('\n')}
`;
}

export function generateEmailSignatureHtml(
  brand: BrandProfile,
  personName = 'Alex Rivera',
  role = 'Creative Director'
): string {
  const safeName = brand.name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safePerson = personName.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeRole = role.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#111111;">
  <tr>
    <td style="padding-right:16px;vertical-align:top;">
      <div style="width:40px;height:40px;background:${brand.accentColor};display:flex;align-items:center;justify-content:center;border-radius:4px;"></div>
    </td>
    <td style="border-left:1px solid #E5E5E5;padding-left:16px;">
      <div style="font-size:14px;font-weight:600;line-height:1.3;">${safePerson}</div>
      <div style="font-size:12px;color:#666666;margin-top:2px;">${safeRole} · ${safeName}</div>
      <div style="font-size:12px;margin-top:6px;"><a href="https://${brand.domain}" style="color:#111111;text-decoration:none;">${brand.domain}</a></div>
    </td>
  </tr>
</table>`;
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadSvgAsPng(svgString: string, filename: string, scale = 2, bgHex?: string): void {
  const size = 240 * scale;
  const img = new Image();
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (bgHex) {
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, size, size);
      }
      ctx.drawImage(img, 0, 0, size, size);
      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(pngUrl);
        }
      }, 'image/png');
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

export async function downloadBrandZipPack(brand: BrandProfile, pairing: FontPairing): Promise<void> {
  const zip = new JSZip();
  const slug = brand.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const logosFolder = zip.folder('logos');
  if (logosFolder) {
    logosFolder.file(`${slug}-mark-dark.svg`, generateLogoSvgVariant(brand, 'primary-dark', pairing));
    logosFolder.file(`${slug}-mark-light.svg`, generateLogoSvgVariant(brand, 'reversed-light', pairing));
    logosFolder.file(`${slug}-mark-mono.svg`, generateLogoSvgVariant(brand, 'monochrome', pairing));
    logosFolder.file(`${slug}-lockup-horizontal.svg`, generateLogoSvgVariant(brand, 'horizontal-lockup', pairing));
    logosFolder.file(`${slug}-lockup-stacked.svg`, generateLogoSvgVariant(brand, 'stacked-lockup', pairing));
  }

  const tokensFolder = zip.folder('tokens');
  if (tokensFolder) {
    tokensFolder.file('tokens.css', generateCssTokens(brand, pairing));
    tokensFolder.file('tokens.json', generateW3cJsonTokens(brand, pairing));
    tokensFolder.file('tailwind.theme.css', generateTailwindTheme(brand, pairing));
  }

  zip.file('SKILL.md', generateBrandSkillMd(brand, pairing));
  zip.file(
    'README.txt',
    `${brand.name} Brand Asset Pack (v${brand.version})\nGenerated via Symbl Brand Guidelines Studio\n\nContents:\n- /logos/*.svg (Primary, Reversed, Monochrome, Horizontal & Stacked Lockups)\n- /tokens/tokens.css, tokens.json, tailwind.theme.css\n- SKILL.md (AI-agent readable brand instructions)\n`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}-brand-pack.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
