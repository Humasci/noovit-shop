// Supplement Facts "reversed" (white type on the label colour, owner 3 Dec) next to the current white card, for the
// owner to compare. Writes design/label-v3-2026-11/facts-reversed/<slug>.compare.png (top: current, bottom: reversed)
// and <slug>.reversed.png. Run: npx tsx --conditions=react-server scripts/facts-reversed-preview.ts
import { mkdirSync, readdirSync, writeFileSync } from 'fs';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { SEED_PRODUCTS } from '@/data/products';
import { fullLabelSvg, tubLabelSvg } from '@/lib/labels/svg';

const OUT = 'design/label-v3-2026-11/facts-reversed';
mkdirSync(OUT, { recursive: true });
const fontFiles = readdirSync('assets/fonts').filter((f) => f.endsWith('.ttf')).map((f) => `assets/fonts/${f}`);
const png = (svg: string, w: number) => new Resvg(svg, { fitTo: { mode: 'width', value: w }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Inter' } }).render().asPng();
const SLUGS = ['magnesium-complex', 'ashwagandha', 'lions-mane', 'coq10', 'turmeric-complex', 'creatine'];

(async () => {
  for (const slug of SLUGS) {
    const p = SEED_PRODUCTS.find((x) => x.slug === slug)!;
    const tub = p.form === 'powder';
    const w = tub ? 3300 : 2400;
    const a = png(tub ? tubLabelSvg(p) : fullLabelSvg(p), w);
    const b = png(tub ? tubLabelSvg(p, { facts: 'reversed' }) : fullLabelSvg(p, { facts: 'reversed' }), w);
    writeFileSync(`${OUT}/${slug}.reversed.png`, b);
    const h = (await sharp(a).metadata()).height!;
    await sharp({ create: { width: w, height: h * 2 + 40, channels: 3, background: '#ffffff' } })
      .composite([{ input: a, top: 0, left: 0 }, { input: b, top: h + 40, left: 0 }])
      .png().toFile(`${OUT}/${slug}.compare.png`);
  }
  console.log(`${SLUGS.length} previews → ${OUT}`);
})();
