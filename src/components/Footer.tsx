import { RoutePath } from '../types';

interface FooterProps {
  onNavigate: (path: RoutePath) => void;
  onOpenGitHubGuide: () => void;
  isAdmin?: boolean;
  onOpenAdminLogin?: () => void;
}

export function Footer({
  onNavigate,
  onOpenGitHubGuide,
  isAdmin = false,
  onOpenAdminLogin,
}: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-black/25">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-zinc-200">Hopes &amp; Dreams</span>
          <span aria-hidden="true">·</span>
          <span>Творческое объединение</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">2026</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href="#/projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/projects');
            }}
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            Проекты
          </a>
          <a
            href="#/news"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/news');
            }}
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            Новости
          </a>
          <a
            href="#/members"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/members');
            }}
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            Участники
          </a>
          {isAdmin ? (
            <button
              type="button"
              onClick={onOpenGitHubGuide}
              className="whitespace-nowrap text-sky-300 transition-colors hover:text-sky-200"
            >
              Как выложить на GitHub Pages
            </button>
          ) : (
            onOpenAdminLogin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="whitespace-nowrap text-zinc-500 transition-colors hover:text-orange-300"
              >
                Я администратор
              </button>
            )
          )}
        </div>
      </div>
    </footer>
  );
}
