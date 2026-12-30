import { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { CentralProblemEpisode, SiteContent } from '../types';
import { getYouTubeEmbedUrl, sanitizeExternalUrl } from '../utils/media';

interface CentralProblemPageProps {
  data: SiteContent['centralProblem'];
  isAdmin: boolean;
  onBack: () => void;
  onUpdate: (next: SiteContent['centralProblem']) => void;
}

export function CentralProblemPage({
  data,
  isAdmin,
  onBack,
  onUpdate,
}: CentralProblemPageProps) {
  const [editMode, setEditMode] = useState(false);
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<number>(1);
  const showEdit = isAdmin && editMode;

  const releasedEpisodes = data.episodes.filter((ep) => ep.status === 'released');
  const plannedEpisodes = data.episodes.filter((ep) => ep.status === 'planned');

  const activeEpisode =
    data.episodes.find((ep) => ep.id === selectedEpisodeId) ?? releasedEpisodes[0];
  const activeEmbedUrl = activeEpisode
    ? getYouTubeEmbedUrl(activeEpisode.youtubeUrl)
    : null;
  const activeSafeWatchUrl = activeEpisode
    ? sanitizeExternalUrl(activeEpisode.youtubeUrl)
    : null;

  const updateEpisode = (epId: number, patch: Partial<CentralProblemEpisode>) => {
    onUpdate({
      ...data,
      episodes: data.episodes.map((ep) =>
        ep.id === epId ? { ...ep, ...patch } : ep
      ),
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Все проекты
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setEditMode((prev) => !prev)}
            aria-pressed={editMode}
            className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              editMode
                ? 'border-orange-400/60 bg-orange-500/15 text-orange-200'
                : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {editMode ? 'Готово' : 'Редактировать серии'}
          </button>
        )}
      </div>

      <header className="mt-8 border-b border-white/10 pb-8">
        <p className="text-xs font-medium text-rose-300">
          Архив KMFDuo (раннее название Hopes &amp; Dreams)
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          The Central Problem
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
          {data.description}
        </p>
      </header>

      {/* Встроенный YouTube-плеер + список вышедших серий */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950">
            {activeEmbedUrl ? (
              <div className="aspect-video w-full">
                <iframe
                  key={activeEmbedUrl}
                  src={activeEmbedUrl}
                  title={`YouTube - ${activeEpisode?.title ?? 'The Central Problem'}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-rose-500/15 via-zinc-900 to-sky-500/10 p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white">
                  <Play className="h-5 w-5 translate-x-[1px]" />
                </div>
                <p className="mt-4 text-sm font-semibold text-white">
                  {activeEpisode?.title}
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-400">
                  Видео для этой серии скоро появится.
                </p>
                {isAdmin && !showEdit && (
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="mt-4 rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
                  >
                    Вставить ссылку YouTube
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.025] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-white">
                {activeEpisode?.title}
              </h2>
              {activeSafeWatchUrl && (
                <a
                  href={activeSafeWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200"
                >
                  Смотреть на YouTube
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
              {activeEpisode?.summary || 'Описание серии пока не добавлено.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-5">
          <h2 className="text-xs font-semibold text-zinc-300">
            Вышедшие серии ({releasedEpisodes.length})
          </h2>
          {releasedEpisodes.map((episode) => {
            const selected = activeEpisode?.id === episode.id;
            const hasVideo = Boolean(getYouTubeEmbedUrl(episode.youtubeUrl));
            return (
              <div
                key={episode.id}
                className={`rounded-xl border p-4 transition-colors ${
                  selected
                    ? 'border-rose-400/55 bg-white/[0.06]'
                    : 'border-white/10 bg-white/[0.025] hover:bg-white/[0.045]'
                }`}
              >
                {showEdit ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="tabular-nums">Серия {episode.id}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedEpisodeId(episode.id)}
                        className="text-sky-300 hover:text-sky-200"
                      >
                        Открыть в плеере
                      </button>
                    </div>
                    <input
                      type="text"
                      value={episode.title}
                      onChange={(e) =>
                        updateEpisode(episode.id, { title: e.target.value })
                      }
                      aria-label={`Название серии ${episode.id}`}
                      placeholder="Название серии"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-sm font-medium text-white focus:border-rose-400 focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={episode.summary}
                      onChange={(e) =>
                        updateEpisode(episode.id, { summary: e.target.value })
                      }
                      aria-label={`Описание серии ${episode.id}`}
                      placeholder="Описание серии"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-rose-400 focus:outline-none"
                    />
                    <input
                      type="url"
                      value={episode.youtubeUrl}
                      onChange={(e) => {
                        updateEpisode(episode.id, { youtubeUrl: e.target.value });
                        setSelectedEpisodeId(episode.id);
                      }}
                      aria-label={`Ссылка YouTube для серии ${episode.id}`}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-rose-400 focus:outline-none"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedEpisodeId(episode.id)}
                    className="flex w-full items-start justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        {episode.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        {episode.summary}
                      </p>
                    </div>
                    <span className="mt-0.5 shrink-0 text-xs text-zinc-400">
                      {hasVideo ? 'Видео' : 'Нет ссылки'}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Планируемые серии 5-8 с возможностью добавить описание */}
      <section className="mt-12 border-t border-white/10 pt-8">
        <h2 className="text-xs font-semibold text-zinc-400">
          Планируемые серии ({plannedEpisodes.length})
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plannedEpisodes.map((episode) => (
            <div
              key={episode.id}
              className="rounded-xl border border-dashed border-white/15 bg-white/[0.015] p-4"
            >
              <p className="text-xs text-zinc-500 tabular-nums">
                Серия {episode.id} · Планируется
              </p>
              {showEdit ? (
                <div className="mt-2 space-y-2">
                  <input
                    type="text"
                    value={episode.title}
                    onChange={(e) =>
                      updateEpisode(episode.id, { title: e.target.value })
                    }
                    aria-label={`Название планируемой серии ${episode.id}`}
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={episode.summary}
                    onChange={(e) =>
                      updateEpisode(episode.id, { summary: e.target.value })
                    }
                    aria-label={`Описание планируемой серии ${episode.id}`}
                    placeholder="Описание серии"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              ) : (
                <>
                  <p className="mt-1.5 text-sm font-medium text-zinc-200">
                    {episode.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                    {episode.summary}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
