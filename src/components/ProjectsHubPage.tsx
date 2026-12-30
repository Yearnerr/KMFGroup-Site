import { ArrowRight, Code2, RotateCcw } from 'lucide-react';
import { ProjectSlug, SiteContent } from '../types';

interface ProjectsHubPageProps {
  content: SiteContent;
  isAdmin: boolean;
  hasLocalChanges: boolean;
  onOpenProject: (slug: ProjectSlug) => void;
  onOpenExport: () => void;
  onResetContent: () => void;
}

export function ProjectsHubPage({
  content,
  isAdmin,
  hasLocalChanges,
  onOpenProject,
  onOpenExport,
  onResetContent,
}: ProjectsHubPageProps) {
  const releasedCount = content.centralProblem.episodes.filter(
    (e) => e.status === 'released'
  ).length;
  const plannedCount = content.centralProblem.episodes.filter(
    (e) => e.status === 'planned'
  ).length;

  const cards: Array<{
    slug: ProjectSlug;
    kicker: string;
    title: string;
    description: string;
    actionLabel: string;
    hoverClass: string;
    accentText: string;
    featured?: boolean;
  }> = [
    {
      slug: 'hopes-and-dreams',
      kicker: `01 · Discord-сервер · Основан: ${content.hopesAndDreams.founded}`,
      title: 'Hopes & Dreams',
      description:
        'Домашний сервер объединения и открытое сообщество с отбором от модерации.',
      actionLabel: 'Открыть сервер',
      hoverClass: 'hover:border-indigo-400/50 hover:bg-white/[0.06]',
      accentText: 'text-indigo-300',
      featured: true,
    },
    {
      slug: 'minecrafters',
      kicker: `02 · Переозвученные проекты · ${content.minecrafters.films.length} релиз`,
      title: content.minecrafters.title,
      description: content.minecrafters.description,
      actionLabel: 'Открыть раздел',
      hoverClass: 'hover:border-emerald-400/50 hover:bg-white/[0.06]',
      accentText: 'text-emerald-300',
    },
    {
      slug: 'united-lore',
      kicker: '03 · Главный сюжетный проект',
      title: 'United Lore',
      description:
        'Специальное издание Expanded Edition 1-6 вместе с предысторией United Lore: Prelude, встроенный просмотр PDF и анонс 7-ой части.',
      actionLabel: 'Открыть страницу',
      hoverClass: 'hover:border-sky-400/50 hover:bg-white/[0.06]',
      accentText: 'text-sky-300',
    },
    {
      slug: 'the-central-problem',
      kicker: `04 · Архив KMFDuo · ${releasedCount} вышло · ${plannedCount} в планах`,
      title: 'The Central Problem',
      description:
        'Старый проект объединения со встроенным YouTube-плеером, описаниями серий и планами на будущие выпуски.',
      actionLabel: 'Открыть страницу',
      hoverClass: 'hover:border-rose-400/50 hover:bg-white/[0.06]',
      accentText: 'text-rose-300',
    },
    {
      slug: 'covers',
      kicker: `05 · Музыкальные работы · ${content.covers.length} выпуск`,
      title: 'Каверы на песни',
      description:
        'Отдельный раздел с общедоступными музыкальными каверами, описаниями, титрами и встроенным просмотром видео.',
      actionLabel: 'Открыть каверы',
      hoverClass: 'hover:border-amber-300/45 hover:bg-white/[0.06]',
      accentText: 'text-amber-300',
    },
    {
      slug: 'yearnerr-pvp-2',
      kicker: `06 · Королевская Битва · ${content.yearnerrPvp2.releaseDate}`,
      title: content.yearnerrPvp2.title,
      description:
        'Игра в жанре Королевской Битвы на острове Ареол и геймплейное продолжение United Lore с галереей скриншотов.',
      actionLabel: 'Открыть страницу',
      hoverClass: 'hover:border-white/30 hover:bg-white/[0.06]',
      accentText: 'text-zinc-200',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">
            Каталог отдельных страниц Hopes &amp; Dreams
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Проекты
          </h1>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenExport}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              <Code2 className="h-3.5 w-3.5" />
              Экспорт для GitHub
            </button>

            {hasLocalChanges && (
              <button
                type="button"
                onClick={onResetContent}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Сбросить
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {cards.map((card) => (
          <a
            key={card.slug}
            href={`#/projects/${card.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onOpenProject(card.slug);
            }}
            className={`group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${card.hoverClass} ${
              card.featured ? 'md:col-span-2' : ''
            }`}
          >
            <div>
              <p className="text-xs font-medium text-zinc-400 tabular-nums">
                {card.kicker}
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold text-white">
                {card.title}
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300">
                {card.description}
              </p>
            </div>
            <span
              className={`mt-7 inline-flex items-center gap-1.5 text-sm font-medium transition-transform duration-200 group-hover:translate-x-0.5 ${card.accentText}`}
            >
              {card.actionLabel}
              <ArrowRight className="h-4 w-4" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
