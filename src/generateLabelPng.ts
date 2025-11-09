import { buildLabelFields } from './labelMapping';
import type { LabelFields, SurveyResult } from './labelMapping';

const WIDTH = 1080;
const HEIGHT = 1350;

type Align = 'left' | 'center' | 'right';

interface Slot {
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  align: Align;
}

const SLOTS: Record<keyof LabelFields, Slot> = {
  overall_band: { x: 207.3, y: 335.2, w: 646.9, h: 124.2, size: 98, align: 'center' },
  title:        { x: 150, y: 514.9, w: 780, h: 52.2,  size: 32,  align: 'center' },
  purpose1:     { x: 150, y: 622.6, w: 780, h: 52.2,  size: 32,  align: 'center' },
  purpose2:     { x: 150, y: 672.7, w: 780, h: 52.2,  size: 32,  align: 'center' },
  tools1:       { x: 150, y: 778.4, w: 780, h: 52.2,  size: 32,  align: 'center' },
  tools2:       { x: 150, y: 828.9, w: 780, h: 52.2,  size: 32,  align: 'center' },
  consent:      { x: 150, y: 936.1, w: 780, h: 52.2,  size: 32,  align: 'center' },
  verification: { x: 150,     y: 1045.8,w: 780,  h: 52.2,  size: 32,  align: 'center' },
  ID:           { x: 697.1, y: 1155.5,w: 210,   h: 18,    size: 16,  align: 'right' },
};

let assetsLoaded: Promise<{ img: HTMLImageElement }> | null = null;

async function loadAssets(): Promise<{ img: HTMLImageElement }> {
  if (assetsLoaded) return assetsLoaded;

  assetsLoaded = new Promise(async (resolve, reject) => {
    try {
      // Load font
      const font = new FontFace(
        'EBGaramondCAUD',
        'url(/EBGaramond-VariableFont_wght.ttf)',
        { style: 'normal', weight: '400' }
      );
      await font.load();
      (document as any).fonts.add(font);

      // Load SVG as image
      const res = await fetch('/CAUD_Label_blank.svg');
      const svgText = await res.text();
      const blob = new Blob([svgText], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ img });
      };
      img.onerror = (e) => reject(e);
      img.src = url;
    } catch (e) {
      reject(e);
    }
  });

  return assetsLoaded;
}

export async function generateCaudLabelPng(
  survey: SurveyResult
): Promise<string> {
  const { img } = await loadAssets();
  const fields = buildLabelFields(survey);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Draw label background
  ctx.drawImage(img, 0, 0, WIDTH, HEIGHT);

  // Draw each field
  (Object.keys(SLOTS) as (keyof LabelFields)[]).forEach((key) => {
    const text = (fields[key] || '').toString().trim();
    if (!text) return;
    drawFittedText(ctx, text, SLOTS[key], key === 'ID');
  });

  // Return PNG as data URL (transparent background where SVG is transparent)
  return canvas.toDataURL('image/png');
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  slot: Slot,
  noShrinkForId = false
) {
  const { x, y, w, h, size, align } = slot;

  let fontSize = size;
  const minSize = noShrinkForId ? size : Math.max(12, size * 0.5);

  ctx.font = `${fontSize}px EBGaramondCAUD`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000000';

  // shrink-to-fit horizontally
  if (!noShrinkForId) {
    while (fontSize >= minSize && ctx.measureText(text).width > w) {
      fontSize -= 0.5;
      ctx.font = `${fontSize}px EBGaramondCAUD`;
    }
  }

  // ellipsis if still too wide
  if (ctx.measureText(text).width > w && !noShrinkForId) {
    const dots = '...';
    let t = text;
    while (t.length > 0 && ctx.measureText(t + dots).width > w) {
      t = t.slice(0, -1).trimEnd();
    }
    text = t ? t + dots : '';
  }

  if (!text) return;

  const metrics = ctx.measureText(text);
  const textWidth = metrics.width;
  let tx = x;

  if (align === 'center') {
    tx = x + (w - textWidth) / 2;
  } else if (align === 'right') {
    tx = x + w - textWidth;
  }

  const ty = y + h / 2;
  ctx.fillText(text, tx, ty);
}
