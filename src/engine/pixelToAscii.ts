import type { AsciiMatrix, AsciiPixel } from '../types/terminal';

export interface PixelToAsciiOptions {
  cols: number;
  colored?: boolean;
  invert?: boolean;
  ramp?: string;
  aspectRatio?: number;
}

const DEFAULT_RAMP = ' .`:,;irsXA253hMHGS#9B&@';
const DEFAULT_ASPECT_RATIO = 0.52;

/** Converte uma imagem (local ou URL com CORS habilitado) em matriz ASCII via <canvas> offscreen. */
export async function imageToAscii(
  src: string,
  options: PixelToAsciiOptions
): Promise<AsciiMatrix> {
  const {
    cols,
    colored = false,
    invert = false,
    ramp = DEFAULT_RAMP,
    aspectRatio = DEFAULT_ASPECT_RATIO,
  } = options;

  const img = await loadImage(src);

  const safeCols = Math.max(8, Math.floor(cols));
  const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
  const rows = Math.max(4, Math.round(safeCols * ratio * aspectRatio));

  const canvas = document.createElement('canvas');
  canvas.width = safeCols;
  canvas.height = rows;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Falha ao inicializar contexto 2D do canvas para conversão ASCII.');
  }

  ctx.clearRect(0, 0, safeCols, rows);
  ctx.drawImage(img, 0, 0, safeCols, rows);

  const imageData = ctx.getImageData(0, 0, safeCols, rows);
  const { data } = imageData;
  const matrix: AsciiMatrix = [];

  for (let y = 0; y < rows; y += 1) {
    const row: AsciiPixel[] = [];
    for (let x = 0; x < safeCols; x += 1) {
      const idx = (y * safeCols + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a < 30) {
        row.push({ char: ' ' });
        continue;
      }

      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      let normalized = luminance / 255;
      normalized = Math.min(1, Math.max(0, (normalized - 0.08) / 0.84));
      normalized = Math.pow(normalized, 0.82);
      if (invert) {
        normalized = 1 - normalized;
      }

      const charIndex = Math.min(
        ramp.length - 1,
        Math.max(0, Math.floor(normalized * ramp.length))
      );

      const char = ramp[charIndex];
      if (colored) {
        row.push({
          char: char === ' ' ? '.' : char,
          color: `rgb(${r}, ${g}, ${b})`,
        });
      } else {
        row.push({ char });
      }
    }
    matrix.push(row);
  }

  return matrix;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Não foi possível carregar a imagem: ${src}`));

    img.src = src;
  });
}

/**
 * Converte um template de linhas de texto (fallbacks estáticos) em AsciiMatrix.
 * Com `charMap`, cada letra do template vira o caractere correspondente; letras fora
 * do mapa viram espaço. Sem `charMap`, os caracteres são usados como estão.
 */
export function linesToAsciiMatrix(lines: string[], charMap?: Record<string, string>): AsciiMatrix {
  return lines.map((line) =>
    Array.from(line).map((token) => ({
      char: charMap ? (charMap[token] ?? ' ') : token,
    }))
  );
}
