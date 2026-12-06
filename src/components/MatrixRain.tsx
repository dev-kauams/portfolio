import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MatrixRainProps {
  /** Quantidade de colunas de símbolos. */
  columns?: number;
  /** Opacidade do fluxo (0 a 1). */
  opacity?: number;
}

const GLYPHS = '01<>/\\{}[]$#@%&*+-=~ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const FONT_SIZE = 14;
const FRAME_MS = 33; // ~30fps: barato para CPU e suficiente para o efeito.

/**
 * Fundo "matrix": colunas de símbolos ASCII descendo em cascata.
 * Canvas puro, com opacidade baixa e sem captura de ponteiro.
 */
export function MatrixRain({ columns = 42, opacity = 0.28 }: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let lastFrame = 0;
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const count = Math.max(12, Math.min(columns, Math.floor(width / FONT_SIZE)));
      drops = new Array(count).fill(0).map((_, index) => (index * height) / count);
      speeds = new Array(count).fill(0).map((_, index) => 0.35 + ((index * 7) % 13) / 18);
    };

    const drawGlyphs = () => {
      ctx.fillStyle = 'rgba(220, 225, 222, 0.85)';
      ctx.font = `${FONT_SIZE}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'top';

      const count = drops.length;
      for (let i = 0; i < count; i += 1) {
        const x = i * FONT_SIZE;
        const y = drops[i];
        const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        ctx.fillText(glyph, x, y);
        drops[i] = y + FONT_SIZE * speeds[i];
        if (drops[i] > height + FONT_SIZE) {
          drops[i] = -Math.random() * height * 0.6;
        }
      }
    };

    resize();

    if (reducedMotion) {
      // Sem movimento: um único quadro estático.
      ctx.fillStyle = `rgba(220, 225, 222, ${opacity * 0.5})`;
      ctx.font = `${FONT_SIZE}px "JetBrains Mono", ui-monospace, monospace`;
      for (let i = 0; i < drops.length; i += 1) {
        const y = Math.random() * height;
        ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], i * FONT_SIZE, y);
      }
      return;
    }

    const loop = (time: number) => {
      raf = window.requestAnimationFrame(loop);
      if (time - lastFrame < FRAME_MS) return;
      lastFrame = time;

      // Rastro: fade do canvas em vez de repintar tudo.
      ctx.fillStyle = 'rgba(8, 9, 9, 0.12)';
      ctx.fillRect(0, 0, width, height);
      drawGlyphs();
    };

    raf = window.requestAnimationFrame(loop);

    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [columns, opacity, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ opacity, mixBlendMode: 'screen' }}
    />
  );
}
