import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { GalleryPhoto, YearnerrProject } from '../types';
import {
  readImageFileAsPersistentUrl,
  sanitizeExternalUrl,
} from '../utils/media';
import { CoverSlot, ImageLightboxModal } from './MediaSlots';

interface YearnerrPageProps {
  data: YearnerrProject;
  isAdmin: boolean;
  onBack: () => void;
  onUpdate: (next: YearnerrProject) => void;
}

export function YearnerrPage({
  data,
  isAdmin,
  onBack,
  onUpdate,
}: YearnerrPageProps) {
  const [editMode, setEditMode] = useState(false);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const showEdit = isAdmin && editMode;

  const handleLocalLogo = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    try {
      const url = await readImageFileAsPersistentUrl(file);
      onUpdate({ ...data, logoUrl: url });
    } catch {
      onUpdate({ ...data, logoUrl: URL.createObjectURL(file) });
    }
  };

  const handleAddGalleryByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeExternalUrl(newPhotoUrl);
    if (!safeUrl) {
      return;
    }
    const nextPhoto: GalleryPhoto = {
      id: `yp-photo-${Date.now()}`,
      url: safeUrl,
      caption: newPhotoCaption.trim(),
    };
    onUpdate({
      ...data,
      gallery: [...data.gallery, nextPhoto],
    });
    setNewPhotoUrl('');
    setNewPhotoCaption('');
  };

  const handleAddGalleryFile = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    let url = '';
    try {
      url = await readImageFileAsPersistentUrl(file);
    } catch {
      url = URL.createObjectURL(file);
    }
    onUpdate({
      ...data,
      gallery: [
        ...data.gallery,
        {
          id: `yp-photo-${Date.now()}`,
          url,
          caption: newPhotoCaption.trim(),
        },
      ],
    });
    setNewPhotoCaption('');
  };

  const removePhoto = (id: string) => {
    onUpdate({
      ...data,
      gallery: data.gallery.filter((p) => p.id !== id),
    });
  };

  const updatePhotoCaption = (id: string, caption: string) => {
    onUpdate({
      ...data,
      gallery: data.gallery.map((p) => (p.id === id ? { ...p, caption } : p)),
    });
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
        )}
      </div>

      {/* Карточка проекта с логотипом (object-contain) и описанием */}
      <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CoverSlot
              src={data.logoUrl}
              alt={`Логотип ${data.title}`}
              placeholderLabel="Логотип Yearnerr PVP 2"
              accent="blue"
              aspectClass="aspect-[4/3]"
              fit="contain"
              showHint={isAdmin}
              hintText="Загрузите логотип в режиме редактирования"
            />
            {showEdit && (
              <div className="mt-3 flex flex-col gap-2">
                <input
                  type="url"
                  value={data.logoUrl}
                  onChange={(e) => onUpdate({ ...data, logoUrl: e.target.value })}
                  placeholder="Ссылка на логотип (https://... или ./assets/...)"
                  aria-label="Ссылка на логотип Yearnerr PVP 2"
                  className="min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                />
                <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-zinc-200 hover:bg-white/10">
                  <Upload className="h-3.5 w-3.5" />
                  Выбрать логотип
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      void handleLocalLogo(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-sky-300">
                Королевская Битва · United Lore
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {data.title}
              </h1>

              {showEdit ? (
                <textarea
                  rows={4}
                  value={data.descriptionParagraphs.join('\n\n')}
                  onChange={(e) =>
                    onUpdate({
                      ...data,
                      descriptionParagraphs: e.target.value
                        .split(/\n{2,}/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    })
                  }
                  aria-label="Описание Yearnerr PVP 2"
                  className="mt-4 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 focus:border-sky-400 focus:outline-none"
                />
              ) : (
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                  {data.descriptionParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              )}
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300">
                  <Calendar className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <dt className="text-xs text-zinc-400">Дата выхода</dt>
                  {showEdit ? (
                    <input
                      type="text"
                      value={data.releaseDate}
                      onChange={(e) =>
                        onUpdate({ ...data, releaseDate: e.target.value })
                      }
                      aria-label="Дата выхода"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-sm text-white focus:border-sky-400 focus:outline-none"
                    />
                  ) : (
                    <dd className="mt-0.5 text-sm font-semibold text-white">
                      {data.releaseDate}
                    </dd>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300">
                  <User className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <dt className="text-xs text-zinc-400">Разработчик</dt>
                  {showEdit ? (
                    <input
                      type="text"
                      value={data.developer}
                      onChange={(e) =>
                        onUpdate({ ...data, developer: e.target.value })
                      }
                      aria-label="Разработчик"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-sm text-white focus:border-sky-400 focus:outline-none"
                    />
                  ) : (
                    <dd className="mt-0.5 text-sm font-semibold text-white">
                      {data.developer}
                    </dd>
                  )}
                </div>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Небольшая галерея фотографий */}
      <section aria-labelledby="yp-gallery-heading" className="mt-12">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="yp-gallery-heading"
            className="font-display text-xl font-semibold text-white"
          >
            Галерея
          </h2>
          {data.gallery.length > 0 && (
            <span className="text-xs text-zinc-400 tabular-nums">
              {data.gallery.length} фото
            </span>
          )}
        </div>

        {showEdit && (
          <form
            onSubmit={handleAddGalleryByUrl}
            className="mt-4 flex flex-col gap-2.5 rounded-xl border border-orange-400/25 bg-white/[0.025] p-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="yp-gallery-url"
                className="block text-xs font-medium text-zinc-400"
              >
                Ссылка на изображение
              </label>
              <input
                id="yp-gallery-url"
                type="url"
                value={newPhotoUrl}
                onChange={(e) => setNewPhotoUrl(e.target.value)}
                placeholder="https://... или ./assets/..."
                className="mt-1 min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div className="sm:w-52">
              <label
                htmlFor="yp-gallery-caption"
                className="block text-xs font-medium text-zinc-400"
              >
                Подпись (необязательно)
              </label>
              <input
                id="yp-gallery-caption"
                type="text"
                value={newPhotoCaption}
                onChange={(e) => setNewPhotoCaption(e.target.value)}
                placeholder="Скриншот острова"
                className="mt-1 min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-3.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Добавить
              </button>
              <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/10">
                <Upload className="h-3.5 w-3.5" />
                Файл
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    void handleAddGalleryFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </form>
        )}

        {data.gallery.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.gallery.map((photo) => {
              const safeUrl = sanitizeExternalUrl(photo.url);
              if (!safeUrl) {
                return null;
              }
              return (
                <figure
                  key={photo.id}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className="block aspect-[16/10] w-full overflow-hidden bg-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    aria-label={photo.caption || 'Открыть фото в полном размере'}
                  >
                    <img
                      src={safeUrl}
                      alt={photo.caption || 'Скриншот Yearnerr PVP 2'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                  {(photo.caption || showEdit) && (
                    <figcaption className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                      {showEdit ? (
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            updatePhotoCaption(photo.id, e.target.value)
                          }
                          placeholder="Подпись к фото"
                          aria-label="Подпись к фото"
                          className="min-w-0 flex-1 rounded border border-white/15 bg-black/40 px-2 py-1 text-xs text-white focus:border-sky-400 focus:outline-none"
                        />
                      ) : (
                        <span className="truncate text-xs text-zinc-300">
                          {photo.caption}
                        </span>
                      )}
                      {showEdit && (
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          aria-label="Удалить фото из галереи"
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
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-12 text-center">
            <p className="text-sm text-zinc-400">
              Фотографии в галерее появятся позже.
            </p>
          </div>
        )}
      </section>

      {lightboxPhoto && (
        <ImageLightboxModal
          src={lightboxPhoto.url}
          alt={lightboxPhoto.caption || 'Скриншот Yearnerr PVP 2'}
          caption={lightboxPhoto.caption}
          onClose={() => setLightboxPhoto(null)}
        />
      )}
    </div>
  );
}
