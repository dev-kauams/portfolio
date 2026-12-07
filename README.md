# dev-kauams-terminal

Portfólio interativo em formato de terminal Linux com estética CRT monocromática:
boot simulado, hub navegável, comandos clicáveis, arte ASCII gerada a partir de
imagens e um mascote (Mudkip) que sugere o `help`.

## Rodando

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + build de produção em dist/
npm run typecheck
npm run format
```

## Comandos do terminal

`start` (reinicia a animação de entrada), `help` / `help <comando>` (`man`),
`whoami` (`about`), `ls projects` (`projects`), `open <repo>`, `skills` (`stack`),
`cat contact.txt` (`contact`), `neofetch` (`mudkip`), `pwd`, `date`, `history`,
`version`, `theme`, `system`, `socials`, `clear` (`cls`).

- `TAB` autocompleta comandos e nomes de repositórios.
- `↑` / `↓` navegam no histórico (persistido em `sessionStorage`).
- Comando desconhecido devolve "Did you mean" com as opções mais próximas.
- Nenhum comando executa código do sistema, `eval` ou scripts do visitante.

O terminal é **uma** forma de acesso ao conteúdo: as seções Sobre, Projetos,
Skills e Contato ficam disponíveis na hub normal, com links de âncora e atalhos
(no mobile, uma barra de atalhos fixos).

## Dados: curadoria local + metadados da API

A seleção, a ordem e todos os textos vêm de `public/data/*.json`. A API pública do
GitHub só **enriquece** os projetos escolhidos (linguagem, stars, forks, última
atualização) e o perfil (avatar, contagens). Sem API, com rate limit ou em modo
privado, a vitrine continua completa e o rodapé mostra o estado da sincronização
(`api`, `cache`, `local` ou `error`).

| Arquivo                     | Conteúdo                                                                    |
| --------------------------- | --------------------------------------------------------------------------- |
| `public/data/profile.json`  | nome, bio, resumo, localização, links                                       |
| `public/data/projects.json` | projetos curados: descrição, problema, funcionalidades, stack, papel, links |
| `public/data/skills.json`   | competências agrupadas por área                                             |

Nenhum número de proficiência, projeto ou link é inventado: o que não tem
confirmação do autor está registrado em [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md).

## Estrutura

```
src/
  App.tsx                  boot -> terminal; busca metadados do GitHub durante o boot
  components/
    Terminal.tsx           prompt, hub, atalhos e renderização de cada tipo de saída
    ModalShell.tsx         janela modal única (animação CRT, ESC, focus trap)
    CrtCard.tsx            modal de perfil (whoami) e de projeto (open)
    TerminalOutputModal.tsx / HelpModal.tsx / CommandRows.tsx
    MudkipMascot.tsx, AsciiImage.tsx, AsciiCursor.tsx, BootLoader.tsx,
    MatrixRain.tsx, ScrambleText.tsx, AsciiIcon.tsx, CamModal.tsx
  engine/
    commandRegistry.ts     lista de comandos, execução, autocomplete e sugestões
    pixelToAscii.ts        imagem -> matriz ASCII (dithering, perfis, cache)
  data/
    fallbackProfile.ts     perfil e skills usados como fallback
    asciiArt.ts            banner, assinatura e divisores ASCII
    asciiFallbacks.ts      desenhos ASCII estáticos (mascote e avatar)
    mudkipAsset.ts         imagem opcional do mascote
  services/
    github.ts              API pública do GitHub com cache em sessionStorage (15 min)
    portfolio.ts           junta curadoria local + metadados da API
    projectFiles.ts        carrega os JSONs de public/data
  styles/crt.css           tokens, overlay CRT, cursor de bloco, scrollbar
```

## Personalização

- **Perfil, projetos e skills:** `public/data/*.json` (fallback em
  `src/data/fallbackProfile.ts`).
- **Imagem do mascote:** `src/assets/mudkip.png` (ou `.webp`/`.jpg`). Sem ela, o
  desenho ASCII de fallback é usado.
- **Cores e efeitos:** variáveis CSS em `src/styles/crt.css`.
- **Favicon:** `public/favicon.svg`.

## Acessibilidade

- `prefers-reduced-motion` remove animações de entrada, flicker, cursor de bloco
  e o cursor ASCII de partículas; o fundo Canvas vira estático.
- Modais prendem o foco, fecham com `ESC` e devolvem o foco ao elemento anterior.
- Link de salto para o prompt, região `aria-live` anuncia o resultado do comando,
  e a arte ASCII decorativa sai da árvore de acessibilidade (`role="presentation"`).
- Conteúdo completo em HTML semântico: a experiência não depende de Canvas, hover
  ou cor.
- Sem áudio automático e sem dependência de WebGL.

## Sobre o desenvolvimento

Projeto desenvolvido com apoio de ferramentas de IA para gerar e revisar código.
Conceito, direção visual e conteúdo são do autor.
