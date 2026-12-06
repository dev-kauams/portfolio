import { CommandRows } from './CommandRows';
import { ModalShell } from './ModalShell';

interface HelpModalProps {
  open: boolean;
  repoName: string;
  onClose: () => void;
  onRunCommand: (command: string) => void;
}

export function HelpModal({ open, repoName, onClose, onRunCommand }: HelpModalProps) {
  if (!open) return null;

  const run = (command: string) => {
    onClose();
    onRunCommand(command);
  };

  return (
    <ModalShell
      titleId="help-modal-title"
      title="KAUAMS SHELL :: HELP"
      hint={false}
      onClose={onClose}
    >
      <p data-stagger className="mb-4 text-xs text-crt-dim">
        Escolha um comando para executá-lo no terminal. Use TAB para completar e ↑ / ↓ para navegar
        no histórico.
      </p>
      <div data-stagger className="text-xs sm:text-sm">
        <CommandRows repoName={repoName} onRun={run} />
      </div>
    </ModalShell>
  );
}
