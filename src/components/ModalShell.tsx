import { useCallback, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SIZE_CLASS = {
  md: 'max-w-3xl',
  lg: 'max-w-5xl',
} as const;

interface ModalShellProps {
  titleId: string;
  title: string;
  /** Linha secundária abaixo do título (ex.: o comando executado). */
  subtitle?: string;
  size?: keyof typeof SIZE_CLASS;
  /** Complemento da dica "Pressione ESC ou clique em [X] ...". Use `false` para ocultar. */
  hint?: string | false;
  closeLabel?: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Janela modal única do projeto: abre/fecha com a animação de "TV CRT", fecha com ESC
 * ou clique no fundo, prende o foco e devolve o foco ao elemento anterior ao fechar.
 * Os blocos marcados com `data-stagger` entram em sequência na abertura.
 */
export function ModalShell({
  titleId,
  title,
  subtitle,
  size = 'md',
  hint = 'fechar',
  closeLabel = 'Fechar janela',
  onClose,
  children,
}: ModalShellProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const isClosingRef = useRef(false);
  const reducedMotion = useReducedMotion();

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const dialog = dialogRef.current;
    if (reducedMotion || !dialog) {
      isClosingRef.current = false;
      onClose();
      return;
    }

    const items = dialog.querySelectorAll<HTMLElement>('[data-stagger]');
    gsap.killTweensOf([dialog, backdropRef.current, items]);

    const timeline = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false;
        onClose();
      },
    });

    timeline
      .to(items, { opacity: 0, duration: 0.07, ease: 'power1.in' })
      .to(
        dialog,
        { scaleY: 0.005, filter: 'brightness(4) contrast(2)', duration: 0.14, ease: 'power3.in' },
        '-=0.02'
      )
      .to(dialog, { scaleX: 0.01, opacity: 0, duration: 0.12, ease: 'power2.in' });

    if (backdropRef.current) {
      timeline.to(backdropRef.current, { opacity: 0, duration: 0.12 }, '<');
    }
  }, [onClose, reducedMotion]);

  // O efeito de foco roda uma vez; a ref garante que ele use sempre o requestClose atual.
  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;

  useEffect(() => {
    isClosingRef.current = false;
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog) return;

    const items = dialog.querySelectorAll<HTMLElement>('[data-stagger]');

    if (reducedMotion) {
      gsap.set(backdrop, { opacity: 1 });
      gsap.set(dialog, {
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        filter: 'none',
        clearProps: 'transform',
      });
      gsap.set(items, { opacity: 1, y: 0, clearProps: 'transform' });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(backdrop, { opacity: 0 });
      gsap.set(dialog, {
        scaleX: 0.01,
        scaleY: 0.005,
        opacity: 0,
        filter: 'brightness(4) contrast(2)',
        transformOrigin: 'center center',
      });
      gsap.set(items, { opacity: 0, y: 8 });

      gsap
        .timeline()
        .to(backdrop, { opacity: 1, duration: 0.16 }, 0)
        .to(dialog, { opacity: 1, scaleX: 1, duration: 0.14, ease: 'power2.out' }, 0)
        .to(dialog, {
          scaleY: 1,
          filter: 'brightness(1) contrast(1)',
          duration: 0.26,
          ease: 'power4.out',
        })
        .to(
          items,
          {
            opacity: 1,
            y: 0,
            duration: 0.22,
            stagger: 0.04,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          '-=0.12'
        );
    });

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const focusable = () => dialog?.querySelectorAll<HTMLElement>(FOCUSABLE);

    focusable()?.[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, []);

  return (
    <div
      ref={backdropRef}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === backdropRef.current) requestClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[1px]"
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative max-h-[88vh] w-full ${SIZE_CLASS[size]} overflow-y-auto border border-crt-fg bg-crt-surface p-4 text-crt-fg crt-box-glow crt-scroll sm:p-6`}
      >
        <div
          data-stagger
          className="mb-4 flex items-center justify-between border-b border-crt-border pb-2.5"
        >
          <div>
            <h2 id={titleId} className="font-bold tracking-wide crt-text-glow">
              [{title}]
            </h2>
            {subtitle && <div className="mt-1 text-[10px] text-crt-dim">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label={closeLabel}
            className="border border-crt-border px-2 py-0.5 text-xs font-bold hover:bg-crt-fg hover:text-crt-bg focus:outline-none focus:ring-1 focus:ring-crt-fg"
          >
            [X]
          </button>
        </div>

        {children}

        {hint !== false && (
          <div
            data-stagger
            className="mt-5 border-t border-crt-border pt-3 text-[11px] text-crt-dim"
          >
            Pressione <kbd className="border border-crt-border px-1 text-crt-fg">ESC</kbd> ou clique
            em [X] para {hint}.
          </div>
        )}
      </section>
    </div>
  );
}
