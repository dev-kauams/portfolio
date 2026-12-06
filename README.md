# dev-kauams-terminal

Portfólio interativo em formato de terminal Linux com estética CRT monocromática: boot simulado, comandos clicáveis, arte ASCII gerada a partir de imagens e um mascote (Mudkip) que sugere o `help`.

## Rodando

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build de produção em dist/
npm run typecheck
npm run format
```

## Comandos do terminal

`start`, `help` (alias `man`), `whoami` (`about`), `ls projects` (`projects`), `open <repo>`, `skills` (`stack`), `cat contact.txt` (`contact`), `neofetch` (`mudkip`), `clear` (`cls`).
`TAB` autocompleta comandos e nomes de repositórios; `↑` / `↓` navegam no histórico.

## Estrutura

```
src/
  App.tsx                  boot -> terminal; busca os dados do GitHub durante o boot
  components/
    Terminal.tsx           prompt, hub e renderização de cada tipo de saída
    ModalShell.tsx         janela modal única (animação CRT, ESC, focus trap)
    CrtCard.tsx            modal de perfil (whoami) e de repositório (open)
    TerminalOutputModal.tsx / HelpModal.tsx / CommandRows.tsx
    MudkipMascot.tsx, AsciiImage.tsx, AsciiCursor.tsx, BootLoader.tsx, ScrambleText.tsx
  engine/
    commandRegistry.ts     lista de comandos, execução e autocomplete
    pixelToAscii.ts        imagem -> matriz ASCII via <canvas>
  data/
    fallbackProfile.ts     perfil, repositórios e skills usados como base/fallback
    asciiFallbacks.ts      desenhos ASCII estáticos (mascote e avatar)
    mudkipAsset.ts         imagem opcional do mascote
  services/github.ts       API pública do GitHub com cache em sessionStorage (15 min)
```

## Personalização

- **Dados pessoais, repositórios de fallback e skills:** `src/data/fallbackProfile.ts`. A API do GitHub sobrescreve nome, bio, avatar e repositórios quando responde; `summary` e `socials` vêm sempre deste arquivo.
- **Imagem do mascote:** coloque `src/assets/mudkip.png` (ou `.webp`/`.jpg`). Sem ela, o desenho ASCII de fallback é usado.
- **Cores:** variáveis CSS em `src/styles/crt.css`.

## Acessibilidade

Todas as animações respeitam `prefers-reduced-motion`; os modais prendem o foco e fecham com `ESC`; o cursor ASCII só é ativado em ponteiro fino.

## Sobre o desenvolvimento

Projeto desenvolvido com apoio de ferramentas de IA para gerar e revisar código. Conceito, direção visual e conteúdo são do autor.
