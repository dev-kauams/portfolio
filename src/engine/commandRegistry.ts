import { SKILLS_DATA } from '../data/fallbackProfile';
import type {
  CrtCardPayload,
  GithubProfile,
  ProjectView,
  SkillGroup,
  SyncStatus,
  TerminalOutputKind,
} from '../types/terminal';

export interface CommandDefinition {
  command: string;
  aliases?: string[];
  usage: string;
  description: string;
  /** Comando sem argumento (usado por `help <comando>` e pelo autocompletar). */
  args?: boolean;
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
    usage: 'help [comando]',
    description: 'Exibe o manual de comandos; com argumento, explica um comando.',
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
    description: 'Lista os projetos selecionados na curadoria local.',
  },
  {
    command: 'open <repo>',
    usage: 'open <nome-do-repo>',
    description: 'Abre os detalhes de um projeto específico em um CrtCard.',
    args: true,
  },
  {
    command: 'skills',
    aliases: ['stack'],
    usage: 'skills',
    description: 'Exibe as competências técnicas agrupadas por área.',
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
    command: 'pwd',
    usage: 'pwd',
    description: 'Exibe o diretório fictício atual do terminal.',
  },
  {
    command: 'date',
    usage: 'date',
    description: 'Exibe data e hora locais do visitante.',
  },
  {
    command: 'history',
    usage: 'history',
    description: 'Lista os comandos executados nesta sessão.',
  },
  {
    command: 'version',
    usage: 'version',
    description: 'Exibe a versão do portfólio.',
  },
  {
    command: 'theme',
    usage: 'theme',
    description: 'Descreve a identidade visual da interface.',
  },
  {
    command: 'system',
    usage: 'system',
    description: 'Exibe informações do ambiente fictício do portfólio.',
  },
  {
    command: 'socials',
    usage: 'socials',
    description: 'Lista as redes profissionais cadastradas.',
  },
  {
    command: 'clear',
    aliases: ['cls'],
    usage: 'clear',
    description: 'Limpa a saída visível do terminal (mantém o histórico).',
  },
];

/** Versão exibida por `version`. */
export const PORTFOLIO_VERSION = '1.1.0';

/** Nome base do comando, sem argumentos: `open <repo>` -> `open`. */
function baseCommand(command: string): string {
  return command.split(' ')[0];
}

/** Nomes de comando sem argumentos, para o autocompletar e o `help <comando>`. */
export const COMMAND_NAMES: string[] = Array.from(
  new Set(COMMAND_LIST.flatMap((item) => [baseCommand(item.command), ...(item.aliases ?? [])]))
);

/**
 * Tokens completáveis: comandos com argumento completam só o nome base
 * (`open`, não `open <repo>`); os demais completam a forma completa (`ls projects`).
 */
export const COMPLETION_TOKENS: string[] = Array.from(
  new Set(
    COMMAND_LIST.flatMap((item) => [
      item.args ? baseCommand(item.command) : item.command,
      ...(item.aliases ?? []),
    ])
  )
);

export interface CommandExecutionContext {
  profile: GithubProfile;
  projects: ProjectView[];
  syncStatus: SyncStatus;
  skills?: SkillGroup[];
  /** Histórico de comandos da sessão (para `history`). */
  history?: string[];
  onOpenCard: (card: CrtCardPayload) => void;
  onClear: () => void;
}

export interface CommandExecutionResult {
  output?: TerminalOutputKind;
  clear?: boolean;
}

/** Distância de Levenshtein entre duas strings. */
function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  let previous = Array.from({ length: cols }, (_, i) => i);

  for (let i = 1; i < rows; i += 1) {
    const current = [i];
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }

  return previous[cols - 1];
}

