import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { imageToAscii } from '../engine/pixelToAscii';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { AsciiMatrix } from '../types/terminal';

interface AsciiImageProps {
  src?: string;
  cols: number;
  colored?: boolean;
  invert?: boolean;
  fallbackMatrix: AsciiMatrix;
  label: string;
  className?: string;
  animateReveal?: boolean;
  /** Perfil de qualidade da conversão. */
  profile?: 'low' | 'medium' | 'high' | 'custom';
  /** Arte puramente decorativa: removida da árvore de acessibilidade. */
  decorative?: boolean;
}

export function AsciiImage({
  src,
  cols,
  colored = true,
  invert = false,
  fallbackMatrix,
  label,
  className = '',
  animateReveal = true,
  profile = 'medium',
  decorative = false,
}: AsciiImageProps) {
  const [matrix, setMatrix] = useState<AsciiMatrix>(fallbackMatrix);
  const preRef = useRef<HTMLPreElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let active = true;

    if (!src) {
      setMatrix(fallbackMatrix);
      return;
    }

    imageToAscii(src, { cols, colored, invert, profile })
      .then((result) => {
        if (active && result.length > 0) {
          setMatrix(result);
        }
      })
      .catch(() => {
        if (active) {
          setMatrix(fallbackMatrix);
        }
      });

    return () => {
      active = false;
    };
  }, [src, cols, colored, invert, profile, fallbackMatrix]);

  useEffect(() => {
    if (!animateReveal || reducedMotion || !preRef.current) return;

    const rows = preRef.current.querySelectorAll<HTMLElement>('[data-ascii-row]');
    if (rows.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.16,
          stagger: 0.018,
          ease: 'none',
          clearProps: 'opacity',
        }
      );
    }, preRef);

    return () => ctx.revert();
  }, [matrix, animateReveal, reducedMotion]);

  return (
    <div
      role={decorative ? 'presentation' : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : label}
      className={`inline-block select-none ${className}`}
    >
      <pre
        ref={preRef}
        aria-hidden="true"
        className="m-0 font-mono leading-[1.05] tracking-[0.02em] whitespace-pre"
      >
        {matrix.map((row, rowIdx) => (
          <span key={rowIdx} data-ascii-row className="block">
            {row.map((pixel, colIdx) =>
              colored && pixel.color ? (
                <span key={colIdx} style={{ color: pixel.color }}>
                  {pixel.char}
                </span>
              ) : (
                pixel.char
              )
            )}
          </span>
        ))}
      </pre>
    </div>
  );
}
