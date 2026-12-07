import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';
import { AsciiImage } from './AsciiImage';
import { MUDKIP_FALLBACK_MATRIX } from '../data/asciiFallbacks';
import { MUDKIP_IMAGE_SRC } from '../data/mudkipAsset';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(TextPlugin);

interface MudkipMascotProps {
  visible: boolean;
  collapsed: boolean;
  onTriggerHelp: () => void;
  /** Fecha o mascote definitivamente (opcional). */
  onDismiss?: () => void;
}

export function MudkipMascot({ visible, collapsed, onTriggerHelp, onDismiss }: MudkipMascotProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const prefixRef = useRef<HTMLSpanElement | null>(null);
  const helpBtnRef = useRef<HTMLButtonElement | null>(null);
  const [typingDone, setTypingDone] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!visible || collapsed || !wrapperRef.current) return;

    setTypingDone(false);

    if (reducedMotion) {
      if (prefixRef.current) prefixRef.current.textContent = 'Talvez você deva tentar digitar ';
      if (helpBtnRef.current) helpBtnRef.current.textContent = 'help';
      setTypingDone(true);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        wrapperRef.current,
        { y: 68, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.7)' }
      );

      // Digita a frase no balão: primeiro o texto, depois o comando clicável.
      if (prefixRef.current && helpBtnRef.current) {
        prefixRef.current.textContent = '';
        helpBtnRef.current.textContent = '';

        tl.to(prefixRef.current, {
          duration: 1.35,
          text: 'Talvez você deva tentar digitar ',
          ease: 'none',
        }).to(helpBtnRef.current, {
          duration: 0.26,
          text: 'help',
          ease: 'none',
          onComplete: () => setTypingDone(true),
        });
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, [visible, collapsed, reducedMotion]);

  if (!visible) return null;

  // Depois do primeiro comando, o mascote vira um atalho discreto para `help`.
  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onTriggerHelp}
        title="Executar comando help"
        className="fixed bottom-16 right-4 md:bottom-5 md:right-5 z-30 flex items-center gap-2 border border-crt-border bg-crt-surface/95 px-3 py-1.5 text-xs text-crt-fg transition-colors hover:border-crt-fg hover:text-crt-accent crt-box-glow"
      >
        <span aria-hidden="true" className="text-crt-accent font-bold">
          (•ᴗ•)
        </span>
        <span>mudkip:</span>
        <span className="underline decoration-dotted underline-offset-4">help</span>
      </button>
    );
  }

  return (
    <aside
      ref={wrapperRef}
      aria-label="Mascote Mudkip sugerindo ajuda"
      className="fixed bottom-16 right-3 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end max-w-[calc(100vw-1.5rem)]"
    >
      {/* Balão de fala (box-drawing) */}
      <div className="mb-1.5 font-mono text-[11px] sm:text-xs leading-tight text-crt-fg crt-text-glow">
        <div aria-hidden="true" className="whitespace-pre text-crt-dim">
          ┌──────────────────────────────────────────┐
        </div>
        <div className="flex items-center justify-between bg-crt-bg/90">
          <span aria-hidden="true" className="text-crt-dim select-none">
            │{' '}
          </span>
          <span className="flex-1 whitespace-pre-wrap px-0.5 py-0.5">
            <span ref={prefixRef} />
            <button
              ref={helpBtnRef}
              type="button"
              onClick={onTriggerHelp}
              className="font-bold text-crt-accent underline decoration-2 underline-offset-4 transition-colors hover:bg-crt-fg hover:text-crt-bg focus:outline-none focus:ring-1 focus:ring-crt-fg px-0.5"
            />
            {!typingDone && <span className="terminal-caret ml-0.5 !h-[0.95em] !w-[0.5em]" />}
          </span>
          <span aria-hidden="true" className="text-crt-dim select-none">
            {' '}
            │
          </span>
        </div>
        <div aria-hidden="true" className="whitespace-pre text-crt-dim">
          └──────────────────────────────┬───────────┘
        </div>
        <div aria-hidden="true" className="whitespace-pre text-crt-dim">
          {'                               '}▼
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dispensar o mascote"
          className="absolute -top-1 -left-1 z-10 border border-crt-border bg-crt-surface px-1 text-[10px] leading-none text-crt-dim transition-colors hover:border-crt-fg hover:text-crt-accent"
        >
          ×
        </button>
      )}

      <button
        type="button"
        onClick={onTriggerHelp}
        aria-label="Clicar no Mudkip para executar help"
        className="group text-left focus:outline-none focus:ring-1 focus:ring-crt-fg rounded-sm transition-transform hover:scale-[1.03]"
      >
        <AsciiImage
          src={MUDKIP_IMAGE_SRC}
          cols={34}
          colored={false}
          fallbackMatrix={MUDKIP_FALLBACK_MATRIX}
          label="Mascote Mudkip em arte ASCII monocromática"
          className="text-[7px] sm:text-[9px]"
          animateReveal={true}
        />
      </button>
    </aside>
  );
}
