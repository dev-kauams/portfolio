import { AsciiImage } from './AsciiImage';
import { ModalShell } from './ModalShell';
import { AVATAR_FALLBACK_MATRIX } from '../data/asciiFallbacks';
import type { CrtCardPayload } from '../types/terminal';

interface CrtCardProps {
  payload: CrtCardPayload | null;
  onClose: () => void;
}

export function CrtCard({ payload, onClose }: CrtCardProps) {
  if (!payload) return null;

  const title =
    payload.type === 'whoami'
      ? `WHOAMI :: @${payload.profile.login}`
      : `REPO :: ${payload.repo.title}`;

  // A key força a animação de abertura de novo ao trocar de cartão com a janela já aberta.
  const key = payload.type === 'whoami' ? 'whoami' : `repo-${payload.repo.id}`;

  return (
    <ModalShell
      key={key}
      titleId="crt-card-title"
      title={title}
      hint="encerrar o sinal CRT"
      closeLabel="Fechar janela CRT"
      onClose={onClose}
    >
      {/* whoami */}
      {payload.type === 'whoami' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[auto_1fr] items-start">
          <div data-stagger className="flex flex-col items-center gap-2">
            <div className="border border-crt-border bg-crt-bg p-2">
              <AsciiImage
                src={payload.profile.avatar_url}
                cols={38}
                colored={false}
                fallbackMatrix={AVATAR_FALLBACK_MATRIX}
                label={`Avatar ASCII de ${payload.profile.name}`}
                className="text-[6px] sm:text-[7px]"
                animateReveal={true}
              />
            </div>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div data-stagger>
              <div className="text-lg font-bold text-crt-accent crt-text-glow">
                {payload.profile.name}
              </div>
              <div className="text-crt-dim">
                @{payload.profile.login} • {payload.profile.location}
              </div>
            </div>

            <p data-stagger className="leading-relaxed text-crt-fg">
              {payload.profile.bio}
            </p>

            <p
              data-stagger
              className="border-l-2 border-crt-border pl-3 text-crt-dim leading-relaxed"
            >
              {payload.profile.summary}
            </p>

            <div
              data-stagger
              className="grid grid-cols-3 gap-2 border border-crt-border bg-crt-bg/70 p-2.5 text-center text-xs"
            >
              <div>
                <div className="text-crt-accent font-bold text-sm">
                  {payload.profile.public_repos ?? '—'}
                </div>
                <div className="text-crt-dim">repos</div>
              </div>
              <div>
                <div className="text-crt-accent font-bold text-sm">
                  {payload.profile.followers ?? '—'}
                </div>
                <div className="text-crt-dim">followers</div>
              </div>
              <div>
                <div className="text-crt-accent font-bold text-sm">
                  {payload.profile.following ?? '—'}
                </div>
                <div className="text-crt-dim">following</div>
              </div>
            </div>

            <div data-stagger className="flex flex-wrap gap-3 pt-1">
              <a
                href={payload.profile.html_url}
                target="_blank"
                rel="noreferrer"
                className="border border-crt-fg px-3 py-1.5 text-xs font-bold transition-colors hover:bg-crt-fg hover:text-crt-bg"
              >
                [ABRIR GITHUB ↗]
              </a>
              {payload.profile.socials.linkedin && (
                <a
                  href={payload.profile.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-crt-border px-3 py-1.5 text-xs transition-colors hover:border-crt-fg hover:text-crt-accent"
                >
                  [LINKEDIN ↗]
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* detalhes de um repositório */}
      {payload.type === 'project' && (
        <div className="space-y-4 text-xs sm:text-sm">
          <div data-stagger className="flex flex-wrap items-center gap-3 text-xs text-crt-dim">
            <span className="border border-crt-border px-2 py-0.5 text-crt-accent">
              {payload.repo.language || 'Multi-stack'}
            </span>
            {payload.repo.stargazers_count !== null && (
              <span>★ {payload.repo.stargazers_count} stars</span>
            )}
            {payload.repo.forks_count !== null && <span>⑂ {payload.repo.forks_count} forks</span>}
            {payload.repo.updated_at && (
              <span>
                atualizado em {new Date(payload.repo.updated_at).toLocaleDateString('pt-BR')}
              </span>
            )}
          </div>

          <p data-stagger className="leading-relaxed text-crt-fg">
            {payload.repo.description}
          </p>

          {payload.repo.problem && (
            <p
              data-stagger
              className="border-l-2 border-crt-border pl-3 leading-relaxed text-crt-dim"
            >
              {payload.repo.problem}
            </p>
          )}

          {payload.repo.features.length > 0 && (
            <div data-stagger className="space-y-1.5">
              <div className="text-xs uppercase tracking-wider text-crt-dim">Funcionalidades:</div>
              <ul className="space-y-1">
                {payload.repo.features.map((feature) => (
                  <li key={feature} className="flex items-baseline gap-2 text-crt-fg/90">
                    <span aria-hidden="true" className="text-crt-dim">
                      ├──
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {payload.repo.stack.length > 0 && (
            <div data-stagger className="space-y-1.5">
              <div className="text-xs uppercase tracking-wider text-crt-dim">Stack:</div>
              <div className="flex flex-wrap gap-2">
                {payload.repo.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-crt-border bg-crt-bg px-2 py-0.5 text-xs text-crt-fg"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {payload.repo.role && (
            <div data-stagger className="text-xs uppercase tracking-wider text-crt-dim">
              Papel: <span className="text-crt-fg">{payload.repo.role}</span>
            </div>
          )}

          <div data-stagger className="flex flex-wrap gap-3 pt-2 border-t border-crt-border">
            <a
              href={payload.repo.url}
              target="_blank"
              rel="noreferrer"
              className="border border-crt-fg px-3.5 py-1.5 text-xs font-bold transition-colors hover:bg-crt-fg hover:text-crt-bg"
            >
              [CÓDIGO FONTE ↗]
            </a>
            {(payload.repo.demo || payload.repo.homepage) && (
              <a
                href={payload.repo.demo || payload.repo.homepage || payload.repo.url}
                target="_blank"
                rel="noreferrer"
                className="border border-crt-accent px-3.5 py-1.5 text-xs font-bold text-crt-accent transition-colors hover:bg-crt-accent hover:text-crt-bg"
              >
                [ABRIR DEMO ↗]
              </a>
            )}
          </div>
        </div>
      )}
    </ModalShell>
  );
}
