import { useState } from 'react';
import { ModalShell } from './ModalShell';

interface CamModalProps {
  onClose: () => void;
}

const CAMERAS = [
  { id: 'CAM-1A', label: 'HALL A' },
  { id: 'CAM-1B', label: 'HALL B' },
  { id: 'CAM-2A', label: 'STAGE' },
  { id: 'CAM-2B', label: 'DINING' },
  { id: 'CAM-3', label: 'OFFICE' },
  { id: 'CAM-4A', label: 'WEST' },
  { id: 'CAM-4B', label: 'EAST' },
  { id: 'CAM-5', label: 'BASEMENT' },
] as const;

const NOISE_TEXTURE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

/** Janela modal com HUD de câmeras no estilo FNAF: seletor de câmeras + feed com ruído. */
export function CamModal({ onClose }: CamModalProps) {
  const [activeCam, setActiveCam] = useState<string>('CAM-1A');

  return (
    <ModalShell
      titleId="cam-modal-title"
      title="CAMERA SYSTEM"
      subtitle="monitor de vigilância — selecione uma câmera"
      size="lg"
      hint="fechar monitor"
      onClose={onClose}
    >
      <div className="relative aspect-video w-full overflow-hidden border border-crt-fg bg-black crt-flicker">
        {/* Ruído de sinal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-screen"
          style={{ backgroundImage: NOISE_TEXTURE, backgroundSize: '120px 120px' }}
        />

        {/* Área do feed */}
        <div className="relative flex h-full flex-col items-center justify-center gap-1 pb-12 text-center">
          <div className="text-lg font-bold tracking-[0.3em] text-crt-fg crt-text-glow">
            {activeCam}
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-crt-dim">
            sem sinal — câmera offline
          </div>
        </div>

        {/* Barra superior do HUD */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-2 py-1 text-[9px] uppercase tracking-wider text-crt-dim">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-red-500" />
            rec
          </span>
          <span className="text-crt-fg">fn-09:24</span>
        </div>

        {/* Seletor de câmeras */}
        <div className="absolute inset-x-0 bottom-0 flex gap-1 overflow-x-auto border-t border-crt-border bg-crt-surface/90 p-1.5">
          {CAMERAS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => setActiveCam(cam.id)}
              aria-pressed={activeCam === cam.id}
              className={`flex h-8 shrink-0 flex-col items-center justify-center border px-2 text-[9px] font-bold uppercase leading-none transition-colors ${
                activeCam === cam.id
                  ? 'border-crt-accent bg-crt-accent text-crt-bg'
                  : 'border-crt-border text-crt-dim hover:border-crt-fg hover:text-crt-fg'
              }`}
            >
              <span>{cam.id.replace('CAM-', '')}</span>
              <span className="mt-0.5 text-[7px] opacity-70">{cam.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-crt-dim">
        <span>
          câmeras: {CAMERAS.length} / sinal: <span className="text-red-400">n/a</span>
        </span>
        <span className="text-crt-fg">{activeCam}</span>
      </div>
    </ModalShell>
  );
}
