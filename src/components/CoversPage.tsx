import { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Music2,
  Play,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { CoverTrack } from '../types';
import { getYouTubeEmbedUrl, sanitizeExternalUrl } from '../utils/media';

interface CoversPageProps {
  covers: CoverTrack[];
  isAdmin: boolean;
  onBack: () => void;
  onUpdateCovers: (next: CoverTrack[]) => void;
}

export function CoversPage({
  covers,
  isAdmin,
  onBack,
  onUpdateCovers,
}: CoversPageProps) {
  const [editMode, setEditMode] = useState(false);
  const showEdit = isAdmin && editMode;

  const updateTrack = (id: string, patch: Partial<CoverTrack>) => {
    onUpdateCovers(
      covers.map((track) => (track.id === id ? { ...track, ...patch } : track))
    );
  };

  const removeTrack = (id: string) => {
    onUpdateCovers(covers.filter((track) => track.id !== id));
  };

  const addTrack = () => {
    const newTrack: CoverTrack = {
      id: `cover-${Date.now()}`,
      title: 'Новый кавер',
      description: 'Добавьте описание кавера.',
      credits: 'Укажите участников и роли.',
      youtubeUrl: '',
    };
    onUpdateCovers([...covers, newTrack]);
    setEditMode(true);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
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
          <div className="flex flex-wrap items-center gap-2">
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
              {editMode ? 'Готово' : 'Редактировать'}
            </button>

            <button
              type="button"
              onClick={addTrack}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить кавер
            </button>
          </div>
        )}
      </div>

      <header className="mt-8 border-b border-white/10 pb-8">
        <p className="text-xs font-medium text-amber-300">Музыкальное направление</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Каверы на песни
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
          Общедоступные каверы Hopes &amp; Dreams с описанием, титрами и встроенным видео.
        </p>
      </header>

      <div className="mt-10 space-y-10">
        {covers.map((track) => {
          const embedUrl = getYouTubeEmbedUrl(track.youtubeUrl);
          const safeWatchUrl = sanitizeExternalUrl(track.youtubeUrl);
          return (
            <article
              key={track.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="bg-zinc-950 lg:col-span-7">
                  {embedUrl ? (
                    <div className="aspect-video w-full">
                      <iframe
                        key={embedUrl}
                        src={embedUrl}
                        title={`YouTube - ${track.title}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-amber-500/15 via-zinc-900 to-rose-500/10 p-6 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white">
                        <Play className="h-5 w-5 translate-x-[1px]" />
                      </div>
                      <p className="mt-4 text-sm font-semibold text-white">
                        {track.title}
                      </p>
                      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-400">
                        Видео будет добавлено позже.
                      </p>
                      {isAdmin && !showEdit && (
                        <button
                          type="button"
                          onClick={() => setEditMode(true)}
                          className="mt-4 rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
                        >
                          Добавить ссылку YouTube
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between p-6 lg:col-span-5">
                  {showEdit ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-zinc-400">
                          Редактирование кавера
                        </span>
                        <button
                          type="button"
                          onClick={() => removeTrack(track.id)}
                          aria-label={`Удалить кавер ${track.title}`}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 px-2 text-xs text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Удалить
                        </button>
                      </div>
                      <input
                        type="text"
                        value={track.title}
                        onChange={(e) =>
                          updateTrack(track.id, { title: e.target.value })
                        }
                        aria-label="Название кавера"
                        className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm font-semibold text-white focus:border-amber-300 focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={track.description}
                        onChange={(e) =>
                          updateTrack(track.id, { description: e.target.value })
                        }
                        aria-label="Описание кавера"
                        className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs leading-relaxed text-zinc-100 focus:border-amber-300 focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={track.credits}
                        onChange={(e) =>
                          updateTrack(track.id, { credits: e.target.value })
                        }
                        aria-label="Credits кавера"
                        placeholder="Credits"
                        className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs leading-relaxed text-zinc-100 focus:border-amber-300 focus:outline-none"
                      />
                      <input
                        type="url"
                        value={track.youtubeUrl}
                        onChange={(e) =>
                          updateTrack(track.id, { youtubeUrl: e.target.value })
                        }
                        aria-label={`Ссылка YouTube для ${track.title}`}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-amber-300 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                        <Music2 className="h-3.5 w-3.5" />
                        Общедоступный кавер
                      </p>
                      <h2 className="mt-2 font-display text-xl font-semibold text-white">
                        {track.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-200">
                        {track.description}
                      </p>
                      <div className="mt-5 border-t border-white/10 pt-4">
                        <h3 className="text-xs font-semibold text-zinc-400">
                          Credits:
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                          {track.credits}
                        </p>
                      </div>
                    </div>
                  )}

                  {safeWatchUrl && (
                    <div className="mt-6 border-t border-white/10 pt-4">
                      <a
                        href={safeWatchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200"
                      >
                        Смотреть на YouTube
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
