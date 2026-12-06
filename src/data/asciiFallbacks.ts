import { linesToAsciiMatrix } from '../engine/pixelToAscii';
import type { AsciiMatrix } from '../types/terminal';

// Letra do template -> caractere ASCII exibido (D/B/H = corpo, O/Y = guelras, C = barriga, E/W = olhos).
const MUDKIP_CHARS: Record<string, string> = {
  D: '#',
  B: '@',
  H: '%',
  O: '%',
  Y: '*',
  C: '=',
  E: '@',
  W: '+',
};

const MUDKIP_TEMPLATE = [
  '             DD                  ',
  '           DDBBDD                ',
  '          DDHHHBDD               ',
  '         DBHHHHHBDD              ',
  '        DBHHHHHHHBDD             ',
  '      DDBHHHHHHHHHBDD       H    ',
  '    DD BHHWEBBBWEHHBDD    HHB    ',
  '   D  DBHH EE BB EE HHBD  HBBH   ',
  '  Y  DBHHHHHHHHHHHHHHBDOOHBBBH   ',
  ' YOOODBBCCCCCCCCCCCCCCBBDOOHBBBH ',
  '  OOODBBCCCCCCCCCCCCCCBBDOOHBBBH ',
  ' YOOODBBCCCCCCCCCCCCCCBBDOOHBBB  ',
  '   DDBBCCCCCCCCCCCCCCBBBBBBBH    ',
  '    DDBBHHHHHHHHHHHHBBBBBBBH     ',
  '     DDBBHBBBBBBBBBBBBBBBH       ',
  '      DDBBD            DDBBD     ',
  '       DDDD              DDDD     ',
  '      DDHHDD          DDHHDD     ',
];

/** Desenho do Mudkip usado quando src/assets/mudkip.* não existe. */
export const MUDKIP_FALLBACK_MATRIX: AsciiMatrix = linesToAsciiMatrix(
  MUDKIP_TEMPLATE,
  MUDKIP_CHARS
);

const AVATAR_FALLBACK_TEMPLATE = [
  '      ++++++++++++++      ',
  '    ++##############++    ',
  '   +##@@@@@@@@@@@@@@##+   ',
  '  +#@@@::::::::::::@@@#+  ',
  '  +#@@::==========::@@#+  ',
  '  +#@@::==@@==@@==::@@#+  ',
  '  +#@@::==========::@@#+  ',
  '  +#@@@::::====::::@@@#+  ',
  '   +##@@@@@@@@@@@@@@##+   ',
  '    ++#####++++#####++    ',
  '     +##+++####+++##+     ',
  '   ++################++   ',
  '  +####################+  ',
  ' +####++##########++####+ ',
];

/** Avatar usado enquanto a imagem do GitHub não carrega (ou se falhar). */
export const AVATAR_FALLBACK_MATRIX: AsciiMatrix = linesToAsciiMatrix(AVATAR_FALLBACK_TEMPLATE);
