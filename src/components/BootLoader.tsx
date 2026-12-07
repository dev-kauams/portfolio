import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { loadProjectFiles } from '../services/projectFiles';
import type { ProjectFilesData } from '../types/terminal';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface BootLoaderProps {
  /** `null` indica falha no carregamento; o App deve usar os dados de fallback. */
  onComplete: (data: ProjectFilesData | null) => void;
}

interface BootFileItem {
  path: string;
  status: 'loading' | 'done' | 'error';
  bytes: number;
}

const BOOT_HEADER = [
  { status: 'INFO', text: 'INITIALIZING KAUAMS PORTFOLIO...' },
  { status: ' OK ', text: 'Loading visual environment' },
  { status: ' OK ', text: 'Initializing ASCII renderer' },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  return `${(bytes / 1024).toFixed(1)}KB`;
}

export function BootLoader({ onComplete }: BootLoaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const flashLineRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [files, setFiles] = useState<BootFileItem[]>([]);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const skipRef = useRef(false);
  const mountedRef = useRef(true);

  // Pular o boot entra na interface com os fallbacks; os dados curados chegam
  // assim que o fetch termina e substituem o fallback.
  const skip = useCallback(() => {
    if (skipRef.current) return;
    skipRef.current = true;
    onComplete(null);
  }, [onComplete]);

  useEffect(() => {
    mountedRef.current = true;

    const run = async () => {
      try {
        const data = await loadProjectFiles((p) => {
          if (!mountedRef.current) return;
          setFiles((prev) => {
            const next = prev.filter((f) => f.path !== p.path);
            next.push({ path: p.path, status: 'done', bytes: p.bytes });
            return next;
          });
          setProgress(Math.round((p.index / p.total) * 100));
        });

        if (skipRef.current) {
          // O "skip" já entrou na interface com os fallbacks; a curadoria entra agora,
          // mesmo com o boot já desmontado (o callback vive no App).
          onComplete(data);
          return;
        }

        if (!mountedRef.current) return;

        setReady(true);
        window.setTimeout(() => onComplete(data), reducedMotion ? 120 : 320);
      } catch {
        if (!mountedRef.current) return;
        setFiles((prev) =>
          prev.map((f) => (f.status === 'loading' ? { ...f, status: 'error' } : f))
        );
        setReady(true);
        // Falha nos JSONs não prende a inicialização: o App entra com os fallbacks.
        window.setTimeout(() => onComplete(null), reducedMotion ? 120 : 320);
      }
    };

    // Registra os arquivos como "loading" antes de buscar.
    setFiles([
      { path: '/data/profile.json', status: 'loading', bytes: 0 },
      { path: '/data/projects.json', status: 'loading', bytes: 0 },
      { path: '/data/skills.json', status: 'loading', bytes: 0 },
    ]);

    void run();

    return () => {
      mountedRef.current = false;
    };
  }, [onComplete, reducedMotion]);

  // Qualquer tecla ou clique pula a sequência de inicialização.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' || event.metaKey || event.ctrlKey || event.altKey) return;
      skip();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [skip]);

  useEffect(() => {
    if (!containerRef.current || reducedMotion) return;

    const ctx = gsap.context(() => {
      const lines = containerRef.current?.querySelectorAll<HTMLElement>('[data-boot-line]');
      if (!lines || lines.length === 0) return;

      gsap.fromTo(
        lines,
        { opacity: 0, x: -6 },
        { opacity: 1, x: 0, duration: 0.08, stagger: 0.12, ease: 'power1.out' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const done = files.length > 0 && files.every((f) => f.status !== 'loading');

  useEffect(() => {
    if (!done || reducedMotion || !flashLineRef.current) return;

    const ctx = gsap.context(() => {
      if (!flashLineRef.current) return;

      gsap.fromTo(
        flashLineRef.current,
        { scaleX: 0.05, scaleY: 1, opacity: 0 },
        { scaleX: 1, scaleY: 1.8, opacity: 1, duration: 0.12, ease: 'power3.out' }
      );
      gsap.to(flashLineRef.current, {
        scaleX: 0.01,
        scaleY: 0.2,
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
      });
    }, containerRef);

    return () => ctx.revert();
  }, [done, reducedMotion]);

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Carregando arquivos do projeto"
      onClick={skip}
      className="relative flex h-full w-full flex-col justify-start bg-transparent p-5 sm:p-8 text-xs sm:text-sm text-crt-fg"
    >
      <div className="space-y-1.5 max-w-3xl">
        {BOOT_HEADER.map((item, idx) => (
          <div key={idx} data-boot-line className="flex items-start gap-2">
            <span
              className={
                item.status === 'INFO'
                  ? 'text-crt-dim shrink-0'
                  : 'text-crt-accent font-bold shrink-0'
              }
            >
              [{item.status}]
            </span>
            <span className="crt-text-glow">{item.text}</span>
          </div>
        ))}

        <div data-boot-line className="pt-2 text-[10px] uppercase tracking-[0.22em] text-crt-dim">
          loading project files
        </div>

        {files.map((file) => (
          <div key={file.path} className="flex items-start gap-2">
            <span
              className={
                file.status === 'done'
                  ? 'text-crt-accent font-bold shrink-0'
                  : file.status === 'error'
                    ? 'text-red-400 font-bold shrink-0'
                    : 'text-crt-dim shrink-0'
              }
            >
              {file.status === 'done' ? '[ OK ]' : file.status === 'error' ? '[FAIL]' : '[....]'}
            </span>
            <span className="crt-text-glow break-all">{file.path}</span>
            {file.status === 'done' && (
              <span className="text-crt-dim shrink-0">({formatBytes(file.bytes)})</span>
            )}
          </div>
        ))}

        <div data-boot-line className="pt-2 text-crt-dim">
          {renderAsciiProgressBar(progress, 24)} {progress}%
        </div>

        {ready && (
          <div data-boot-line className="pt-2 font-bold text-crt-accent">
            SYSTEM READY.
          </div>
        )}

        <div data-boot-line className="pt-3 text-[10px] uppercase tracking-[0.2em] text-crt-dim">
          pressione qualquer tecla ou clique para pular
        </div>
      </div>

      {/* Feixe do flash */}
      <div
        ref={flashLineRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-1/2 h-[3px] w-full -translate-y-1/2 opacity-0"
        style={{
          backgroundColor: 'var(--crt-fg)',
          boxShadow: '0 0 28px 6px var(--crt-fg)',
        }}
      />
    </div>
  );
}

function renderAsciiProgressBar(percent: number, cells: number): string {
  const filled = Math.round((percent / 100) * cells);
  return `[${'#'.repeat(filled)}${'-'.repeat(cells - filled)}]`;
}
