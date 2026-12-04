import 'server-only';
import { readdirSync } from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';
import { Product } from '@/types';
import { ArtVariant, jarSvg } from './product-art';

const FONT_DIR = path.join(process.cwd(), 'assets/fonts');
let fontFiles: string[] | null = null;

// PNG of a product image (feeds, link previews and next/image need a raster, not SVG).
export function renderProductPng(product: Product, variant: ArtVariant = 'front', size = 1000): Buffer {
  fontFiles ??= readdirSync(FONT_DIR).filter((f) => f.endsWith('.ttf')).map((f) => path.join(FONT_DIR, f));
  return Buffer.from(
    new Resvg(jarSvg(product, variant), { fitTo: { mode: 'width', value: size }, font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Inter' } }).render().asPng()
  );
}
