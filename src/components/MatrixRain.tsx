import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MatrixRainProps {
  /** Quantidade de colunas de símbolos. */
  columns?: number;
  /** Opacidade do fluxo (0 a 1). */
  opacity?: number;
}

const GLYPHS = '0123456789<>/\\{}[]$#@%&*+-=~.,:;!?ABCDEFGHJKLMNPRSTUVWXYZ';
const FONT_SIZE = 14;
const FRAME_MS = 50; // ~20fps: fluxo lento, custo baixo de CPU.

/** Ruído determinístico: mesma semente produz sempre a mesma composição. */
function hash(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);

  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

/**
 * Fundo ASCII orgânico: campo de caracteres com densidade variável, ondas lentas
 * e concentração nas bordas, deixando a região central de leitura mais limpa.
 * Canvas puro, opacidade baixa, sem captura de ponteiro.
 */
export function MatrixRain({ columns = 42, opacity = 0.18 }: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let lastFrame = 0;
    let raf = 0;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxCols = Math.max(10, Math.floor(width / FONT_SIZE));
      cols = Math.max(10, Math.min(columns, maxCols));
      rows = Math.ceil(height / FONT_SIZE) + 1;
    };

    // Desenha o campo inteiro; o movimento vem do deslocamento do ruído no tempo.
    const drawField = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${FONT_SIZE}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'top';

      const offsetX = Math.floor((width - cols * FONT_SIZE) / 2);
      const seed = 11.37;

      for (let col = 0; col < cols; col += 1) {
        for (let row = 0; row < rows; row += 1) {
          const nx = col / 5;
          const ny = row / 6;

          // Duas escalas de ruído: manchas amplas + granulado fino.
          const coarse = smoothNoise(nx, ny + time * 0.35, seed);
          const fine = smoothNoise(nx * 2.4, ny * 2.4 - time * 0.18, seed + 3);
          let density = coarse * 0.75 + fine * 0.25;

          // Onda horizontal lenta que atravessa o campo.
          density += Math.sin(col * 0.35 + time * 0.6) * 0.08;

          // Bordas mais densas que o centro: a área de leitura fica mais limpa.
          const centered = Math.abs(col - (cols - 1) / 2) / ((cols - 1) / 2 || 1);
          density *= 0.45 + centered * 0.75;

          if (density < 0.42) continue;

          const alpha = Math.min(1, (density - 0.42) * 1.5) * 0.9;
          if (alpha <= 0.02) continue;

          const glyph = GLYPHS[Math.floor(hash(col, row, seed) * GLYPHS.length)];
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.fillText(glyph, offsetX + col * FONT_SIZE, row * FONT_SIZE);
        }
      }

      if (animate) {
        time += 0.012;
      }
    };

    resize();

    // Versão estática: movimento reduzido ou telas pequenas (< 640px).
    const isStatic = () => reducedMotion || window.innerWidth < 640;

    const paintStatic = () => {
      drawField(false);
    };

    if (isStatic()) {
      paintStatic();
      const onResize = () => {
        resize();
        paintStatic();
      };
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
      };
    }

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      if (document.hidden) return;
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;
      drawField(true);
    };

    raf = window.requestAnimationFrame(loop);

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      if (!raf) {
        lastFrame = performance.now();
        raf = window.requestAnimationFrame(loop);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
    };
  }, [columns, opacity, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ opacity }}
    />
  );
}
