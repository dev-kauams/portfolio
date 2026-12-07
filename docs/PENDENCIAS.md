# Pendências de conteúdo e verificação

Registro do que **não** foi publicado por falta de confirmação do autor, e do que
precisa de revisão antes de ir ao ar. Nada aqui é preenchido com suposição.

## 1. Contatos não confirmados

Os campos abaixo foram removidos da interface e do JSON local porque não há
confirmação do autor. Enquanto não forem confirmados, a seção de contato mostra
apenas GitHub e site.

| Dado              | Estado  | Onde entra quando confirmado                    |
| ----------------- | ------- | ----------------------------------------------- |
| E-mail de contato | ausente | `public/data/profile.json` → `socials.email`    |
| LinkedIn          | ausente | `public/data/profile.json` → `socials.linkedin` |
| X / Twitter       | ausente | `public/data/profile.json` → `socials.twitter`  |

Os tipos (`src/types/terminal.ts`) já aceitam os três campos como opcionais; ao
adicioná-los ao JSON, a seção de contato, o comando `contact` e o comando
`socials` passam a exibi-los automaticamente.

## 2. Textos editoriais dos projetos

As descrições em `public/data/projects.json` (campo `description`), os problemas
(`problem`), as funcionalidades (`features`), a stack (`stack`) e o papel do autor
(`role`) foram redigidos a partir do README e da estrutura real de cada repositório
público, conferidos pela API do GitHub.

A curadoria atual tem 6 projetos (o repositório `portfolio-kauams` foi removido:
está vazio no GitHub).

**Ainda precisam de leitura do autor:**

- `pokemon-draft` — o README declara o estado como "especificação inicial / MVP
  planejado" e afirma não comprovar funcionalidades já existentes. A entrada diz
  "especificação de produto e arquitetura" no campo `role`; confirmar se a vitrine
  deve usar a palavra "planejado".
- `frontend_studies` — a trilha está em andamento; confirmar quais módulos estão
  concluídos.
- `noema` — confirmar se o projeto segue ativo.
- `gurus-learn` — confirmar se a interface em HTML/CSS/JS puro é a versão atual
  ou se há um front-end em framework em outro repositório.
- `codecase` — confirmar se o hub de exercícios usa ranking ou apenas a listagem
  com filtros.

## 3. Demonstrações publicadas

O campo `demo` só aparece quando existe URL pública confirmada:

- `portfolio` → https://dev-kauams.github.io/portfolio
- `codecase` → https://codecase-dev.vercel.app
- demais projetos → sem demo publicada; o cartão mostra apenas o código-fonte.

O repositório `dev-kauams` (https://github.com/dev-kauams) tem homepage em
https://dev-kauams.vercel.app, mas é a página pessoal de perfil — não entra na
curadoria de projetos.

## 4. Decisões técnicas registradas

### textmode.js (fase experimental, prioridade P2) — não incorporado

O plano previa testar `textmode.js` para o modo texto alternativo. Decisão:
**não adicionar a dependência**. Motivos:

- o modo texto já existe e funciona: a conversão ASCII é autoral
  (`src/engine/pixelToAscii.ts`), com dithering Floyd–Steinberg, cache em memória
  e fallback estático (`src/data/asciiFallbacks.ts`);
- `textmode.js` introduz um segundo renderizador de texto concorrente, com peso
  de bundle e uma API que conflita com o `AsciiImage` atual;
- o requisito de acessibilidade é melhor servido por marcação semântica + `role="img"`
  - `aria-label` do que por um segundo motor de desenho.

Se a biblioteca for reavaliada, o ponto de entrada é `src/components/AsciiImage.tsx`:
trocar a renderização do `<pre>` por uma matriz vinda de outro conversor, sem
mudar a API do componente.

### GitHub API não é requisito

A API pública do GitHub só **enriquece** a curadoria local (linguagem, stars,
forks, data da última atualização). Seleção, ordem, títulos, descrições e links
vêm de `public/data/*.json`. Sem API — ou com rate limit — a vitrine continua
completa: os campos ausentes simplesmente não são exibidos e o rodapé mostra
`github sync: usando dados locais (sync falhou)`.

### Porcentagens de skills removidas

`SkillItem` passou a ser `{ name, detail? }`. Números de proficiência sem base
verificável foram removidos do JSON e do fallback.

## 5. Verificações feitas

- `npm run typecheck` — passa.
- `npm run build` — passa (`tsc -b && vite build`).
- `npm run format` — executado para normalizar a formatação do código alterado.
- Verificação visual em desktop e mobile: **não executada** (sem navegador
  headless disponível no ambiente). Pendente para validação manual.
- Lighthouse / auditoria de performance: **não executados**.

### Verificações executadas

| Verificação | Resultado |
|---|---|
| `npm run typecheck` | passa |
| `npm run build` (`tsc -b && vite build`) | passa — 305 kB JS (103 kB gzip), 22,9 kB CSS (5,3 kB gzip) |
| `npx prettier --check "src/**/*.{ts,tsx}"` | passa |
| Smoke test do registro de comandos (16 comandos, sugestões e autocomplete) | passa — `help open`, `open <repo>`, `ls projects`, `cat contact.txt`, `neofetch`, `history`, `socials`, `clear`, `start`, comando inexistente com "Did you mean" |
| `vite preview` + requisições HTTP | `/`, `/data/*.json`, `/favicon.svg`, `/robots.txt` respondem 200 |
| Curadoria conferida contra a API do GitHub | 6 repositórios confirmados; `portfolio-kauams` removido (vazio) |

### Pendente de validação manual

- Abrir em desktop e mobile: rolagem da hub, posição do prompt fixo, barra de
  atalhos no mobile, sobreposição do mascote.
- `prefers-reduced-motion` com o SO em "reduzir movimento": sem flicker, sem
  cursor de partículas, sem fundo animado.
- Contraste do cinza `#8a8a8a` sobre `#000000` (WCAG AA) — 5,3:1, passa para
  texto normal.
- Leitor de tela: link de salto, região `aria-live` e foco preso nos modais.
