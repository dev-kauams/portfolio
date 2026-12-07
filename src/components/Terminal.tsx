import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  autocompleteCommand,
  executeCommand,
  renderAsciiProgressBar,
} from '../engine/commandRegistry';
import { MUDKIP_FALLBACK_MATRIX } from '../data/asciiFallbacks';
import { MUDKIP_IMAGE_SRC } from '../data/mudkipAsset';
import {
  ASCII_BANNER,
  ASCII_BANNER_COMPACT,
  ASCII_DESK,
  ASCII_DIVIDER,
  ASCII_SIGNATURE,
  ICON_BY_CONTACT,
  ICON_BY_GROUP,
  ICON_BY_LANGUAGE,
} from '../data/asciiArt';
import { AsciiIcon } from './AsciiIcon';
import { AsciiImage } from './AsciiImage';
import { CamModal } from './CamModal';
import { CommandRows } from './CommandRows';
import { CrtCard } from './CrtCard';
import { HelpModal } from './HelpModal';
import { MudkipMascot } from './MudkipMascot';
import { ScrambleText } from './ScrambleText';
import { TerminalOutputModal } from './TerminalOutputModal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type {
  CrtCardPayload,
  GithubProfile,
  ProjectView,
  SkillGroup,
  SyncStatus,
  TerminalOutputKind,
} from '../types/terminal';

const MOBILE_SHORTCUTS = [
  { label: 'help', cmd: 'help' },
  { label: 'whoami', cmd: 'whoami' },
  { label: 'projects', cmd: 'ls projects' },
  { label: 'skills', cmd: 'skills' },
  { label: 'contact', cmd: 'cat contact.txt' },
  { label: 'clear', cmd: 'clear' },
];

const HISTORY_KEY = 'kauams_shell_history_v1';
const HISTORY_LIMIT = 100;

interface TerminalProps {
  profile: GithubProfile;
  projects: ProjectView[];
  skills: SkillGroup[];
  syncStatus: SyncStatus;
}

/** Cabeçalho de seção no estilo ASCII: ícone, índice, título e comando equivalente. */
function SectionTitle({
  index,
  title,
  command,
  icon,
}: {
  index: string;
  title: string;
  command: string;
  icon: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-3 border-b border-crt-border pb-2">
      <AsciiIcon name={icon} size={12} />
      <span className="text-[10px] tracking-[0.22em] text-crt-dim">{index}</span>
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-crt-accent">{title}</h2>
      <span className="ml-auto hidden text-[10px] uppercase tracking-wider text-crt-dim sm:inline">
        {command}
      </span>
    </div>
  );
}

/** Divisor ASCII entre seções. */
function AsciiDivider() {
  return (
    <div aria-hidden="true" className="mb-12 overflow-hidden text-crt-fg/20">
      <pre className="font-mono text-[8px] leading-none whitespace-pre sm:text-[10px]">
        {ASCII_DIVIDER}
      </pre>
    </div>
  );
}

/** Texto do estado de sincronização com o GitHub. */
function syncLabel(status: SyncStatus): string {
  switch (status) {
    case 'syncing':
      return 'sincronizando';
    case 'api':
      return 'atualizado pela API';
    case 'cache':
      return 'usando cache';
    case 'error':
      return 'usando dados locais (sync falhou)';
    default:
      return 'usando dados locais';
  }
}

function readStoredHistory(): string[] {
  try {
    const raw = sessionStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === 'string') : [];
  } catch {
    return [];
  }
}

function writeStoredHistory(history: string[]): void {
  try {
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-HISTORY_LIMIT)));
  } catch {
    // sessionStorage indisponível: o histórico fica apenas em memória.
  }
}

