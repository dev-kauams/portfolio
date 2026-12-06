import { COMMAND_LIST } from '../engine/commandRegistry';
import { ScrambleText } from './ScrambleText';

interface CommandRowsProps {
  /** Nome usado no exemplo executável de `open <repo>`. */
  repoName: string;
  onRun: (command: string) => void;
}

/** Lista de comandos clicáveis, compartilhada pelo `help` do terminal e pelo HelpModal. */
export function CommandRows({ repoName, onRun }: CommandRowsProps) {
  return (
    <div className="space-y-1.5">
      {COMMAND_LIST.map((item) => {
        const runnable = item.command === 'open <repo>' ? `open ${repoName}` : item.command;

        return (
          <div
            key={item.command}
            className="grid grid-cols-1 items-baseline gap-1 sm:grid-cols-[200px_1fr]"
          >
            <button
              type="button"
              onClick={() => onRun(runnable)}
              className="-mx-1 w-fit px-1 text-left font-bold text-crt-accent transition-colors hover:bg-crt-fg hover:text-crt-bg focus:outline-none focus:ring-1 focus:ring-crt-fg"
            >
              <ScrambleText text={item.usage} />
            </button>
            <span className="text-crt-fg/90">
              {item.description}
              {item.aliases && (
                <span className="ml-2 text-crt-dim">(alias: {item.aliases.join(', ')})</span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
