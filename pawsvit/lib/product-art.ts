import { Product } from '@/types';

// Product artwork drawn from product data (no photos needed): a Pawsvit jar with the name, the species and the dose on the
// front, plus a "what's inside" card. It is a stand-in until real product photos are uploaded in Admin → Products (an
// uploaded photo always wins on the product page). Used on the site, in feeds and in link previews.
// Pure string code (no Node APIs) so it can also draw the live preview in the admin editor; PNG rendering is in
// lib/product-art-png.ts.

export type ArtVariant = 'front' | 'facts';
export const ART_VARIANTS: ArtVariant[] = ['front', 'facts'];
export const ART_VERSION = 'pv1'; // bump when the drawing changes, so cached images refresh

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Greedy word wrap by character count (good enough for the display faces used here).
function wrap(text: string, max: number, lines = 3): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(cur);
  return out.slice(0, lines);
}

const UNITS: Record<Product['form'], [string, string]> = {
  chews: ['Soft Chew', 'Soft Chews'],
  powder: ['Serving', 'Servings'],
  softgels: ['Softgel', 'Softgels'],
  liquid: ['Serving', 'Servings'],
};

/** "90 Soft Chews", "Net Wt 120 g" or "60 Servings": what the jar holds. */
export function netQuantity(p: Product) {
  if (p.netWeight) return `Net Wt ${p.netWeight}`;
  const [one, many] = UNITS[p.form];
  return `${p.servings} ${p.servings === 1 ? one : many}`;
}

/** "For dogs", "For cats" or "For dogs & cats". */
export function speciesLine(p: Product) {
  const s = p.species ?? [];
  if (s.length > 1) return 'For dogs & cats';
  return s[0] === 'cat' ? 'For cats' : 'For dogs';
}

/** The first listed ingredient as a big number + unit, when its amount is a plain dose ("500mg"). */
export function heroDose(p: Product) {
  if (p.bundleItems?.length) return null;
  const ing = p.ingredients.find((i) => /^[\d.,]+\s*(mg|mcg|g|IU)$/i.test(i.amount));
  if (!ing) return null;
  const m = ing.amount.match(/^([\d.,]+)\s*(mg|mcg|g|IU)$/i)!;
  const value = Number(m[1].replace(/,/g, ''));
  return { value: value.toLocaleString('en-US'), unit: m[2].toUpperCase() === 'IU' ? 'IU' : m[2].toLowerCase(), line: ing.label ?? ing.name };
}

/** One line under the product name: the next two ingredients, or the first one's dose. */
export function labelSubtitle(p: Product) {
  const extras = p.ingredients.slice(1, 3).map((i) => i.label ?? i.name);
  return extras.length ? `With ${extras.join(' & ')}` : `${p.ingredients[0]?.amount ?? ''} ${p.ingredients[0]?.name ?? ''}`.trim();
}

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
};

const PAW = (cx: number, cy: number, s: number, fill: string) =>
  `<g fill="${fill}"><ellipse cx="${cx}" cy="${cy + 10 * s}" rx="${15 * s}" ry="${12 * s}"/><ellipse cx="${cx - 17 * s}" cy="${cy - 8 * s}" rx="${6 * s}" ry="${8 * s}"/><ellipse cx="${cx - 6 * s}" cy="${cy - 17 * s}" rx="${6 * s}" ry="${8 * s}"/><ellipse cx="${cx + 6 * s}" cy="${cy - 17 * s}" rx="${6 * s}" ry="${8 * s}"/><ellipse cx="${cx + 17 * s}" cy="${cy - 8 * s}" rx="${6 * s}" ry="${8 * s}"/></g>`;

// One jar, drawn in a 400-wide box with its origin at the top left (the caller places and scales it).
function jar(p: Product, id: string) {
  const c = p.color || '#2E7D6B';
  const dark = shade(c, -0.35);
  const name = wrap(p.name.replace(/\s+(for|&)\s+(Dogs|Cats)$/i, ''), 15, 3);
  const nameSvg = name.map((l, i) => `<text x="200" y="${196 + i * 34}" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="30" fill="#fff">${esc(l)}</text>`).join('');
  const dose = heroDose(p);
  const yDose = 196 + name.length * 34 + 22;
  const doseSvg = dose
    ? `<text x="200" y="${yDose + 40}" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="58" fill="#fff">${esc(dose.value)}<tspan font-size="26" font-weight="600" dx="4">${esc(dose.unit)}</tspan></text>
       <text x="200" y="${yDose + 66}" text-anchor="middle" font-family="Inter" font-weight="500" font-size="17" fill="#fff" fill-opacity=".85">${esc(wrap(dose.line, 28, 1)[0] ?? '')}</text>`
    : '';
  return `<defs>
    <linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#e7e0d3"/><stop offset=".25" stop-color="#fbf8f3"/><stop offset=".75" stop-color="#fbf8f3"/><stop offset="1" stop-color="#d9d1c2"/></linearGradient>
    <linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, -0.12)}"/><stop offset=".3" stop-color="${c}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.18)}"/></linearGradient>
    <linearGradient id="${id}c" x1="0" x2="1"><stop offset="0" stop-color="${dark}"/><stop offset=".3" stop-color="${shade(dark, 0.12)}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
  </defs>
  <rect x="0" y="86" width="400" height="530" rx="46" fill="url(#${id}b)"/>
  <rect x="-14" y="0" width="428" height="104" rx="26" fill="url(#${id}c)"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].map((i) => `<rect x="${i * 16 - 8}" y="10" width="3" height="84" fill="#000" fill-opacity=".08"/>`).join('')}
  <rect x="0" y="136" width="400" height="400" fill="url(#${id}l)"/>
  ${PAW(200, 172, 1, '#fff')}
  ${nameSvg}
  ${doseSvg}
  <rect x="0" y="450" width="400" height="86" fill="#fff"/>
  <text x="24" y="486" font-family="Funnel Display" font-weight="600" font-size="26" fill="${dark}">pawsvit</text>
  <text x="24" y="514" font-family="Inter" font-weight="600" font-size="15" fill="#1b3a34">${esc(speciesLine(p))} · Dietary supplement</text>
  <text x="376" y="486" text-anchor="end" font-family="Manrope" font-weight="700" font-size="22" fill="#1b3a34">${esc(netQuantity(p))}</text>
  <rect x="0" y="86" width="400" height="530" rx="46" fill="none" stroke="#000" stroke-opacity=".06"/>`;
}

