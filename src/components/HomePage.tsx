import { ArrowRight } from 'lucide-react';
import { ProjectSlug, RoutePath } from '../types';
import { BrandLogo } from './BrandLogo';

interface HomePageProps {
  onNavigate: (
    path: RoutePath,
    options?: { newsId?: string; projectSlug?: ProjectSlug }
  ) => void;
  siteLogoUrl?: string;
  isAdmin?: boolean;
  onLogoClick?: () => void;
}

export function HomePage({
  onNavigate,
  siteLogoUrl = '',
  isAdmin = false,
  onLogoClick,
}: HomePageProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-4 pb-20 pt-8 sm:px-6 sm:pt-11 lg:px-8">
      {/* Главный блок с логотипом внутри кругового голубого-красного градиентного свечения */}
      <section className="flex flex-col items-center text-center">
        <div className="relative flex h-[272px] w-[272px] items-center justify-center sm:h-[336px] sm:w-[336px] lg:h-[364px] lg:w-[364px]">
          <div
            aria-hidden="true"
            className="kmf-orbit-glow pointer-events-none absolute -inset-2 rounded-full opacity-60 blur-2xl sm:-inset-3"
          />
          <div
            aria-hidden="true"
            className="kmf-orbit-ring pointer-events-none absolute inset-0 rounded-full p-[3px]"
          >
            <div className="h-full w-full rounded-full bg-[#101217]" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, #232730 0%, #14171d 55%, #0c0d11 100%)',
            }}
          />
          <div className="relative z-10 flex w-full items-center justify-center px-7 sm:px-9">
            {isAdmin && onLogoClick ? (
              <button
                type="button"
                onClick={onLogoClick}
                title="Нажмите, чтобы изменить логотип сайта"
                aria-label="Изменить логотип сайта"
                className="flex w-full items-center justify-center rounded-xl p-2 transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
              >
                <BrandLogo
                  variant="hero"
                  logoUrl={siteLogoUrl}
                  className="w-full"
                />
              </button>
            ) : (
              <BrandLogo
                variant="hero"
                logoUrl={siteLogoUrl}
                className="w-full"
              />
            )}
          </div>
        </div>

        <h1 className="text-balance mt-8 max-w-4xl font-display text-[1.45rem] font-semibold leading-snug tracking-tight text-white sm:text-3xl lg:text-[2.2rem]">
          Hopes &amp; Dreams - творческое объединение, создающее разного рода прикольные вещи
        </h1>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#/projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/projects');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors duration-200 hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            Перейти к проектам
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#/news"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/news');
            }}
            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-medium text-zinc-100 transition-colors duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            Последние новости
          </a>
        </div>
      </section>

      {/* Переходы к основным разделам с обобщёнными и завершёнными описаниями */}
      <section
        aria-label="Разделы сайта"
        className="mt-14 grid grid-cols-1 gap-6 border-t border-white/10 pt-10 md:grid-cols-3"
      >
        <a
          href="#/projects"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/projects');
          }}
          className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-200 hover:border-sky-400/45 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <div>
            <p className="text-xs font-medium text-zinc-400">Творческий архив</p>
            <h2 className="mt-3 font-display text-xl font-semibold text-white">
              Проекты
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Сюжетные истории, видеосериалы, игровые работы и музыкальные каверы,
              собранные в одном каталоге с отдельными страницами.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-sky-300 transition-transform duration-200 group-hover:translate-x-0.5">
            Открыть каталог
            <ArrowRight className="h-4 w-4" />
          </span>
        </a>

        <a
          href="#/news"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/news');
          }}
          className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-200 hover:border-rose-400/45 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <div>
            <p className="text-xs font-medium text-zinc-400">Новостной блог</p>
            <h2 className="mt-3 font-display text-xl font-semibold text-white">
              Последние новости
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Актуальные анонсы, заметки о запусках и обновления по всем
              направлениям объединения с точной датой публикации.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-rose-300 transition-transform duration-200 group-hover:translate-x-0.5">
            Читать новости
            <ArrowRight className="h-4 w-4" />
          </span>
        </a>

        <a
          href="#/members"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/members');
          }}
          className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <div>
            <p className="text-xs font-medium text-zinc-400">Команда объединения</p>
            <h2 className="mt-3 font-display text-xl font-semibold text-white">
              Участники
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Люди, стоящие за проектами и идеями Hopes &amp; Dreams: их профили, роли,
              ссылки на творчество и личные галереи.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-200 transition-transform duration-200 group-hover:translate-x-0.5">
            Смотреть команду
            <ArrowRight className="h-4 w-4" />
          </span>
        </a>
      </section>
    </div>
  );
}
