/**
 * Arte ASCII decorativa do portfólio: banner, figura e divisores.
 * Ícones vêm do Lucide (mapeados em AsciiIcon.tsx).
 */

/** Ícone por linguagem de repositório (nomes Lucide). */
export const ICON_BY_LANGUAGE: Record<string, string> = {
  TypeScript: 'code',
  JavaScript: 'code',
  Python: 'terminal',
  HTML: 'code',
  CSS: 'layers',
  Shell: 'terminal',
  Rust: 'gear',
  Go: 'pulse',
};

/** Ícone por categoria de skill (nomes Lucide). */
export const ICON_BY_GROUP: Record<string, string> = {
  Frontend: 'code',
  Backend: 'database',
  Ferramentas: 'gear',
  Infraestrutura: 'cpu',
  Design: 'layers',
  Segurança: 'shield',
};

/** Ícone por canal de contato (nomes Lucide). */
export const ICON_BY_CONTACT: Record<string, string> = {
  github: 'cat',
  linkedin: 'network',
  email: 'mail',
  twitter: 'bird',
  website: 'globe',
};

/** Banner do topo (hero) — versão desktop. */
export const ASCII_BANNER: readonly string[] = [
  '+--------------------------------------------------+',
  '|  K A U A M S   //   TERMINAL PORTFOLIO   //  v1  |',
  '+--------------------------------------------------+',
];

/** Banner do topo — versão compacta para telas estreitas. */
export const ASCII_BANNER_COMPACT: readonly string[] = [
  '+--------------------------+',
  '| KAUAMS // TERMINAL v1    |',
  '+--------------------------+',
];

/** Assinatura ASCII do autor. */
export const ASCII_SIGNATURE: readonly string[] = [
  '  __  __              _    ',
  ' |  \\/  | ___  __ _ (_) __ ',
  ' | |\\/| |/ _ \\/ _` | |/ _ \\',
  ' | |  | |  __/ (_| | | (_) |',
  ' |_|  |_|\\___|\\__,_|_|\\___/ ',
];

/** Figura de apoio na seção "sobre". */
export const ASCII_DESK: readonly string[] = [
  '      .--------.        .--------.        .--------.   ',
  '     /  .----.  \\      /  .----.  \\      /  .----.  \\  ',
  '    |  /      \\  |    |  /      \\  |    |  /      \\  | ',
  '    | |  0 0   | |    | |  0 0   | |    | |  0 0   | | ',
  '    |  \\______/  |    |  \\______/  |    |  \\______/  | ',
  '     \\__________/      \\__________/      \\__________/  ',
  '        .--.             .--.             .--.        ',
  '       /_||_\\           /_||_\\           /_||_\\       ',
];

/** Divisores entre seções. */
export const ASCII_DIVIDER = '--o--o--o------------------------------------------------o--o--o--';

/** Divisor curto (seções internas de modais e cartões). */
export const ASCII_DIVIDER_SHORT = '--o----o----o----o----o--';
