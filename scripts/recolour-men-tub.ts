// Creatine for Men's label moved from navy to charcoal with gold (owner, 3 Dec). The tub line-up render
// (assets/mockups/tub-lineup-navy.jpg, owner-supplied, left tub = Creatine for Men) is recoloured instead of re-rendered:
// inside that tub's label, bluish pixels are desaturated to a cool charcoal (white type and the orange cross untouched,
// shading kept), and the light-blue edge stripe, rule and category line become gold. Writes assets/mockups/tub-lineup.jpg.
// Run: npx tsx scripts/recolour-men-tub.ts
import sharp from 'sharp';

const BOX = { x0: 572, x1: 1000, y0: 370, y1: 875 }; // Creatine for Men's label in the 2000 × 1116 line-up
const GOLD = [217, 162, 27];
// Where the light-blue accent sits (edge stripe, rule under the wordmark, "STRENGTH · POWER"): only these turn gold, so
// white type, whose anti-aliased edges look light blue too, stays white.
const ACCENT = [{ x0: 600, x1: 628, y0: 370, y1: 875 }, { x0: 628, x1: 700, y0: 515, y1: 535 }, { x0: 628, x1: 820, y0: 540, y1: 572 }];
const inAccent = (x: number, y: number) => ACCENT.some((a) => x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1);
const smooth = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

(async () => {
  const { data, info } = await sharp('assets/mockups/tub-lineup-navy.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  for (let y = BOX.y0; y <= BOX.y1; y++) for (let x = BOX.x0; x <= BOX.x1; x++) {
    const i = (y * W + x) * C;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const blue = b - r;
    if (blue <= 4) continue; // neutral or warm (white type, plastic, orange cross): keep
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const k = smooth(blue, 4, 14); // how much of this pixel is label colour
    const dark = [lum * 0.97, lum * 0.97, lum * 1.08]; // charcoal, faintly cool like #232327
    const w = inAccent(x, y) ? smooth(lum, 60, 150) * smooth(blue, 20, 40) : 0; // light-blue accent → gold, shading kept
    const gold = GOLD.map((c) => c * Math.min(1.15, lum / 195));
    const target = dark.map((d, c) => d * (1 - w) + gold[c] * w);
    for (let c = 0; c < 3; c++) data[i + c] = Math.round(Math.min(255, [r, g, b][c] * (1 - k) + target[c] * k));
  }
  await sharp(data, { raw: { width: W, height: info.height, channels: C } }).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toFile('assets/mockups/tub-lineup.jpg');
  await sharp('assets/mockups/tub-lineup.jpg').extract({ left: 560, top: 280, width: 440, height: 680 }).toFile('/tmp/claude-0/-home-user-noovit-shop/735d34ee-e5f5-5126-a92e-a77d3bdffd66/scratchpad/men-new.png');
})();
