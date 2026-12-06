import type { ReactNode } from 'react';
import { ModalShell } from './ModalShell';

interface TerminalOutputModalProps {
  title: string;
  command: string;
  onClose: () => void;
  children: ReactNode;
}

export function TerminalOutputModal({
  title,
  command,
  onClose,
  children,
}: TerminalOutputModalProps) {
  return (
    <ModalShell
      titleId="terminal-output-title"
      title={title}
      subtitle={`guest@kauams:~$ ${command}`}
      size="lg"
      onClose={onClose}
    >
      <div data-stagger className="max-h-[calc(88vh-8rem)] overflow-y-auto crt-scroll">
        {children}
      </div>
    </ModalShell>
  );
}