export function Terminal({ profile, projects, skills, syncStatus }: TerminalProps) {
  const [inputValue, setInputValue] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>(() => readStoredHistory());
  const [historyCursor, setHistoryCursor] = useState<number>(-1);

  // Mascote: aparece depois da pausa inicial e recolhe depois do primeiro comando.
  const [hasExecutedCommand, setHasExecutedCommand] = useState(false);
  const [mudkipVisible, setMudkipVisible] = useState(false);
  const [mudkipDismissed, setMudkipDismissed] = useState(false);

  // O conteúdo navegável fica disponível desde o boot: o terminal é uma forma de
  // acesso, nunca a única. O comando `start` apenas repete a animação de entrada.
  const [startLoading, setStartLoading] = useState(false);
  const [startProgress, setStartProgress] = useState(0);

  // Modal do HUD de câmeras (estilo FNAF).
  const [camOpen, setCamOpen] = useState(false);

  const [activeCard, setActiveCard] = useState<CrtCardPayload | null>(null);
  const [activeOutput, setActiveOutput] = useState<TerminalOutputKind | null>(null);
  const [activeOutputCommand, setActiveOutputCommand] = useState('');
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  /** Anúncio do último comando para leitores de tela. */
  const [announcement, setAnnouncement] = useState('');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const autoTypingRef = useRef(false);
  const hubRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Entrada da hub: seções surgem em sequência. Pulado com prefers-reduced-motion.
  useEffect(() => {
    const hub = hubRef.current;
    if (!hub || reducedMotion) return;

    const sections = hub.querySelectorAll<HTMLElement>('section');
    if (sections.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sections,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, hub);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (hasExecutedCommand) return;

    const timer = window.setTimeout(() => {
      setMudkipVisible(true);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [hasExecutedCommand]);

  useEffect(() => {
    if (!activeCard) {
      inputRef.current?.focus();
    }
  }, [activeCard]);

  const runCommand = useCallback(
    (raw: string) => {
      const cleaned = raw.trim().replace(/\s+/g, ' ');
      if (!cleaned) return;

      setHasExecutedCommand(true);
      if (cleaned.toLowerCase() === 'start') {
        // `start` reinicia a animação de entrada; o conteúdo já está acessível.
        setStartLoading(true);
        setStartProgress(0);
        const steps = 12;
        const tick = (i: number) => {
          setStartProgress(Math.round((i / steps) * 100));
          if (i >= steps) {
            setMudkipVisible(true);
            setStartLoading(false);
            return;
          }
          window.setTimeout(() => tick(i + 1), reducedMotion ? 50 : 70);
        };
        window.setTimeout(() => tick(1), reducedMotion ? 60 : 70);
      } else {
        setMudkipVisible(true);
      }

      setCmdHistory((prev) => {
        const next = [...prev, cleaned].slice(-HISTORY_LIMIT);
        writeStoredHistory(next);
        return next;
      });
      setHistoryCursor(-1);
      setInputValue('');

      let cardOpened = false;
      const result = executeCommand(cleaned, {
        profile,
        projects,
        syncStatus,
        skills,
        // Inclui o comando atual: `history` lista o que acabou de rodar.
        history: [...cmdHistory, cleaned],
        onOpenCard: (card) => {
          cardOpened = true;
          setActiveOutput(null);
          setActiveCard(card);
        },
        onClear: () => {
          setActiveOutput(null);
          setActiveCard(null);
        },
      });

      if (result.clear) {
        return;
      }

      if (result.output) {
        if (cardOpened) {
          setAnnouncement(`Comando ${cleaned} executado.`);
          return;
        }
        setActiveOutputCommand(cleaned);
        setActiveOutput(result.output);
        setAnnouncement(
          result.output.type === 'text'
            ? result.output.lines.join(' ')
            : `Comando ${cleaned} executado.`
        );
      }
    },
    [profile, projects, syncStatus, skills, cmdHistory, reducedMotion]
  );

  // Digita o comando no prompt letra a letra (usado pelo balão do Mudkip).
  const autoTypeAndRun = useCallback(
    (commandText: string) => {
      if (autoTypingRef.current) return;
      autoTypingRef.current = true;
      inputRef.current?.focus();

      if (reducedMotion) {
        autoTypingRef.current = false;
        runCommand(commandText);
        return;
      }

      setInputValue('');
      let index = 0;

      const step = () => {
        index += 1;
        setInputValue(commandText.slice(0, index));
        if (index < commandText.length) {
          window.setTimeout(step, 55);
        } else {
          window.setTimeout(() => {
            autoTypingRef.current = false;
            runCommand(commandText);
          }, 120);
        }
      };

      step();
    },
    [reducedMotion, runCommand]
  );

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const closeHelpModal = useCallback(() => setHelpModalOpen(false), []);

  const handleTerminalClick = (event: React.MouseEvent<HTMLElement>) => {
    if (activeCard || activeOutput || helpModalOpen) return;

    // Clique em link ou botão não deve roubar o foco do elemento clicado.
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button, input, textarea, select, [role="button"]')) return;

    const selection = window.getSelection()?.toString();
    if (!selection) {
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      runCommand(inputValue);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIndex =
        historyCursor === -1 ? cmdHistory.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(nextIndex);
      setInputValue(cmdHistory[nextIndex]);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyCursor === -1) return;
      const nextIndex = historyCursor + 1;
      if (nextIndex >= cmdHistory.length) {
        setHistoryCursor(-1);
        setInputValue('');
      } else {
        setHistoryCursor(nextIndex);
        setInputValue(cmdHistory[nextIndex]);
      }
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      const repoNames = projects.map((project) => project.repo);
      const completed = autocompleteCommand(inputValue, repoNames);
      setInputValue(completed);
      return;
    }
  };

  const contactItems = useMemo(() => {
    const items: { key: string; label: string; value: string; href: string }[] = [
      {
        key: 'github',
        label: 'github',
        value: profile.socials.github,
        href: profile.socials.github,
      },
    ];

    if (profile.socials.linkedin) {
      items.push({
        key: 'linkedin',
        label: 'linkedin',
        value: profile.socials.linkedin,
        href: profile.socials.linkedin,
      });
    }
    if (profile.socials.email) {
      items.push({
        key: 'email',
        label: 'email',
        value: profile.socials.email,
        href: `mailto:${profile.socials.email}`,
      });
    }
    if (profile.socials.twitter) {
      items.push({
        key: 'twitter',
        label: 'x / social',
        value: profile.socials.twitter,
        href: profile.socials.twitter,
      });
    }
    if (profile.socials.website) {
      items.push({
        key: 'website',
        label: 'site',
        value: profile.socials.website,
        href: profile.socials.website,
      });
    }

    return items;
  }, [profile.socials]);

  const renderOutput = (output: TerminalOutputKind) => {
    switch (output.type) {
      case 'text': {
        const toneClass =
          output.tone === 'error'
            ? 'text-red-400'
            : output.tone === 'accent'
              ? 'text-crt-accent'
              : output.tone === 'dim'
                ? 'text-crt-dim'
                : 'text-crt-fg';
        return (
          <div className={`space-y-1 ${toneClass}`}>
            {output.lines.map((line, idx) => (
              <div key={idx}>{line}</div>
            ))}
          </div>
        );
      }

      case 'ls-root':
        return (
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => runCommand('ls projects')}
              className="font-bold text-crt-accent hover:underline"
            >
              <ScrambleText text="projects/" />
            </button>
            <button
              type="button"
              onClick={() => runCommand('cat contact.txt')}
              className="hover:text-crt-accent hover:underline"
            >
              <ScrambleText text="contact.txt" />
            </button>
            <button
              type="button"
              onClick={() => runCommand('whoami')}
              className="hover:text-crt-accent hover:underline"
            >
              <ScrambleText text="about.me" />
            </button>
            <button
              type="button"
              onClick={() => runCommand('skills')}
              className="hover:text-crt-accent hover:underline"
            >
              <ScrambleText text="skills.sh" />
            </button>
          </div>
        );

      case 'help':
        return (
          <div className="space-y-4 text-xs sm:text-sm max-w-3xl">
            <div>
              <div className="font-bold text-crt-accent">NAME</div>
              <div className="pl-4 text-crt-fg">
                kauams-shell — portfólio interativo em terminal Linux ASCII de dev-kauams
              </div>
            </div>

            <div>
              <div className="font-bold text-crt-accent">SYNOPSIS</div>
              <div className="pl-4 text-crt-dim">
                guest@kauams:~$ [comando] [argumentos] (clique em qualquer comando abaixo para
                executar)
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-bold text-crt-accent">COMMANDS</div>
              <div className="pl-2 sm:pl-4">
                <CommandRows repoName={projects[0]?.repo ?? ''} onRun={runCommand} />
              </div>
            </div>

            <div className="text-crt-dim text-xs pt-1">
              Dicas: use <span className="text-crt-fg">TAB</span> para autocompletar e{' '}
              <span className="text-crt-fg">↑ / ↓</span> para navegar no histórico.
            </div>
          </div>
        );

      case 'projects':
        return (
          <div className="max-w-5xl text-xs sm:text-sm">
            <div className="mb-3 flex items-center justify-between border-b border-crt-border pb-2">
              <div className="text-[10px] uppercase tracking-[0.22em] text-crt-dim">
                project grid
              </div>
              <div className="text-[10px] uppercase tracking-wider text-crt-dim">
                total {output.repos.length} / {syncLabel(output.status)}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {output.repos.map((project, index) => (
                <div
                  key={project.repo}
                  className="group flex min-h-44 flex-col border border-crt-border bg-crt-surface/35 p-4 transition-colors hover:border-crt-fg hover:bg-crt-fg/[0.04]"
                >
                  <div className="mb-4 flex items-start justify-between border-b border-crt-border pb-2">
                    <span className="text-2xl font-bold text-crt-dim">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="border border-crt-border px-1.5 py-0.5 text-[9px] uppercase text-crt-dim">
                      {project.language || 'MULTI'}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col">
                    <button
                      type="button"
                      onClick={() => runCommand(`open ${project.repo}`)}
                      className="text-left font-bold uppercase tracking-wide text-crt-fg hover:text-crt-accent"
                    >
                      <ScrambleText text={project.title} />
                    </button>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-crt-dim">
                      {project.description}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-3 pt-4 text-[10px] uppercase tracking-wider text-crt-dim">
                      {project.stargazers_count !== null && (
                        <span>★ {project.stargazers_count}</span>
                      )}
                      {project.forks_count !== null && <span>⑂ {project.forks_count}</span>}
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-dotted underline-offset-4 hover:text-crt-fg"
                      >
                        github
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'skills':
        return (
          <div className="max-w-5xl text-xs sm:text-sm">
            <div className="mb-3 flex items-center justify-between border-b border-crt-border pb-2">
              <div className="text-[10px] uppercase tracking-[0.22em] text-crt-dim">skill grid</div>
              <div className="text-[10px] uppercase tracking-wider text-crt-dim">
                {output.groups.reduce((total, group) => total + group.items.length, 0)} modules
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {output.groups.map((group) => (
                <div
                  key={group.category}
                  className="border border-crt-border bg-crt-surface/35 p-3"
                >
                  <div className="mb-2 border-b border-crt-border pb-2 text-[10px] uppercase tracking-[0.22em] text-crt-accent">
                    {group.category}
                  </div>
                  <ul className="space-y-1.5">
                    {group.items.map((skill) => (
                      <li key={skill.name} className="flex items-baseline gap-2">
                        <span aria-hidden="true" className="text-crt-dim">
                          ├──
                        </span>
                        <span className="text-crt-fg">{skill.name}</span>
                        {skill.detail && (
                          <span className="truncate text-[11px] text-crt-dim">
                            — {skill.detail}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        );

      case 'contact': {
        return (
          <div className="space-y-2 max-w-2xl text-xs sm:text-sm">
            <div className="text-crt-dim">--- BEGIN CONTACT.TXT ---</div>
            {contactItems.map((item) => (
              <div key={item.key} className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="text-crt-accent font-bold whitespace-pre">{item.label}:</span>
                <a
                  href={item.href}
                  target={item.key === 'email' ? undefined : '_blank'}
                  rel="noreferrer"
                  className="underline decoration-dotted underline-offset-4 hover:text-crt-accent break-all"
                >
                  {item.value}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(item.key, item.value)}
                  className="border border-crt-border px-1.5 py-0.5 text-[11px] transition-colors hover:border-crt-fg hover:text-crt-accent"
                >
                  {copiedKey === item.key ? '[COPIED]' : '[COPY]'}
                </button>
              </div>
            ))}
            <div className="text-crt-dim">--- END CONTACT.TXT ---</div>
          </div>
        );
      }

      case 'neofetch':
        return (
          <div className="flex flex-col sm:flex-row items-start gap-5 text-xs sm:text-sm">
            <AsciiImage
              src={MUDKIP_IMAGE_SRC}
              cols={30}
              colored={false}
              fallbackMatrix={MUDKIP_FALLBACK_MATRIX}
              label="Mudkip ASCII no neofetch"
              className="text-[7px] sm:text-[8px] shrink-0"
              animateReveal={true}
            />
            <div className="space-y-1">
              <div className="font-bold text-crt-accent">guest@{output.profile.login}</div>
              <div className="text-crt-dim">---------------------------</div>
              <div>
                <span className="text-crt-accent font-bold">OS:</span> KauaOS Linux CRT x86_64
              </div>
              <div>
                <span className="text-crt-accent font-bold">Host:</span> github.com/
                {output.profile.login}
              </div>
              <div>
                <span className="text-crt-accent font-bold">Theme:</span> monochrome phosphor
              </div>
              <div>
                <span className="text-crt-accent font-bold">Resolution:</span> {output.resolution}
              </div>
              <div>
                <span className="text-crt-accent font-bold">Shell:</span> kauams-bash 5.2
              </div>
              <div>
                <span className="text-crt-accent font-bold">Stack:</span> React + TS + Tailwind +
                GSAP
              </div>
              <div>
                <span className="text-crt-accent font-bold">Repos:</span> {output.reposCount}{' '}
                selecionados
              </div>
              <div className="flex gap-1.5 pt-2" aria-hidden="true">
                <span className="inline-block h-3 w-5 bg-[#ffffff]" />
                <span className="inline-block h-3 w-5 bg-[#b4b4b4]" />
                <span className="inline-block h-3 w-5 bg-[#8a8a8a]" />
                <span className="inline-block h-3 w-5 bg-[#4a4a4a]" />
                <span className="inline-block h-3 w-5 bg-[#1a1a1a]" />
              </div>
            </div>
          </div>
        );
    }
  };

  const closeOutputModal = useCallback(() => setActiveOutput(null), []);

  const outputTitle = activeOutput
    ? {
        help: 'COMMAND MANUAL',
        'ls-root': 'SYSTEM INDEX',
        projects: 'PROJECT MODULES',
        skills: 'SKILL MODULES',
        contact: 'CONTACT CHANNELS',
        neofetch: 'SYSTEM STATUS',
        text: 'TERMINAL OUTPUT',
      }[activeOutput.type]
    : '';

  const stats: [string, string][] = [
    ['projetos', String(projects.length)],
    ['skills', String(skills.reduce((total, group) => total + group.items.length, 0))],
    ['github', syncStatus === 'error' ? 'offline' : 'online'],
  ];

  return (
    <main
      onClick={handleTerminalClick}
      className="relative flex h-full w-full flex-col bg-transparent text-crt-fg"
    >
      {/* Link de salto: permite chegar ao conteúdo sem passar pelo prompt. */}
      <a
        href="#terminal-input"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:border focus:border-crt-fg focus:bg-crt-bg focus:px-3 focus:py-2 focus:text-xs"
      >
        Ir para o prompt do terminal
      </a>

      {/* Região de anúncios para leitores de tela. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {startLoading && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-crt-bg text-xs sm:text-sm">
          <div className="text-crt-accent font-bold">
            [ BOOT ] Carregando módulos da interface...
          </div>
          <div className="text-crt-dim">
            {renderAsciiProgressBar(startProgress, 24)} {startProgress}%
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-0 crt-scroll">
        <div className="flex min-h-full w-full flex-col text-xs leading-relaxed sm:text-sm">
          <div ref={hubRef} className="mx-auto w-full max-w-5xl px-4 pb-16 pt-5 sm:px-7 sm:pb-20">
            {/* Header fixo no topo */}
            <header className="sticky top-0 z-30 -mx-4 mb-8 border-b border-crt-border bg-crt-bg/95 px-4 py-3 backdrop-blur sm:-mx-7 sm:px-7">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 font-bold text-crt-accent">
                  <span className="text-crt-dim">guest@</span>
                  <span>kauams</span>
                  <span className="text-crt-dim">:~$</span>
                </div>

                <nav aria-label="Seções do portfólio" className="hidden items-center gap-4 sm:flex">
                  {[
                    ['sobre', 'sobre'],
                    ['projetos', 'projetos'],
                    ['skills', 'skills'],
                    ['contato', 'contato'],
                  ].map(([href, label]) => (
                    <a
                      key={href}
                      href={`#${href}`}
                      className="text-[11px] uppercase tracking-wider text-crt-dim transition-colors hover:text-crt-fg"
                    >
                      {label}
                    </a>
                  ))}
                </nav>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={camOpen}
                    onClick={() => setCamOpen(true)}
                    className="flex items-center gap-1.5 border border-crt-border px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-crt-accent transition-colors hover:bg-crt-accent hover:text-crt-bg focus:outline-none focus:ring-1 focus:ring-crt-accent"
                  >
                    CAM <span className="h-3 w-px bg-crt-fg" /> [01]
                  </button>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={helpModalOpen}
                    onClick={(event) => {
                      event.stopPropagation();
                      setHelpModalOpen(true);
                    }}
                    className="border border-crt-border px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-crt-dim transition-colors hover:border-crt-fg hover:text-crt-fg focus:outline-none focus:ring-1 focus:ring-crt-fg"
                  >
                    help [?]
                  </button>
                </div>
              </div>
            </header>

            {/* Hero */}
            <section id="inicio" className="mb-16 scroll-mt-20">
              <pre
                aria-hidden="true"
                className="mb-2 hidden overflow-hidden font-mono text-[10px] leading-tight whitespace-pre text-crt-accent/70 sm:block"
              >
                {ASCII_BANNER.join('\n')}
              </pre>
              <pre
                aria-hidden="true"
                className="mb-4 overflow-hidden font-mono text-[7px] leading-tight whitespace-pre text-crt-accent/70 sm:hidden"
              >
                {ASCII_BANNER_COMPACT.join('\n')}
              </pre>
              <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                <div className="max-w-2xl">
                  <div className="mb-2 text-[10px] uppercase tracking-[0.28em] text-crt-dim">
                    front-end developer — {profile.location}
                  </div>
                  <h1 className="text-3xl font-bold uppercase leading-tight tracking-[0.06em] text-crt-accent sm:text-5xl">
                    {profile.name}
                  </h1>
                  <p className="mt-4 text-sm leading-relaxed text-crt-fg sm:text-base">
                    {profile.summary}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <a
                      href="#projetos"
                      className="border border-crt-fg bg-crt-fg px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-crt-bg transition-colors hover:bg-transparent hover:text-crt-fg"
                    >
                      ver projetos
                    </a>
                    <button
                      type="button"
                      onClick={() => runCommand('whoami')}
                      className="border border-crt-border px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-crt-dim transition-colors hover:border-crt-fg hover:text-crt-fg"
                    >
                      cat about.me
                    </button>
                    <button
                      type="button"
                      onClick={() => runCommand('neofetch')}
                      className="border border-crt-border px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-crt-dim transition-colors hover:border-crt-fg hover:text-crt-fg"
                    >
                      system info
                    </button>
                  </div>
                </div>

                <div className="shrink-0 border border-crt-border bg-crt-surface/30 p-4">
                  <pre
                    aria-hidden="true"
                    className="font-mono text-[6px] leading-[1.1] whitespace-pre text-crt-fg/70 sm:text-[8px]"
                  >
                    {ASCII_SIGNATURE.join('\n')}
                  </pre>
                </div>
              </div>
            </section>

            <AsciiDivider />

            {/* Sobre */}
            <section id="sobre" className="mb-16 scroll-mt-20">
              <SectionTitle index="01" title="sobre" command="cat about.me" icon="terminal" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border border-crt-border bg-crt-surface/30 p-4 sm:p-5">
                  <p className="leading-relaxed text-crt-fg">{profile.bio}</p>
                  <p className="mt-3 leading-relaxed text-crt-dim">
                    Trabalho com JavaScript, React e Node.js, construindo interfaces com identidade
                    própria — terminal, ASCII e movimento — sem perder acessibilidade.
                  </p>
                  <pre
                    aria-hidden="true"
                    className="mt-4 hidden overflow-hidden font-mono text-[7px] leading-[1.1] whitespace-pre text-crt-fg/40 sm:block"
                  >
                    {ASCII_DESK.join('\n')}
                  </pre>
                </div>
                <dl className="grid grid-cols-2 gap-px border border-crt-border bg-crt-border">
                  {stats.map(([label, value]) => (
                    <div key={label} className="bg-crt-bg p-4">
                      <dt className="text-[10px] uppercase tracking-wider text-crt-dim">{label}</dt>
                      <dd className="mt-1 text-xl font-bold text-crt-accent">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            <AsciiDivider />

            {/* Projetos */}
            <section id="projetos" className="mb-16 scroll-mt-20">
              <SectionTitle index="02" title="projetos" command="ls projects" icon="rocket" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                  <article
                    key={project.repo}
                    className="group flex min-h-44 flex-col border border-crt-border bg-crt-surface/30 p-4 transition-colors hover:border-crt-fg hover:bg-crt-fg/[0.04]"
                  >
                    <div className="mb-3 flex items-start justify-between gap-2 border-b border-crt-border pb-2">
                      <AsciiIcon
                        name={ICON_BY_LANGUAGE[project.language ?? ''] ?? 'box'}
                        size={11}
                      />
                      <span className="text-[9px] uppercase tracking-wider text-crt-dim">
                        {project.language || 'multi'}
                      </span>
                      {project.updated_at && (
                        <span className="ml-auto text-[9px] uppercase tracking-wider text-crt-dim">
                          {project.updated_at.slice(0, 10)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => runCommand(`open ${project.repo}`)}
                      className="text-left font-bold uppercase tracking-wide text-crt-fg transition-colors hover:text-crt-accent"
                    >
                      <ScrambleText text={project.title} />
                    </button>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-crt-dim">
                      {project.description}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-3 pt-4 text-[10px] uppercase tracking-wider text-crt-dim">
                      {project.stargazers_count !== null && (
                        <span>★ {project.stargazers_count}</span>
                      )}
                      {project.forks_count !== null && <span>⑂ {project.forks_count}</span>}
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-dotted underline-offset-4 hover:text-crt-fg"
                      >
                        github
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <AsciiDivider />

            {/* Skills */}
            <section id="skills" className="mb-16 scroll-mt-20">
              <SectionTitle index="03" title="skills" command="cat skills.sh" icon="gear" />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {skills.map((group) => (
                  <div
                    key={group.category}
                    className="border border-crt-border bg-crt-surface/30 p-4"
                  >
                    <div className="mb-3 flex items-center gap-2 border-b border-crt-border pb-2">
                      <AsciiIcon name={ICON_BY_GROUP[group.category] ?? 'box'} size={13} />
                      <span className="text-[10px] uppercase tracking-[0.22em] text-crt-accent">
                        {group.category}
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {group.items.map((skill) => (
                        <li key={skill.name} className="flex flex-wrap items-baseline gap-x-2">
                          <span aria-hidden="true" className="text-crt-dim">
                            ├──
                          </span>
                          <span className="text-crt-fg">{skill.name}</span>
                          {skill.detail && (
                            <span className="text-[11px] text-crt-dim">— {skill.detail}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <AsciiDivider />

            {/* Contato */}
            <section id="contato" className="mb-16 scroll-mt-20">
              <SectionTitle index="04" title="contato" command="cat contact.txt" icon="mail" />
              <div className="grid gap-3 sm:grid-cols-2">
                {contactItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-wrap items-center gap-3 border border-crt-border bg-crt-surface/30 p-4 sm:gap-3"
                  >
                    <AsciiIcon name={ICON_BY_CONTACT[item.key] ?? 'globe'} size={12} />
                    <span className="font-bold text-crt-accent">{item.label}:</span>
                    <a
                      href={item.href}
                      target={item.key === 'email' ? undefined : '_blank'}
                      rel="noreferrer"
                      className="break-all underline decoration-dotted underline-offset-4 hover:text-crt-accent"
                    >
                      {item.value}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.key, item.value)}
                      className="ml-auto border border-crt-border px-1.5 py-0.5 text-[11px] transition-colors hover:border-crt-fg hover:text-crt-accent"
                    >
                      {copiedKey === item.key ? '[COPIED]' : '[COPY]'}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-crt-border pt-5 text-[10px] uppercase tracking-wider text-crt-dim">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                <AsciiIcon name="robot" className="text-[7px] sm:text-[8px]" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    © {new Date().getFullYear()} {profile.name}
                  </span>
                  <span>github sync: {syncLabel(syncStatus)}</span>
                  <span>projeto autoral — código aberto</span>
                </div>
              </div>
            </footer>
          </div>

          <div className="relative flex items-center terminal-prompt crt-text-glow sticky bottom-[3.4rem] z-20 border-t border-crt-border bg-crt-bg/95 px-4 py-3 backdrop-blur md:bottom-0 sm:px-5">
            <label htmlFor="terminal-input" className="sr-only">
              Entrada de comando do terminal
            </label>
            <span className="mr-2 shrink-0 font-bold text-crt-fg">guest@kauams:~$</span>
            <div className="relative flex-1 min-w-0">
              {/* Espelho visual do input, com o cursor de bloco */}
              <div className="pointer-events-none whitespace-pre-wrap break-all">
                <span>{inputValue}</span>
                <span className="terminal-caret" aria-hidden="true" />
              </div>

              {/* Input real, transparente, por cima do espelho (teclado mobile e leitores de tela) */}
              <input
                id="terminal-input"
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Digite um comando"
                className="absolute inset-0 h-full w-full opacity-0 caret-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {!mudkipDismissed && (
        <MudkipMascot
          visible={mudkipVisible}
          collapsed={hasExecutedCommand}
          onTriggerHelp={() => autoTypeAndRun('help')}
          onDismiss={() => setMudkipDismissed(true)}
        />
      )}

      {/* Atalhos fixos no mobile (< 768px) */}
      {mudkipVisible && (
        <nav
          aria-label="Atalhos rápidos do terminal"
          className="fixed bottom-0 left-0 right-0 z-30 flex md:hidden items-center gap-1.5 overflow-x-auto border-t border-crt-border bg-crt-surface/95 px-2.5 py-2 backdrop-blur-sm"
        >
          {MOBILE_SHORTCUTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                runCommand(item.cmd);
              }}
              className="shrink-0 border border-crt-border bg-crt-bg px-2.5 py-1 text-[11px] font-bold text-crt-fg active:bg-crt-fg active:text-crt-bg"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}

      <CrtCard payload={activeCard} onClose={() => setActiveCard(null)} />
      {activeOutput && (
        <TerminalOutputModal
          title={outputTitle}
          command={activeOutputCommand}
          onClose={closeOutputModal}
        >
          {renderOutput(activeOutput)}
        </TerminalOutputModal>
      )}
      <HelpModal
        open={helpModalOpen}
        repoName={projects[0]?.repo ?? ''}
        onClose={closeHelpModal}
        onRunCommand={runCommand}
      />
      {camOpen && <CamModal onClose={() => setCamOpen(false)} />}
    </main>
  );
}