const BG = (id: string) => `<defs><radialGradient id="${id}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fffaf2"/><stop offset="1" stop-color="#eadfcf"/></radialGradient></defs><rect width="1000" height="1000" fill="url(#${id})"/>`;

function frontSvg(p: Product) {
  const parts = p.bundleItems?.length ? (p.bundleComponents ?? []).slice(0, 4) : [];
  if (parts.length > 1) {
    const n = parts.length, scale = n > 2 ? 0.52 : 0.66, w = 400 * scale, gap = n > 2 ? 28 : 46;
    const total = n * w + (n - 1) * gap;
    const x0 = (1000 - total) / 2, y0 = 500 - (620 * scale) / 2 + 30;
    const shadows = parts.map((_, i) => `<ellipse cx="${x0 + i * (w + gap) + w / 2}" cy="${y0 + 620 * scale}" rx="${w * 0.46}" ry="${14 * scale}" fill="#5b4630" fill-opacity=".18"/>`).join('');
    return `${BG('bg')}${shadows}${parts.map((q, i) => `<g transform="translate(${x0 + i * (w + gap)} ${y0}) scale(${scale})">${jar(q, `j${i}`)}</g>`).join('')}`;
  }
  return `${BG('bg')}<ellipse cx="500" cy="905" rx="215" ry="26" fill="#5b4630" fill-opacity=".2"/><g transform="translate(300 232) scale(1)">${jar(p, 'j')}</g>`;
}

function factsSvg(p: Product) {
  const rows = p.ingredients.slice(0, 9).map((i, n) => `<text x="120" y="${360 + n * 54}" font-family="Inter" font-size="27" font-weight="500" fill="#1b3a34">${esc((i.label ?? i.name).slice(0, 34))}</text><text x="880" y="${360 + n * 54}" text-anchor="end" font-family="Manrope" font-size="27" font-weight="700" fill="#1b3a34">${esc(i.amount)}</text><line x1="120" x2="880" y1="${374 + n * 54}" y2="${374 + n * 54}" stroke="#1b3a34" stroke-opacity=".15"/>`).join('');
  const dosage = wrap(p.dosage, 62, 3).map((l, i) => `<text x="120" y="${880 + i * 24}" font-family="Inter" font-size="19" fill="#1b3a34" fill-opacity=".8">${esc(l)}</text>`).join('');
  return `${BG('bg')}<rect x="80" y="110" width="840" height="800" rx="28" fill="#fff"/>
    <text x="120" y="190" font-family="Manrope" font-weight="800" font-size="46" fill="#1b3a34">What&#8217;s inside</text>
    <text x="120" y="240" font-family="Inter" font-size="24" fill="#5b6472">${esc(speciesLine(p))} · ${esc(netQuantity(p))}</text>
    <line x1="120" x2="880" y1="272" y2="272" stroke="#1b3a34" stroke-width="4"/>
    <text x="120" y="314" font-family="Inter" font-weight="700" font-size="21" fill="#5b6472">PER SERVING</text>
    ${rows}${dosage}`;
}

/** SVG of a product image (front of the jar or the "what's inside" card). */
export function jarSvg(p: Product, variant: ArtVariant = 'front') {
  const body = variant === 'facts' ? factsSvg(p) : frontSvg(p);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${body}</svg>`;
}

// Short content hash so an image URL changes whenever the drawing does (and can be cached for a year).
function hash(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
  return (h >>> 0).toString(36);
}

export type ImageVariant = ArtVariant;
export const productImageSrc = (product: Product, variant: ArtVariant = 'front') => `/product-image/${product.slug}/${variant}-${hash(jarSvg(product, variant) + ART_VERSION)}.png`;

// Every drawn image in page order, as absolute URLs for structured data and feeds. Uploaded photos replace the drawn front.
export const productGalleryUrls = (product: Product, siteUrl: string) => {
  const drawn = ART_VARIANTS.map((v) => `${siteUrl}${productImageSrc(product, v)}`);
  return product.images.length ? [...product.images, ...drawn.slice(1)] : drawn;
};
