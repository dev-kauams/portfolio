import {
  BarChart3,
  Box,
  Bug,
  Camera,
  Clock,
  Code,
  Cpu,
  Database,
  Folder,
  Globe,
  Key,
  Layers,
  Lock,
  Mail,
  Network,
  Rocket,
  Settings,
  Shield,
  Star,
  Terminal as TerminalIcon,
  X,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

/** Mapeamento dos nomes usados em asciiArt (seções, linguagens, canais) para ícones Lucide. */
const ICONS: Record<string, ComponentType<LucideProps>> = {
  terminal: TerminalIcon,
  code: Code,
  layers: Layers,
  rocket: Rocket,
  database: Database,
  shield: Shield,
  mail: Mail,
  network: Network,
  bird: X,
  gear: Settings,
  camera: Camera,
  star: Star,
  chart: BarChart3,
  key: Key,
  globe: Globe,
  cpu: Cpu,
  bug: Bug,
  box: Box,
  clock: Clock,
  folder: Folder,
  lock: Lock,
  pulse: Box, // alias: pulse não existe no Lucide
  cat: TerminalIcon, // fallback: cat não existe no Lucide
  robot: Cpu, // fallback: robot não existe no Lucide
};

interface AsciiIconProps {
  /** Chave em ICONS (seções, linguagens, canais). */
  name: string;
  className?: string;
  /** Tamanho em px do ícone (padrão: 14). */
  size?: number;
  /** Rótulo opcional para leitores de tela (o ícone é aria-hidden). */
  label?: string;
}

/** Ícone Lucide pelo nome. */
export function AsciiIcon({
  name,
  className = '',
  size = 14,
  label,
}: AsciiIconProps) {
  const Icon = ICONS[name] ?? Box;

  return (
    <span className={`inline-flex shrink-0 items-center ${className}`}>
      <Icon aria-hidden="true" size={size} className="text-crt-accent/80" />
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