/** Sugere comandos parecidos com o que o usuário digitou. */
export function suggestCommands(input: string, limit = 3): string[] {
  const target = input.trim().toLowerCase();
  if (!target) return [];

  return COMMAND_NAMES.map((token) => ({ token, distance: levenshtein(target, token) }))
    .filter(({ distance }) => distance <= Math.max(2, Math.floor(target.length / 3)))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ token }) => token);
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
    if (argLower) {
      const target = COMMAND_LIST.find(
        (item) =>
          baseCommand(item.command).toLowerCase() === argLower ||
          item.aliases?.some((alias) => alias.toLowerCase() === argLower)
      );

      if (!target) {
        return {
          output: {
            type: 'text',
            tone: 'error',
            lines: [
              `help: "${argString}" não é um comando conhecido.`,
              ...(suggestCommands(argLower).length
                ? ['Sugestões:', ...suggestCommands(argLower).map((s) => `  ${s}`)]
                : ['Digite "help" para ver todos os comandos.']),
            ],
          },
        };
      }

      const aliases = target.aliases?.length ? ` (alias: ${target.aliases.join(', ')})` : '';
      return {
        output: {
          type: 'text',
          tone: 'accent',
          lines: [`${target.usage}${aliases}`, target.description],
        },
      };
    }

    return { output: { type: 'help' } };
  }

  if (cmd === 'whoami' || cmd === 'about') {
    ctx.onOpenCard({ type: 'whoami', profile: ctx.profile });
    return {
      output: {
        type: 'text',
        tone: 'dim',
        lines: [`[crt-card] Abrindo perfil de @${ctx.profile.login}...`],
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
        repos: ctx.projects,
        status: ctx.syncStatus,
      },
    };
  }

  if (cmd === 'ls') {
    if (argString) {
      return {
        output: {
          type: 'text',
          tone: 'error',
          lines: [`ls: não há diretório "${argString}".`, 'Tente "ls projects".'],
        },
      };
    }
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
      ctx.projects.find((r) => r.repo.toLowerCase() === argLower) ||
      ctx.projects.find((r) => r.repo.toLowerCase().includes(argLower));

    if (!match) {
      const suggestions = ctx.projects
        .filter((r) => r.repo.toLowerCase().includes(argLower.slice(0, 3)))
        .slice(0, 3)
        .map((r) => `  ${r.repo}`);

      return {
        output: {
          type: 'text',
          tone: 'error',
          lines: [
            `open: repositório "${argString}" não encontrado.`,
            ...(suggestions.length ? ['Repositórios próximos:', ...suggestions] : []),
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
        lines: [`[crt-card] Carregando projeto "${match.repo}"...`],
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
        profile: ctx.profile,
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
        profile: ctx.profile,
        resolution,
        reposCount: ctx.projects.length,
      },
    };
  }

  if (cmd === 'pwd') {
    return {
      output: {
        type: 'text',
        tone: 'normal',
        lines: ['/home/guest/kauams'],
      },
    };
  }

  if (cmd === 'date') {
    const now = new Date();
    return {
      output: {
        type: 'text',
        tone: 'normal',
        lines: [now.toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'medium' })],
      },
    };
  }

  if (cmd === 'history') {
    const history = ctx.history ?? [];
    if (history.length === 0) {
      return { output: { type: 'text', tone: 'dim', lines: ['Nenhum comando executado ainda.'] } };
    }
    return {
      output: {
        type: 'text',
        tone: 'normal',
        lines: history.map((entry, index) => `${String(index + 1).padStart(4, ' ')}  ${entry}`),
      },
    };
  }

  if (cmd === 'version') {
    return {
      output: {
        type: 'text',
        tone: 'accent',
        lines: [
          `kauams-terminal v${PORTFOLIO_VERSION}`,
          'front-end estático — React + TypeScript + GSAP',
        ],
      },
    };
  }

  if (cmd === 'theme') {
    return {
      output: {
        type: 'text',
        tone: 'normal',
        lines: [
          'name      : monochrome phosphor',
          'background: #000000',
          'surface   : #0a0a0a',
          'foreground: #ffffff',
          'font      : JetBrains Mono',
          'effects   : scanlines suaves, brilho localizado, fundo ASCII de baixa opacidade',
        ],
      },
    };
  }

  if (cmd === 'system') {
    return {
      output: {
        type: 'text',
        tone: 'normal',
        lines: [
          'host      : kauams-portfolio (ambiente fictício do portfólio)',
          'shell     : kauams-shell',
          'renderer  : ASCII sobre Canvas 2D',
          'motion    : GSAP',
          'data      : curadoria local + metadados da API pública do GitHub',
        ],
      },
    };
  }

  if (cmd === 'socials') {
    const socials = ctx.profile.socials;
    return {
      output: {
        type: 'text',
        tone: 'normal',
        lines: [
          `github  : ${socials.github}`,
          ...(socials.linkedin ? [`linkedin: ${socials.linkedin}`] : []),
          ...(socials.twitter ? [`x       : ${socials.twitter}`] : []),
          ...(socials.website ? [`site    : ${socials.website}`] : []),
          ...(socials.email ? [`email   : ${socials.email}`] : []),
        ],
      },
    };
  }

  const suggestions = suggestCommands(cmd);
  return {
    output: {
      type: 'text',
      tone: 'error',
      lines: [
        `Command not found: ${cmd}`,
        ...(suggestions.length ? ['', 'Did you mean:', ...suggestions.map((s) => `  ${s}`)] : []),
        '',
        'Press TAB to autocomplete.',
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

  if (lower.startsWith('help ')) {
    const partial = lower.slice(5);
    const match = COMMAND_NAMES.find((token) => token.startsWith(partial));
    return match ? `help ${match}` : input;
  }

  const found = COMPLETION_TOKENS.find((candidate) => candidate.startsWith(lower));
  return found ?? input;
}

export function renderAsciiProgressBar(level: number, slots = 10): string {
  const clamped = Math.max(0, Math.min(100, level));
  const filled = Math.round((clamped / 100) * slots);
  return `[${'█'.repeat(filled)}${'░'.repeat(slots - filled)}]`;
}
