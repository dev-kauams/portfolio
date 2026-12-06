import { SKILLS_DATA } from '../data/fallbackProfile';
import type {
  CrtCardPayload,
  GithubBundle,
  SkillGroup,
  TerminalOutputKind,
} from '../types/terminal';

export interface CommandDefinition {
  command: string;
  aliases?: string[];
  usage: string;
  description: string;
}

export const COMMAND_LIST: CommandDefinition[] = [
  {
    command: 'start',
    usage: 'start',
    description: 'Inicializa a interface visual do portfólio.',
  },
  {
    command: 'help',
    aliases: ['man'],
    usage: 'help',
    description: 'Exibe este manual completo de comandos disponíveis.',
  },
  {
    command: 'whoami',
    aliases: ['about'],
    usage: 'whoami',
    description: 'Abre o card CRT com avatar ASCII, bio e perfil de dev-kauams.',
  },
  {
    command: 'ls projects',
    aliases: ['projects'],
    usage: 'ls projects',
    description: 'Lista os repositórios públicos mais recentes do GitHub.',
  },
  {
    command: 'open <repo>',
    usage: 'open <nome-do-repo>',
    description: 'Abre os detalhes de um projeto específico em um CrtCard.',
  },
  {
    command: 'skills',
    aliases: ['stack'],
    usage: 'skills',
    description: 'Exibe habilidades técnicas agrupadas com barras de progresso ASCII.',
  },
  {
    command: 'cat contact.txt',
    aliases: ['contact'],
    usage: 'cat contact.txt',
    description: 'Mostra links sociais e contato com ação rápida de copiar.',
  },
  {
    command: 'neofetch',
    aliases: ['mudkip'],
    usage: 'neofetch',
    description: 'Easter egg: exibe o mascote Mudkip ao lado das specs do sistema.',
  },
  {
    command: 'clear',
    aliases: ['cls'],
    usage: 'clear',
    description: 'Limpa o histórico visível do terminal.',
  },
];

export interface CommandExecutionContext {
  github: GithubBundle;
  skills?: SkillGroup[];
  onOpenCard: (card: CrtCardPayload) => void;
  onClear: () => void;
}

export interface CommandExecutionResult {
  output?: TerminalOutputKind;
  clear?: boolean;
}

export function executeCommand(
  rawInput: string,
  ctx: CommandExecutionContext
): CommandExecutionResult {
  const trimmed = rawInput.trim();
  if (!trimmed) return {};

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const argString = parts.slice(1).join(' ').trim();
  const argLower = argString.toLowerCase();

  if (cmd === 'start') {
    ctx.onClear();
    return {
      clear: true,
    };
  }

  if (cmd === 'clear' || cmd === 'cls') {
    ctx.onClear();
    return { clear: true };
  }

  if (cmd === 'help' || cmd === 'man') {
    return { output: { type: 'help' } };
  }

  if (cmd === 'whoami' || cmd === 'about') {
    ctx.onOpenCard({ type: 'whoami', profile: ctx.github.profile });
    return {
      output: {
        type: 'text',
        tone: 'dim',
        lines: [`[crt-card] Abrindo perfil de @${ctx.github.profile.login}...`],
      },
    };
  }

  if (
    cmd === 'projects' ||
    (cmd === 'ls' && (argLower === 'projects' || argLower === '-la projects'))
  ) {
    return {
      output: {
        type: 'projects',
        repos: ctx.github.repos,
        isFallback: ctx.github.isFallback,
      },
    };
  }

  if (cmd === 'ls') {
    return { output: { type: 'ls-root' } };
  }

  if (cmd === 'open') {
    if (!argString) {
      return {
        output: {
          type: 'text',
          tone: 'error',
          lines: [
            'Uso: open <nome-do-repo>',
            'Dica: execute "ls projects" para listar os repositórios disponíveis.',
          ],
        },
      };
    }

    const match =
      ctx.github.repos.find((r) => r.name.toLowerCase() === argLower) ||
      ctx.github.repos.find((r) => r.name.toLowerCase().includes(argLower));

    if (!match) {
      return {
        output: {
          type: 'text',
          tone: 'error',
          lines: [
            `open: repositório "${argString}" não encontrado.`,
            'Use "ls projects" para ver os nomes exatos ou pressione TAB para autocompletar.',
          ],
        },
      };
    }

    ctx.onOpenCard({ type: 'project', repo: match });
    return {
      output: {
        type: 'text',
        tone: 'dim',
        lines: [`[crt-card] Carregando projeto "${match.name}"...`],
      },
    };
  }

  if (cmd === 'skills' || cmd === 'stack') {
    return {
      output: {
        type: 'skills',
        groups: ctx.skills ?? SKILLS_DATA,
      },
    };
  }

  if (
    cmd === 'contact' ||
    (cmd === 'cat' && (argLower === 'contact.txt' || argLower === 'contact'))
  ) {
    return {
      output: {
        type: 'contact',
        profile: ctx.github.profile,
      },
    };
  }

  if (cmd === 'cat') {
    return {
      output: {
        type: 'text',
        tone: 'error',
        lines: [
          `cat: ${argString || '<arquivo>'}: Arquivo ou diretório inexistente. Tente "cat contact.txt".`,
        ],
      },
    };
  }

  if (cmd === 'neofetch' || cmd === 'mudkip') {
    const resolution =
      typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '1920x1080';

    return {
      output: {
        type: 'neofetch',
        profile: ctx.github.profile,
        resolution,
        reposCount: ctx.github.repos.length,
      },
    };
  }

  return {
    output: {
      type: 'text',
      tone: 'error',
      lines: [
        `bash: ${cmd}: comando não encontrado.`,
        'Digite "help" para consultar o manual de comandos disponíveis.',
      ],
    },
  };
}

/** Autocompletar via TAB para comandos e nomes de repositórios. */
export function autocompleteCommand(input: string, repoNames: string[]): string {
  const trimmedStart = input.trimStart();
  if (!trimmedStart) return input;

  const lower = trimmedStart.toLowerCase();

  if (lower.startsWith('open ')) {
    const partial = lower.slice(5);
    const match = repoNames.find((name) => name.toLowerCase().startsWith(partial));
    return match ? `open ${match}` : input;
  }

  if (lower.startsWith('cat ')) {
    const partial = lower.slice(4);
    if ('contact.txt'.startsWith(partial)) {
      return 'cat contact.txt';
    }
    return input;
  }

  const candidates = [
    'start',
    'help',
    'man',
    'whoami',
    'about',
    'ls projects',
    'projects',
    'open ',
    'skills',
    'stack',
    'cat contact.txt',
    'contact',
    'neofetch',
    'mudkip',
    'clear',
    'cls',
  ];

  const found = candidates.find((candidate) => candidate.startsWith(lower));
  return found ?? input;
}

export function renderAsciiProgressBar(level: number, slots = 10): string {
  const clamped = Math.max(0, Math.min(100, level));
  const filled = Math.round((clamped / 100) * slots);
  return `[${'█'.repeat(filled)}${'░'.repeat(slots - filled)}]`;
}
