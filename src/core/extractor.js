import { getColorSync, getPaletteSync } from 'colorthief';

function toSwatch(colorObj, index = 0) {
  const { r, g, b } = colorObj.rgb();
  const { h, s, l } = colorObj.hsl();
  const rn = Math.round(r);
  const gn = Math.round(g);
  const bn = Math.round(b);
  const hex = colorObj.hex().toUpperCase();
  const rgb = `rgb(${rn}, ${gn}, ${bn})`;
  const hsl = `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
  const isDark = Boolean(colorObj.isDark);

  return {
    index,
    hex,
    rgb,
    hsl,
    values: { hex, rgb, hsl },
    isDark,
    textClass: isDark ? 'text-white' : 'text-slate-900',
  };
}

export function extractColours(imgEl, { colourCount = 8, quality = 10, colorSpace = 'oklch' } = {}) {
  if (!imgEl) {
    throw new Error('No image or canvas element provided for colour extraction.');
  }

  const count = Math.max(2, Math.min(20, Number(colourCount) || 8));
  const dominantRaw = getColorSync(imgEl, { quality, colorSpace });
  const paletteRaw = getPaletteSync(imgEl, { colorCount: count, quality, colorSpace });

  if (!dominantRaw) {
    throw new Error('Could not extract colours. Ensure the image is loaded and allows CORS.');
  }

  return {
    dominant: toSwatch(dominantRaw, 0),
    palette: (Array.isArray(paletteRaw) ? paletteRaw : []).map((c, i) => toSwatch(c, i + 1)),
  };
}