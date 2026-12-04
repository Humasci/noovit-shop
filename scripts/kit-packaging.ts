// At-home test kit packaging drafts (owner, 28 Nov: "modelled after our cards"). Each kit box copies the kit card on
// the site (components/tests/KitCard.tsx): white face, the one mosaic corner top-right in the service line's colour,
// a small colour square + category in caps, the kit name, what it measures, then the markers / sample line.
// The box adds a colour side panel (wordmark + category) and a footer band, so a shelf of kits reads by colour.
//   design/packaging/kits/<slug>.front.png   flat front panel (5" × 7" at 300 dpi), for the lab/printer brief
//   design/packaging/kits/<slug>.box.png     simple 3D mock-up (front + side) on the studio backdrop
//   design/packaging/kits/lineup.png         four boxes together
//   design/packaging/kits/<slug>.lid.png     horizontal box: flat lid 7" × 4.2" (Choose Health box) at 300 dpi (no marker list)
//   design/packaging/kits/<slug>.lid-back.png back: markers, how it works (draft wording)
//   design/packaging/kits/<slug>.flat-box.png horizontal box mock-up; lineup-flat.png four of them
//   public/images/kits/<slug>.jpg            the horizontal mock-up as JPG for kits on sale (shopping feeds: lib/feeds/kits.ts)
// Drafts only: final dielines come from the lab partner (IHD Lab) once they confirm box sizes and print options.
// Run: npx tsx --conditions=react-server scripts/kit-packaging.ts
import { readdirSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';
import { wordmark as wm, ORANGE } from '@/lib/labels/svg';
// On the colour band and side panel the cross goes white (orange on saffron or berry turns muddy).
const wordmark = (cx: number, y: number, size: number, mode: 'print', color: string) => wm(cx, y, size, mode, color).split(`fill="${ORANGE}"`).join(`fill="${color}"`);
import { CORNER_TILES } from '@/components/brand/MosaicCorner';
import sharp from 'sharp';
import { TEST_KITS, TEST_CATEGORIES, kitForSale } from '@/lib/tests';

const NAVY = '#14213d';
const INK = '#1f2937';
const MUTED = '#6b7280';
const LINE = '#e5e7eb';
const CREAM = '#efe9df';
const OUT = 'design/packaging/kits';
const FONT_DIR = path.join(process.cwd(), 'assets/fonts');
const fontFiles = readdirSync(FONT_DIR).filter((f) => f.endsWith('.ttf')).map((f) => path.join(FONT_DIR, f));
const render = (svg: string, width: number) => new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Inter' } }).render().asPng();
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const out = (file: string, png: Buffer) => { mkdirSync(path.dirname(file), { recursive: true }); writeFileSync(file, png); };

// Greedy word wrap by an average glyph width (good enough for drafts; Inter ≈ 0.53 em, Manrope ≈ 0.56 em).
function wrap(text: string, size: number, maxW: number, em = 0.53) {
  const words = text.split(' '), lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length * size * em > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
const textLines = (lines: string[], x: number, y: number, lh: number, attrs: string) =>
  lines.map((l, i) => `<text x="${x}" y="${y + i * lh}" ${attrs}>${esc(l)}</text>`).join('');

const corner = (right: number, top: number, tile: number, color: string) => {
  const gap = tile * (3 / 11), step = tile + gap, x0 = right - 4 * step + gap;
  return CORNER_TILES.map((t) => `<rect x="${x0 + t.c * step}" y="${top + t.r * step}" width="${tile}" height="${tile}" rx="${tile * 0.16}" fill="${color}" opacity="${t.o}"/>`).join('');
};

// Front panel, 1500 × 2100 (5" × 7" at 300 dpi).
const W = 1500, H = 2100, M = 120;
function front(kit: (typeof TEST_KITS)[number]) {
  const cat = TEST_CATEGORIES.find((c) => c.id === kit.category)!;
  const color = cat.color;
  const nameLines = wrap(kit.name, 128, W - 2 * M - 120, 0.56);
  const nameY = 520;
  const shortY = nameY + nameLines.length * 140 + 40;
  const shortLines = wrap(kit.short, 52, W - 2 * M - 80);
  const n = kit.markers.length;
  const sample = kit.collection.replace(/,? at home/i, '');
  const metaY = shortY + shortLines.length * 72 + 70;
  // Inside: the markers, numbered like the "Test panel" card on the kit page.
  const listY = metaY + 150;
  const rows = kit.markers.slice(0, 7).map((mk, i) => {
    const y = listY + 40 + i * 92;
    return `<line x1="${M}" y1="${y - 58}" x2="${W - M}" y2="${y - 58}" stroke="${LINE}" stroke-width="3"/>
      <text x="${M}" y="${y}" font-family="Inter" font-size="30" fill="${MUTED}">${String(i + 1).padStart(2, '0')}</text>
      <text x="${M + 80}" y="${y}" font-family="Inter" font-weight="600" font-size="40" fill="${NAVY}">${esc(mk.name)}</text>`;
  }).join('');
  const listEnd = listY + 40 + (Math.min(n, 7) - 1) * 92 + 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="#ffffff"/>
    ${corner(W - 90, 90, 64, color)}
    <rect x="${M}" y="${M + 160}" width="30" height="30" rx="6" fill="${color}"/>
    <text x="${M + 52}" y="${M + 186}" font-family="Inter" font-weight="600" font-size="36" letter-spacing="3.6" fill="${MUTED}">${esc(cat.name.toUpperCase())}</text>
    ${textLines(nameLines, M, nameY, 140, `font-family="Manrope" font-weight="600" font-size="128" letter-spacing="-3" fill="${NAVY}"`)}
    ${textLines(shortLines, M, shortY, 72, `font-family="Inter" font-size="52" fill="${INK}" fill-opacity="0.82"`)}
    <text x="${M}" y="${metaY}" font-family="Inter" font-size="38" fill="${MUTED}">${n} ${n === 1 ? 'marker' : 'markers'} · ${esc(sample)} at home</text>
    <text x="${M}" y="${listY - 40}" font-family="Inter" font-weight="600" font-size="30" letter-spacing="3" fill="${MUTED}">WHAT IT MEASURES</text>
    ${rows}
    <line x1="${M}" y1="${listEnd}" x2="${W - M}" y2="${listEnd}" stroke="${LINE}" stroke-width="3"/>
    <rect x="0" y="${H - 250}" width="${W}" height="250" fill="${color}"/>
    <g transform="translate(0 0)">${wordmark(M + (3.46 * 92) / 2, H - 100, 92, 'print', '#ffffff')}</g>
    <text x="${W - M}" y="${H - 140}" text-anchor="end" font-family="Inter" font-weight="600" font-size="38" fill="#ffffff">At-home test kit</text>
    <text x="${W - M}" y="${H - 86}" text-anchor="end" font-family="Inter" font-size="32" fill="#ffffff" fill-opacity="0.85">Prepaid return · Results online · 18+</text>
  </svg>`;
}

// Side panel (1.75" deep): the service-line colour with the wordmark running up, like the bottle label's edge.
const D = 525;
function side(kit: (typeof TEST_KITS)[number]) {
  const cat = TEST_CATEGORIES.find((c) => c.id === kit.category)!;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${D}" height="${H}" viewBox="0 0 ${D} ${H}">
    <rect width="${D}" height="${H}" fill="${cat.color}"/>
    <g transform="translate(${D / 2 + 40} ${H / 2}) rotate(-90)">${wordmark(0, 0, 150, 'print', '#ffffff')}</g>
    <text transform="translate(${D / 2 - 120} ${H - 140}) rotate(-90)" font-family="Inter" font-weight="600" font-size="34" letter-spacing="3.4" fill="#ffffff" fill-opacity="0.9">${esc(cat.name.toUpperCase())}</text>
  </svg>`;
}

// A plain 3D mock-up: front face, side face skewed back, soft floor shadow, on the studio cream.
function boxMock(kit: (typeof TEST_KITS)[number], scale = 0.42) {
  const f = `data:image/png;base64,${render(front(kit), W).toString('base64')}`;
  const s = `data:image/png;base64,${render(side(kit), D).toString('base64')}`;
  const fw = W * scale, fh = H * scale, sw = D * scale * 0.55, rise = 46 * scale * 2;
  return { fw, fh, sw, rise, body: (x: number, y: number) => `
    <ellipse cx="${x + fw / 2 + sw / 2}" cy="${y + fh + 6}" rx="${fw * 0.62}" ry="${18}" fill="#000" opacity="0.10" filter="url(#blur)"/>
    <image href="${f}" x="${x}" y="${y}" width="${fw}" height="${fh}" preserveAspectRatio="none"/>
    <rect x="${x}" y="${y}" width="${fw}" height="${fh}" fill="none" stroke="#000" stroke-opacity="0.06" stroke-width="1.5"/>
    <g transform="matrix(1 ${-rise / sw} 0 1 ${x + fw} ${y})">
      <image href="${s}" x="0" y="0" width="${sw}" height="${fh}" preserveAspectRatio="none"/>
      <rect x="0" y="0" width="${sw}" height="${fh}" fill="#000" opacity="0.14"/>
    </g>
    <path d="M${x} ${y} L${x + fw} ${y} L${x + fw + sw} ${y - rise} L${x + sw} ${y - rise} Z" fill="#f4f4f2" stroke="#000" stroke-opacity="0.05"/>` };
}
const defs = `<defs><filter id="blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="10"/></filter></defs>`;

// Horizontal box (owner, 3 Dec: "horizontal, less details, discreet from the outside", as in the homepage hero photo).
// A flat lid 7" × 4.2" (Choose Health white-label box, 7" × 4.2" × 1.5"): category, kit name and the sample type only; no marker names outside. The colour band carries
// the wordmark and "At-home test kit". The markers go on the back or inside (lab partner's leaflet).
const HW = 2100, HH = 1260, HM = 130, EDGE = 450; // Choose Health white-label box (4 Dec): 7" × 4.2" × 1.5" at 300 dpi
function lid(kit: (typeof TEST_KITS)[number]) {
  const cat = TEST_CATEGORIES.find((c) => c.id === kit.category)!;
  const color = cat.color;
  const nameLines = wrap(kit.name, 150, HW - 2 * HM - 360, 0.56);
  const nameY = 450;
  const shortLines: string[] = []; // discreet outside (owner, 3 Dec): no marker names on the lid
  const shortY = nameY + (nameLines.length - 1) * 160 + 50;
  const n = kit.markers.length;
  const sample = kit.collection.replace(/,? at home/i, '');
  const metaY = shortY + shortLines.length * 66 + 70;
  const bandY = HH - 300;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${HW}" height="${HH}" viewBox="0 0 ${HW} ${HH}">
    <rect width="${HW}" height="${HH}" fill="#ffffff"/>
    ${corner(HW - 90, 90, 70, color)}
    <rect x="${HM}" y="${HM + 70}" width="30" height="30" rx="6" fill="${color}"/>
    <text x="${HM + 52}" y="${HM + 96}" font-family="Inter" font-weight="600" font-size="36" letter-spacing="3.6" fill="${MUTED}">${esc(cat.name.toUpperCase())}</text>
    ${textLines(nameLines, HM, nameY, 160, `font-family="Manrope" font-weight="600" font-size="150" letter-spacing="-3.8" fill="${NAVY}"`)}
    ${textLines(shortLines, HM, shortY, 66, `font-family="Inter" font-size="50" fill="${INK}" fill-opacity="0.82"`)}
    <line x1="${HM}" y1="${metaY + 40}" x2="${HW - HM}" y2="${metaY + 40}" stroke="${LINE}" stroke-width="3"/>
    <text x="${HM}" y="${metaY}" font-family="Inter" font-size="38" fill="${MUTED}">${n} ${n === 1 ? 'marker' : 'markers'} · ${esc(sample)} at home</text>
    <rect x="0" y="${bandY}" width="${HW}" height="300" fill="${color}"/>
    ${wordmark(HM + (3.46 * 104) / 2, bandY + 190, 104, 'print', '#ffffff')}
    <text x="${HW - HM}" y="${bandY + 172}" text-anchor="end" font-family="Inter" font-weight="600" font-size="46" fill="#ffffff">At-home test kit</text>
  </svg>`;
}
// The box's long front edge: plain colour with a small wordmark only, nothing about the test.
function edge(kit: (typeof TEST_KITS)[number]) {
  const color = TEST_CATEGORIES.find((c) => c.id === kit.category)!.color;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${HW}" height="${EDGE}" viewBox="0 0 ${HW} ${EDGE}">
    <rect width="${HW}" height="${EDGE}" fill="${color}"/><rect width="${HW}" height="${EDGE}" fill="#000" opacity="0.12"/>
    ${wordmark(HW - HM - (3.46 * 70) / 2, EDGE / 2 + 24, 70, 'print', '#ffffff')}
  </svg>`;
}
// Back of the horizontal box: what it measures (the marker list moved off the lid), what's inside, how it works.
// Kit contents and lab lines are drafts until Choose Health confirms them.
function back(kit: (typeof TEST_KITS)[number]) {
  const color = TEST_CATEGORIES.find((c) => c.id === kit.category)!.color;
  const colW = (HW - 2 * HM - 100) / 2, x2 = HM + colW + 100;
  const rows = kit.markers.slice(0, 8).map((mk, i) => {
    const y = 300 + i * 74;
    return `<line x1="${HM}" y1="${y - 48}" x2="${HM + colW}" y2="${y - 48}" stroke="${LINE}" stroke-width="3"/>
      <text x="${HM}" y="${y}" font-family="Inter" font-size="28" fill="${MUTED}">${String(i + 1).padStart(2, '0')}</text>
      <text x="${HM + 70}" y="${y}" font-family="Inter" font-weight="600" font-size="36" fill="${NAVY}">${esc(mk.name)}</text>`;
  }).join('');
  const steps = ['Register your kit online with the code inside.', 'Collect a finger-prick sample at home.', 'Post it back the same day in the prepaid envelope.', 'View your results online, usually 3–5 business days after the lab receives it.'];
  let sy = 300;
  const stepSvg = steps.map((t, i) => {
    const lines = wrap(`${i + 1}. ${t}`, 32, colW, 0.53);
    const svg = textLines(lines, x2, sy, 42, `font-family="Inter" font-size="32" fill="${INK}"`);
    sy += lines.length * 42 + 34;
    return svg;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${HW}" height="${HH}" viewBox="0 0 ${HW} ${HH}">
    <rect width="${HW}" height="${HH}" fill="#ffffff"/>
    <rect x="0" y="0" width="${HW}" height="24" fill="${color}"/>
    <text x="${HM}" y="190" font-family="Inter" font-weight="600" font-size="30" letter-spacing="3" fill="${MUTED}">WHAT IT MEASURES</text>
    ${rows}
    <text x="${x2}" y="190" font-family="Inter" font-weight="600" font-size="30" letter-spacing="3" fill="${MUTED}">HOW IT WORKS</text>
    ${stepSvg}
    ${textLines(wrap('For adults 18+. A wellness screen, not a diagnosis: share your results with your doctor. Samples are analyzed by a CLIA-certified US lab partner.', 26, HW - 2 * HM, 0.53), HM, HH - 150, 36, `font-family="Inter" font-size="26" fill="${MUTED}"`)}
    ${wordmark(HW - HM - (3.46 * 60) / 2, HH - 50, 60, 'print', NAVY)}
  </svg>`;
}
// Mock-up: the lid seen from slightly above (foreshortened), the front edge below it, soft shadow.
function flatMock(kit: (typeof TEST_KITS)[number], scale = 0.42) {
  const l = `data:image/png;base64,${render(lid(kit), HW).toString('base64')}`;
  const e = `data:image/png;base64,${render(edge(kit), HW).toString('base64')}`;
  const fw = HW * scale, fh = HH * scale * 0.82, eh = EDGE * scale * 0.7;
  return { fw, fh: fh + eh, body: (x: number, y: number) => `
    <ellipse cx="${x + fw / 2}" cy="${y + fh + eh + 4}" rx="${fw * 0.54}" ry="16" fill="#000" opacity="0.12" filter="url(#blur)"/>
    <image href="${l}" x="${x}" y="${y}" width="${fw}" height="${fh}" preserveAspectRatio="none"/>
    <image href="${e}" x="${x}" y="${y + fh}" width="${fw}" height="${eh}" preserveAspectRatio="none"/>
    <rect x="${x}" y="${y}" width="${fw}" height="${fh + eh}" fill="none" stroke="#000" stroke-opacity="0.06" stroke-width="1.5"/>` };
}

const kits = TEST_KITS.filter((k) => !k.pets);
for (const k of kits) {
  out(`${OUT}/${k.slug}.front.png`, render(front(k), W));
  const b = boxMock(k);
  const cw = 1100, ch = 1100, x = (cw - b.fw - b.sw) / 2, y = (ch - b.fh) / 2 + b.rise / 2;
  const box = render(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}">${defs}<rect width="${cw}" height="${ch}" fill="${CREAM}"/>${b.body(x, y)}</svg>`, cw);
  out(`${OUT}/${k.slug}.box.png`, box);
  // Horizontal version (both kept until Choose Health says which box they can run).
  out(`${OUT}/${k.slug}.lid.png`, render(lid(k), HW));
  out(`${OUT}/${k.slug}.lid-back.png`, render(back(k), HW));
  const fm = flatMock(k);
  const flat = render(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}">${defs}<rect width="${cw}" height="${ch}" fill="${CREAM}"/>${fm.body((cw - fm.fw) / 2, (ch - fm.fh) / 2)}</svg>`, cw);
  out(`${OUT}/${k.slug}.flat-box.png`, flat);
  // Shopping-feed image: the horizontal box (owner's preference, 3 Dec).
  if (kitForSale(k)) {
    mkdirSync('public/images/kits', { recursive: true });
    void sharp(flat).flatten({ background: CREAM }).jpeg({ quality: 86 }).toFile(`public/images/kits/${k.slug}.jpg`);
  }
}
// Line-up: the four launch-candidate kits, one per colour.
const four = ['iron-test', 'perimenopause-test', 'thyroid-test', 'cholesterol-test'].map((s) => kits.find((k) => k.slug === s)!);
const mocks = four.map((k) => boxMock(k, 0.25));
const gapX = 50, totalW = mocks.reduce((a, m) => a + m.fw + m.sw, 0) + gapX * 3;
const LW = 2000, LH = 1100;
let lx = (LW - totalW) / 2;
const body = mocks.map((m) => { const s = m.body(lx, (LH - m.fh) / 2 + m.rise / 2); lx += m.fw + m.sw + gapX; return s; }).join('');
out(`${OUT}/lineup.png`, render(`<svg xmlns="http://www.w3.org/2000/svg" width="${LW}" height="${LH}" viewBox="0 0 ${LW} ${LH}">${defs}<rect width="${LW}" height="${LH}" fill="${CREAM}"/>${body}</svg>`, LW));
// Horizontal line-up: the same four kits stacked two by two.
{
  const fl = four.map((k) => flatMock(k, 0.36));
  const cw2 = 2000, ch2 = 1300, gx = 60, gy = 70;
  const tw = fl[0].fw * 2 + gx, th = fl[0].fh * 2 + gy, x0 = (cw2 - tw) / 2, y0 = (ch2 - th) / 2;
  const bodies = fl.map((m, i) => m.body(x0 + (i % 2) * (m.fw + gx), y0 + Math.floor(i / 2) * (m.fh + gy))).join('');
  out(`${OUT}/lineup-flat.png`, render(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw2}" height="${ch2}" viewBox="0 0 ${cw2} ${ch2}">${defs}<rect width="${cw2}" height="${ch2}" fill="${CREAM}"/>${bodies}</svg>`, cw2));
}
console.log(`${kits.length} kits → ${OUT}`);
