import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Film,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { MediaItem, MinecraftersData, MinecraftersFilm } from '../types';
import {
  readImageFileAsPersistentUrl,
  resolveVideoSource,
  sanitizeExternalUrl,
} from '../utils/media';
import { CoverSlot, ImageLightboxModal, VideoEmbedPlayer } from './MediaSlots';

interface MinecraftersPageProps {
  data: MinecraftersData;
  activeSubSlug: string | null;
  isAdmin: boolean;
  onBackToProjects: () => void;
  onSelectFilm: (subSlug: string | null) => void;
  onUpdate: (next: MinecraftersData) => void;
}

export function MinecraftersPage({
  data,
  activeSubSlug,
  isAdmin,
  onBackToProjects,
  onSelectFilm,
  onUpdate,
}: MinecraftersPageProps) {
  const [editMode, setEditMode] = useState(false);
  const [newMediaType, setNewMediaType] = useState<'image' | 'video'>('image');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaCaption, setNewMediaCaption] = useState('');
  const [lightboxItem, setLightboxItem] = useState<MediaItem | null>(null);

  const showEdit = isAdmin && editMode;

  const activeFilm = activeSubSlug
    ? data.films.find((f) => f.slug === activeSubSlug) ?? null
    : null;

  const updateFilm = (slug: string, patch: Partial<MinecraftersFilm>) => {
    onUpdate({
      ...data,
      films: data.films.map((film) =>
        film.slug === slug ? { ...film, ...patch } : film
      ),
    });
  };

  const handlePosterFile = async (slug: string, file: File | undefined) => {
    if (!file) {
      return;
    }
    try {
      const url = await readImageFileAsPersistentUrl(file);
      updateFilm(slug, { posterUrl: url });
    } catch {
      updateFilm(slug, { posterUrl: URL.createObjectURL(file) });
    }
  };

  const handleVideoFile = (slug: string, file: File | undefined) => {
    if (!file) {
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    updateFilm(slug, { videoUrl: objectUrl });
  };

  const handleAddMediaUrl = (film: MinecraftersFilm, e: React.FormEvent) => {
    e.preventDefault();
    const raw = newMediaUrl.trim();
    if (!raw) {
      return;
    }
    const valid =
      newMediaType === 'video'
        ? Boolean(resolveVideoSource(raw))
        : Boolean(sanitizeExternalUrl(raw));
    if (!valid) {
      return;
    }
    const item: MediaItem = {
      id: `mc-media-${Date.now()}`,
      type: newMediaType,
      url: raw,
      caption: newMediaCaption.trim(),
    };
    updateFilm(film.slug, { media: [...film.media, item] });
    setNewMediaUrl('');
    setNewMediaCaption('');
  };

  const handleAddMediaFile = async (
    film: MinecraftersFilm,
    file: File | undefined
  ) => {
    if (!file) {
      return;
    }
    const isVideo = file.type.startsWith('video/');
    let url = '';
    if (isVideo) {
      url = URL.createObjectURL(file);
    } else {
      try {
        url = await readImageFileAsPersistentUrl(file);
      } catch {
        url = URL.createObjectURL(file);
      }
    }
    const item: MediaItem = {
      id: `mc-media-${Date.now()}`,
      type: isVideo ? 'video' : 'image',
      url,
      caption: newMediaCaption.trim(),
    };
    updateFilm(film.slug, { media: [...film.media, item] });
    setNewMediaCaption('');
  };

  const removeMediaItem = (film: MinecraftersFilm, id: string) => {
    updateFilm(film.slug, {
      media: film.media.filter((item) => item.id !== id),
    });
  };

  // Отдельная страница фильма (например, #/projects/minecrafters/2023)
  if (activeFilm) {
    const resolvedVideo = resolveVideoSource(activeFilm.videoUrl);
    const safeExternalVideoUrl = sanitizeExternalUrl(activeFilm.videoUrl);
    const showVideoSection = Boolean(resolvedVideo) || showEdit;
    const showExtraMediaSection = activeFilm.media.length > 0 || showEdit;

    return (
      <div className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setEditMode(false);
              onSelectFilm(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {data.title}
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
              {editMode ? 'Готово' : 'Редактировать страницу'}
            </button>
          )}
        </div>

        {/* Основная карточка: тот же общий постер 600x900 (2:3) + описание */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="mx-auto w-full max-w-[300px] md:col-span-4 md:mx-0 md:max-w-none">
              <CoverSlot
                src={activeFilm.posterUrl}
                alt={`Постер ${activeFilm.title}`}
                placeholderLabel={activeFilm.title}
                accent="blue"
                aspectClass="aspect-[2/3]"
                fit="cover"
                showHint={isAdmin}
                hintText="Постер 600x900 (общий для карточки и страницы)"
              />
              {showEdit && (
                <div className="mt-3 flex flex-col gap-2">
                  <input
                    type="url"
                    value={activeFilm.posterUrl}
                    onChange={(e) =>
                      updateFilm(activeFilm.slug, { posterUrl: e.target.value })
                    }
                    placeholder="Ссылка на постер 600x900 (https://...)"
                    aria-label="Ссылка на постер 600x900"
                    className="min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-zinc-200 hover:bg-white/10">
                    <Upload className="h-3.5 w-3.5" />
                    Загрузить постер
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        void handlePosterFile(
                          activeFilm.slug,
                          e.target.files?.[0]
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between md:col-span-8">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <Film className="h-3.5 w-3.5" />
                  Переозвучка · Серия {data.title}
                </p>

                {showEdit ? (
                  <div className="mt-3 space-y-3">
                    <input
                      type="text"
                      value={activeFilm.title}
                      onChange={(e) =>
                        updateFilm(activeFilm.slug, { title: e.target.value })
                      }
                      aria-label="Название фильма"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 font-display text-xl font-semibold text-white focus:border-sky-400 focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      value={activeFilm.intro}
                      onChange={(e) =>
                        updateFilm(activeFilm.slug, { intro: e.target.value })
                      }
                      aria-label="Вступительное описание"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                ) : (
                  <>
                    <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                      {activeFilm.title}
                    </h1>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                      {activeFilm.intro}
                    </p>
                  </>
                )}

                {/* История */}
                <div className="mt-7 border-t border-white/10 pt-6">
                  <h2 className="font-display text-lg font-semibold text-white">
                    История
                  </h2>
                  <ul className="mt-4 space-y-3.5">
                    {activeFilm.history.map((entry, idx) => (
                      <li
                        key={`${entry.date}-${idx}`}
                        className="rounded-xl border border-white/10 bg-black/25 px-4 py-3"
                      >
                        {showEdit ? (
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <input
                              type="text"
                              value={entry.date}
                              onChange={(e) => {
                                const nextHistory = [...activeFilm.history];
                                nextHistory[idx] = {
                                  ...entry,
                                  date: e.target.value,
                                };
                                updateFilm(activeFilm.slug, {
                                  history: nextHistory,
                                });
                              }}
                              className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 focus:border-sky-400 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={entry.text}
                              onChange={(e) => {
                                const nextHistory = [...activeFilm.history];
                                nextHistory[idx] = {
                                  ...entry,
                                  text: e.target.value,
                                };
                                updateFilm(activeFilm.slug, {
                                  history: nextHistory,
                                });
                              }}
                              className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-zinc-100 focus:border-sky-400 focus:outline-none sm:col-span-2"
                            />
                          </div>
                        ) : (
                          <>
                            <p className="text-xs font-semibold text-emerald-300 tabular-nums">
                              {entry.date}
                            </p>
                            <p className="mt-1 text-sm text-zinc-200">
                              {entry.text}
                            </p>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Сюжет */}
                <div className="mt-7 border-t border-white/10 pt-6">
                  <h2 className="font-display text-lg font-semibold text-white">
                    Сюжет
                  </h2>
                  {showEdit ? (
                    <textarea
                      rows={5}
                      value={activeFilm.plotParagraphs.join('\n\n')}
                      onChange={(e) =>
                        updateFilm(activeFilm.slug, {
                          plotParagraphs: e.target.value
                            .split(/\n{2,}/)
                            .map((p) => p.trim())
                            .filter(Boolean),
                        })
                      }
                      aria-label="Сюжет фильма"
                      className="mt-3 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 focus:border-sky-400 focus:outline-none"
                    />
                  ) : (
                    <div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                      {activeFilm.plotParagraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* Авторы */}
                <div className="mt-7 border-t border-white/10 pt-5">
                  {showEdit ? (
                    <input
                      type="text"
                      value={activeFilm.credits}
                      onChange={(e) =>
                        updateFilm(activeFilm.slug, { credits: e.target.value })
                      }
                      aria-label="Создатели и роли"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-zinc-100 focus:border-sky-400 focus:outline-none"
                    />
                  ) : (
                    <p className="text-sm font-medium text-zinc-300">
                      {activeFilm.credits}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Проигрыватель фильма (полностью скрыт для посетителей, если ссылка не добавлена) */}
        {showVideoSection && (
          <section aria-labelledby="mc-video-heading" className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="mc-video-heading"
                className="font-display text-xl font-semibold text-white"
              >
                Просмотр
              </h2>
              {safeExternalVideoUrl && !safeExternalVideoUrl.startsWith('blob:') && (
                <a
                  href={safeExternalVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200"
                >
                  Открыть видео отдельно
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {showEdit && (
              <div className="mt-4 space-y-2.5 rounded-xl border border-orange-400/25 bg-white/[0.025] p-4">
                <label
                  htmlFor="mc-video-url"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Ссылка на видео (Google Диск, YouTube или прямой файл)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="mc-video-url"
                    type="url"
                    value={activeFilm.videoUrl}
                    onChange={(e) =>
                      updateFilm(activeFilm.slug, { videoUrl: e.target.value })
                    }
                    placeholder="https://drive.google.com/file/d/.../view"
                    className="min-h-[40px] flex-1 rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                  <label className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/10">
                    <Upload className="h-3.5 w-3.5" />
                    Видеофайл
                    <input
                      type="file"
                      accept="video/*"
                      className="sr-only"
                      onChange={(e) => {
                        handleVideoFile(activeFilm.slug, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {activeFilm.videoUrl && (
                    <button
                      type="button"
                      onClick={() => updateFilm(activeFilm.slug, { videoUrl: '' })}
                      className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Убрать
                    </button>
                  )}
                </div>
                <p className="text-xs text-zinc-400">
                  Для Google Диска откройте доступ к файлу «Все, у кого есть ссылка».
                  Пока поле пустое, плеер скрыт от посетителей сайта.
                </p>
              </div>
            )}

            {resolvedVideo && (
              <div className="mt-4">
                <VideoEmbedPlayer
                  url={activeFilm.videoUrl}
                  title={activeFilm.title}
                />
              </div>
            )}
          </section>
        )}

        {/* Дополнительные материалы (фото и видео; полностью скрыты, если пусто) */}
        {showExtraMediaSection && (
          <section aria-labelledby="mc-media-heading" className="mt-12">
            <h2
              id="mc-media-heading"
              className="font-display text-xl font-semibold text-white"
            >
              Дополнительные материалы
            </h2>

            {showEdit && (
              <form
                onSubmit={(e) => handleAddMediaUrl(activeFilm, e)}
                className="mt-4 flex flex-col gap-2.5 rounded-xl border border-orange-400/25 bg-white/[0.025] p-4 sm:flex-row sm:items-end"
              >
                <div className="sm:w-32">
                  <label
                    htmlFor="mc-media-type"
                    className="block text-xs font-medium text-zinc-400"
                  >
                    Тип
                  </label>
                  <select
                    id="mc-media-type"
                    value={newMediaType}
                    onChange={(e) =>
                      setNewMediaType(
                        e.target.value === 'video' ? 'video' : 'image'
                      )
                    }
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-white/15 bg-black/50 px-2.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                  >
                    <option value="image">Фото</option>
                    <option value="video">Видео</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label
                    htmlFor="mc-media-url"
                    className="block text-xs font-medium text-zinc-400"
                  >
                    {newMediaType === 'video'
                      ? 'Ссылка (Google Диск / YouTube / mp4)'
                      : 'Ссылка на фото'}
                  </label>
                  <input
                    id="mc-media-url"
                    type="url"
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder={
                      newMediaType === 'video'
                        ? 'https://drive.google.com/file/d/.../view'
                        : 'https://... или ./assets/...'
                    }
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div className="sm:w-44">
                  <label
                    htmlFor="mc-media-caption"
                    className="block text-xs font-medium text-zinc-400"
                  >
                    Подпись
                  </label>
                  <input
                    id="mc-media-caption"
                    type="text"
                    value={newMediaCaption}
                    onChange={(e) => setNewMediaCaption(e.target.value)}
                    placeholder="Подпись"
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-white px-3.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Добавить
                  </button>
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/10">
                    <Upload className="h-3.5 w-3.5" />
                    Файл
                    <input
                      type="file"
                      accept="image/*,video/*"
                      className="sr-only"
                      onChange={(e) => {
                        void handleAddMediaFile(
                          activeFilm,
                          e.target.files?.[0]
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </form>
            )}

            {activeFilm.media.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {activeFilm.media.map((item) => {
                  const safeImg =
                    item.type === 'image' ? sanitizeExternalUrl(item.url) : null;
                  if (item.type === 'image' && !safeImg) {
                    return null;
                  }
                  return (
                    <figure
                      key={item.id}
                      className="group overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]"
                    >
                      {item.type === 'video' ? (
                        <VideoEmbedPlayer
                          url={item.url}
                          title={item.caption || activeFilm.title}
                          className="rounded-none border-0"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setLightboxItem(item)}
                          className="block aspect-video w-full overflow-hidden bg-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                          aria-label={item.caption || 'Открыть изображение'}
                        >
                          <img
                            src={safeImg ?? ''}
                            alt={item.caption || activeFilm.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>
                      )}
                      {(item.caption || showEdit) && (
                        <figcaption className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                          <span className="truncate text-xs text-zinc-300">
                            {item.caption || 'Без подписи'}
                          </span>
                          {showEdit && (
                            <button
                              type="button"
                              onClick={() => removeMediaItem(activeFilm, item.id)}
                              aria-label="Удалить материал"
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </figcaption>
                      )}
                    </figure>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {lightboxItem && lightboxItem.type === 'image' && (
          <ImageLightboxModal
            src={lightboxItem.url}
            alt={lightboxItem.caption || activeFilm.title}
            caption={lightboxItem.caption}
            onClose={() => setLightboxItem(null)}
          />
        )}
      </div>
    );
  }

  // Хаб серии Minecrafters с кликабельным постером 600x900 (2:3)
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToProjects}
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
            {editMode ? 'Готово' : 'Редактировать постеры'}
          </button>
        )}
      </div>

      <header className="mt-8 border-b border-white/10 pb-8">
        <p className="text-xs font-medium text-emerald-300">
          Переозвученные проекты Hopes &amp; Dreams
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {data.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
          {data.description}
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.films.map((film) => (
          <div key={film.slug} className="flex flex-col">
            <a
              href={`#/projects/minecrafters/${encodeURIComponent(film.slug)}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectFilm(film.slug);
              }}
              className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition-colors duration-200 hover:border-emerald-400/50 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <CoverSlot
                src={film.posterUrl}
                alt={`Постер ${film.title}`}
                placeholderLabel={film.title}
                accent="blue"
                aspectClass="aspect-[2/3]"
                fit="cover"
                showHint={isAdmin}
                hintText="Постер 600x900"
              />
              <div className="flex items-center justify-between gap-3 px-1 pb-1 pt-4">
                <span className="font-display text-base font-semibold text-white">
                  {film.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-emerald-300 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </a>

            {showEdit && (
              <div className="mt-2.5 flex flex-col gap-2">
                <input
                  type="url"
                  value={film.posterUrl}
                  onChange={(e) =>
                    updateFilm(film.slug, { posterUrl: e.target.value })
                  }
                  placeholder="Ссылка на постер 600x900"
                  aria-label={`Ссылка на постер ${film.title}`}
                  className="min-h-[36px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                />
                <label className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-zinc-200 hover:bg-white/10">
                  <Upload className="h-3.5 w-3.5" />
                  Загрузить постер
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      void handlePosterFile(film.slug, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
