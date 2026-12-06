import { useCallback, useEffect, useState } from 'react';
import { AsciiCursor } from './components/AsciiCursor';
import { BootLoader } from './components/BootLoader';
import { MatrixRain } from './components/MatrixRain';
import { Terminal } from './components/Terminal';
import { FALLBACK_PROFILE, FALLBACK_REPOS } from './data/fallbackProfile';
import { fetchGithubData } from './services/github';
import type { GithubBundle, ProjectFilesData } from './types/terminal';

export function App() {
  const [bootComplete, setBootComplete] = useState(false);
  const [github, setGithub] = useState<GithubBundle>({
    profile: FALLBACK_PROFILE,
    repos: FALLBACK_REPOS,
    isFallback: true,
    cachedAt: 0,
  });
  const [files, setFiles] = useState<ProjectFilesData | null>(null);

  // Busca os dados do GitHub enquanto o BootLoader roda.
  useEffect(() => {
    let active = true;
    fetchGithubData().then((data) => {
      if (active) setGithub(data);
    });
    return () => {
      active = false;
    };
  }, []);

  // BootLoader carrega os arquivos locais em public/data/.
  // Dados ausentes (falha) caem no fallback do App.
  const handleBootComplete = useCallback((data: ProjectFilesData | null) => {
    setFiles(data);
    setBootComplete(true);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-crt-bg text-crt-fg">
      {/* Fundo matrix: colunas de símbolos ASCII descendo atrás do conteúdo. */}
      <MatrixRain />

      {/* Véu: mantém o texto legível sobre o fluxo de símbolos. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] bg-crt-bg/45"
      />

      <div className="relative z-10 h-full w-full">
        {bootComplete ? (
          <Terminal github={github} files={files} />
        ) : (
          <BootLoader onComplete={handleBootComplete} />
        )}
      </div>

      {/* Scanlines e vinheta: overlay global sem captura de ponteiro. */}
      <div className="crt-overlay" aria-hidden="true" />

      <AsciiCursor />
    </div>
  );
}
