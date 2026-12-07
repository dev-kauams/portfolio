import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

const POOL_SIZE = 12;
/** Distância mínima (px) e intervalo (ms) entre partículas — evita excesso de ruído. */
const PARTICLE_MIN_DISTANCE = 34;
const PARTICLE_MIN_INTERVAL = 60;
const PARTICLE_CHARS = ['·', ':', '+'];
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [data-interactive="true"], input, textarea, select';

export function AsciiCursor() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const particleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const poolIndexRef = useRef(0);
  const lastPosRef = useRef({ x: -100, y: -100, time: 0 });
  const visibleRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const shouldEnable = !isCoarse && !reducedMotion;
    setEnabled(shouldEnable);

    if (shouldEnable) {
      document.body.classList.add('has-ascii-cursor');
    } else {
      document.body.classList.remove('has-ascii-cursor');
    }

    return () => {
      document.body.classList.remove('has-ascii-cursor');
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled || !cursorRef.current) return;

    const cursorEl = cursorRef.current;
    gsap.set(cursorEl, { xPercent: -50, yPercent: -50, opacity: 0 });

    const quickX = gsap.quickTo(cursorEl, 'x', { duration: 0.14, ease: 'power3.out' });
    const quickY = gsap.quickTo(cursorEl, 'y', { duration: 0.14, ease: 'power3.out' });

    const spawnParticle = (x: number, y: number) => {
      const node = particleRefs.current[poolIndexRef.current];
      poolIndexRef.current = (poolIndexRef.current + 1) % POOL_SIZE;
      if (!node) return;

      node.textContent = PARTICLE_CHARS[Math.floor(Math.random() * PARTICLE_CHARS.length)];
      gsap.killTweensOf(node);

      const driftX = (Math.random() - 0.5) * 26;
      const driftY = (Math.random() - 0.5) * 26;

      gsap.fromTo(
        node,
        {
          x,
          y,
          opacity: 0.85,
          scale: 1,
        },
        {
          x: x + driftX,
          y: y + driftY,
          opacity: 0,
          scale: 0.6,
          duration: 0.45,
          ease: 'power2.out',
        }
      );
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;

      if (!visibleRef.current) {
        visibleRef.current = true;
        gsap.to(cursorEl, { opacity: 1, duration: 0.15 });
      }

      quickX(event.clientX);
      quickY(event.clientY);

      const target = event.target as HTMLElement | null;
      const overInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      setIsInteractive(overInteractive);

      // Em movimentos rápidos, reaproveita uma partícula do pool.
      const now = performance.now();
      const dx = event.clientX - lastPosRef.current.x;
      const dy = event.clientY - lastPosRef.current.y;
      const dist = Math.hypot(dx, dy);

      if (dist > PARTICLE_MIN_DISTANCE && now - lastPosRef.current.time > PARTICLE_MIN_INTERVAL) {
        spawnParticle(event.clientX, event.clientY);
        lastPosRef.current = { x: event.clientX, y: event.clientY, time: now };
      }
    };

    const onPointerLeave = () => {
      visibleRef.current = false;
      gsap.to(cursorEl, { opacity: 0, duration: 0.15 });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      gsap.killTweensOf([cursorEl, ...particleRefs.current.filter(Boolean)]);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !cursorRef.current) return;
    gsap.fromTo(
      cursorRef.current,
      { scale: 1.25 },
      { scale: 1, duration: 0.18, ease: 'back.out(2)' }
    );
  }, [isInteractive, enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      {/* Pool fixo de partículas, reaproveitadas em rodízio */}
      {Array.from({ length: POOL_SIZE }).map((_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            particleRefs.current[idx] = el;
          }}
          className="fixed left-0 top-0 select-none text-xs font-bold text-crt-fg opacity-0 crt-text-glow"
        />
      ))}

      <div
        ref={cursorRef}
        className="fixed left-0 top-0 select-none text-sm font-bold leading-none text-crt-accent crt-text-glow"
      >
        {isInteractive ? '[>]' : '+'}
      </div>
    </div>
  );
}
