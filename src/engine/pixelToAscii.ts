import type { AsciiMatrix, AsciiPixel } from '../types/terminal';

export interface PixelToAsciiOptions {
  cols: number;
  colored?: boolean;
  invert?: boolean;
  ramp?: string;
  /** Altura da célula do caractere / largura da célula. ~0.57 para JetBrains Mono. */
  aspectRatio?: number;
  /** Deslocamento de brilho: -1 (mais escuro) a 1 (mais claro). */
  brightness?: number;
  /** Contraste: 1 = neutro, maior = mais definido. */
  contrast?: number;
  /** Dithering para preservar detalhes em áreas com pouca variação. */
  dithering?: 'none' | 'floyd';
  /** Perfil de qualidade; 'custom' usa os valores informados individually. */
  profile?: 'low' | 'medium' | 'high' | 'custom';
}

const DEFAULT_RAMP = ' .`:,;irsXA253hMHGS#9B&@';
const DEFAULT_ASPECT_RATIO = 0.57;

/** Ajustes por perfil de qualidade. */
const PROFILES = {
  low: { aspectRatio: 0.52, dithering: 'none' as const },
  medium: { aspectRatio: DEFAULT_ASPECT_RATIO, dithering: 'none' as const },
  high: { aspectRatio: DEFAULT_ASPECT_RATIO, dithering: 'floyd' as const },
} as const;

/** Cache em memória: evita converter a mesma imagem com os mesmos parâmetros. */
const conversionCache = new Map<string, AsciiMatrix>();
const CACHE_LIMIT = 12;

function cacheKey(src: string, options: PixelToAsciiOptions): string {
  return [
    src,
    options.cols,
    options.colored ? 1 : 0,
    options.invert ? 1 : 0,
    options.ramp ?? DEFAULT_RAMP,
    options.aspectRatio ?? DEFAULT_ASPECT_RATIO,
    options.brightness ?? 0,
    options.contrast ?? 1,
    options.dithering ?? 'none',
    options.profile ?? 'custom',
  ].join('|');
}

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
    brightness = 0,
    contrast = 1,
    profile = 'custom',
  } = options;

  const preset = profile === 'custom' ? undefined : PROFILES[profile];
  const aspectRatio = options.aspectRatio ?? preset?.aspectRatio ?? DEFAULT_ASPECT_RATIO;
  const dithering = options.dithering ?? preset?.dithering ?? 'none';

  const key = cacheKey(src, { ...options, aspectRatio, dithering });
  const cached = conversionCache.get(key);
  if (cached) return cached;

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

  // Buffer de luminância normalizada (0..1), usado por dithering e mapeamento.
  const luminance = new Float32Array(safeCols * rows);
  for (let i = 0; i < safeCols * rows; i += 1) {
    const idx = i * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];

    if (a < 30) {
      luminance[i] = -1; // marca transparente
      continue;
    }

    const value = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const normalized = Math.min(1, Math.max(0, (value - 0.08) / 0.84));
    const brightened = Math.min(1, Math.max(0, normalized + brightness));
    luminance[i] = Math.min(1, Math.max(0, (brightened - 0.5) * contrast + 0.5));
  }

  if (dithering === 'floyd') {
    applyFloydSteinberg(luminance, safeCols, rows, ramp.length);
  }

  const matrix: AsciiMatrix = [];
  for (let y = 0; y < rows; y += 1) {
    const row: AsciiPixel[] = [];
    for (let x = 0; x < safeCols; x += 1) {
      const index = y * safeCols + x;

      if (luminance[index] < 0) {
        row.push({ char: ' ' });
        continue;
      }

      let normalized = luminance[index];
      if (invert) normalized = 1 - normalized;

      const charIndex = Math.min(
        ramp.length - 1,
        Math.max(0, Math.floor(normalized * ramp.length))
      );

      const char = ramp[charIndex];
      if (colored) {
        const idx = index * 4;
        row.push({
          char: char === ' ' ? '.' : char,
          color: `rgb(${data[idx]}, ${data[idx + 1]}, ${data[idx + 2]})`,
        });
      } else {
        row.push({ char });
      }
    }
    matrix.push(row);
  }

  if (conversionCache.size >= CACHE_LIMIT) {
    const oldest = conversionCache.keys().next().value;
    if (oldest !== undefined) conversionCache.delete(oldest);
  }
  conversionCache.set(key, matrix);

  return matrix;
}

/**
 * Dithering de Floyd-Steinberg: distribui o erro de quantização para os vizinhos,
 * preservando detalhes em áreas de baixa variação de luminância.
 */
function applyFloydSteinberg(
  buffer: Float32Array,
  width: number,
  height: number,
  levels: number
): void {
  const maxIndex = Math.max(1, levels - 1);

  const spread = (x: number, y: number, amount: number): void => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const index = y * width + x;
    if (buffer[index] < 0) return;
    buffer[index] = Math.min(1, Math.max(0, buffer[index] + amount));
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      const value = buffer[index];
      if (value < 0) continue;

      const old = value;
      const quantized = Math.round(old * maxIndex) / maxIndex;
      buffer[index] = quantized;

      const error = old - quantized;
      spread(x + 1, y, error * (7 / 16));
      spread(x - 1, y + 1, error * (3 / 16));
      spread(x, y + 1, error * (5 / 16));
      spread(x + 1, y + 1, error * (1 / 16));
    }
  }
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
