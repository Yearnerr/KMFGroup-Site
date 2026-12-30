import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FileText,
  Maximize2,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { UnitedLoreData } from '../types';
import { sanitizeExternalUrl } from '../utils/media';
import { PdfViewerModal } from './MediaSlots';

interface UnitedLorePageProps {
  data: UnitedLoreData;
  isAdmin: boolean;
  onBack: () => void;
  onUpdate: (next: UnitedLoreData) => void;
}

export function UnitedLorePage({
  data,
  isAdmin,
  onBack,
  onUpdate,
}: UnitedLorePageProps) {
  const [editMode, setEditMode] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  const showEdit = isAdmin && editMode;
  const safePdfUrl = sanitizeExternalUrl(data.expandedPdfUrl);

  const handleLocalPdf = (file: File | undefined) => {
    if (!file) {
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    onUpdate({
      ...data,
      expandedPdfUrl: objectUrl,
      expandedPdfName: file.name || data.expandedPdfName,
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

      {/* Заголовок издания без обложки */}
      <header className="mt-8 border-b border-white/10 pb-8">
        <p className="text-xs font-medium text-sky-300">
          Главный сюжетный проект Hopes &amp; Dreams
        </p>
        <h1 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          United Lore
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
          Самый главный сюжетный проект Hopes &amp; Dreams, который объединяет оригинальных
          персонажей разных людей в единой вселенной.
        </p>
      </header>

      {/* Специальное издание UNITED LORE: EXPANDED EDITION 1-6 */}
      <section aria-labelledby="expanded-edition-heading" className="mt-12">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <p className="text-xs font-medium text-zinc-400">
            Специальное издание · {data.releaseYear}
          </p>
          {showEdit ? (
            <div className="mt-3 space-y-3">
              <div>
                <label
                  htmlFor="ul-edition-title"
                  className="block text-xs text-zinc-400"
                >
                  Название издания
                </label>
                <input
                  id="ul-edition-title"
                  type="text"
                  value={data.editionTitle}
                  onChange={(e) =>
                    onUpdate({ ...data, editionTitle: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 font-display text-base font-semibold text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="ul-tagline"
                  className="block text-xs text-zinc-400"
                >
                  Подзаголовок
                </label>
                <textarea
                  id="ul-tagline"
                  rows={2}
                  value={data.tagline}
                  onChange={(e) =>
                    onUpdate({ ...data, tagline: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-zinc-100 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="ul-intro-note"
                  className="block text-xs text-zinc-400"
                >
                  Примечание под списком
                </label>
                <input
                  id="ul-intro-note"
                  type="text"
                  value={data.introNote}
                  onChange={(e) =>
                    onUpdate({ ...data, introNote: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-zinc-100 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ul-publisher"
                    className="block text-xs text-zinc-400"
                  >
                    Издатель
                  </label>
                  <input
                    id="ul-publisher"
                    type="text"
                    value={data.publisher}
                    onChange={(e) =>
                      onUpdate({ ...data, publisher: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ul-editor"
                    className="block text-xs text-zinc-400"
                  >
                    Главный редактор
                  </label>
                  <input
                    id="ul-editor"
                    type="text"
                    value={data.chiefEditor}
                    onChange={(e) =>
                      onUpdate({ ...data, chiefEditor: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ul-year"
                    className="block text-xs text-zinc-400"
                  >
                    Год выпуска
                  </label>
                  <input
                    id="ul-year"
                    type="text"
                    value={data.releaseYear}
                    onChange={(e) =>
                      onUpdate({ ...data, releaseYear: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              <h2
                id="expanded-edition-heading"
                className="mt-2 font-display text-xl font-semibold text-white sm:text-2xl"
              >
                {data.editionTitle}
              </h2>

              <p className="mt-4 rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                {data.tagline}
              </p>

              <div className="mt-6">
                <h3 className="text-sm font-semibold italic text-white">
                  Что внутри сборника:
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-300">
                  {data.highlights.map((item) => (
                    <li key={item.title} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>
                        <strong className="font-semibold text-white">
                          {item.title}:
                        </strong>{' '}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-5 text-sm text-zinc-300">{data.introNote}</p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <h3 className="text-sm font-semibold text-white">
                  Информация об издании:
                </h3>
                <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-zinc-400">Издатель</dt>
                    <dd className="mt-0.5 font-medium text-white">{data.publisher}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">Главный редактор</dt>
                    <dd className="mt-0.5 font-medium text-sky-300">
                      {data.chiefEditor}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">Год выпуска</dt>
                    <dd className="mt-0.5 font-medium text-white tabular-nums">
                      {data.releaseYear}
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          )}
        </div>

        {/* Единственный PDF-файл со встроенным просмотром прямо на сайте */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-white">
                  {data.expandedPdfName}
                </h3>
                <p className="text-xs text-zinc-400">
                  Единственный PDF-файл издания: PRELUDE и выпуски 1-6
                </p>
              </div>
            </div>

            {safePdfUrl && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPdfModalOpen(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  На весь экран
                </button>
                <a
                  href={safePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Открыть отдельно
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>

          {showEdit && (
            <div className="mt-5 flex flex-col gap-2 border-t border-white/10 pt-4">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={data.expandedPdfUrl}
                  onChange={(e) =>
                    onUpdate({ ...data, expandedPdfUrl: e.target.value })
                  }
                  placeholder="Ссылка на PDF (например ./assets/...pdf или https://...)"
                  aria-label="Ссылка на PDF UNITED LORE EXPANDED EDITION 1-6"
                  className="min-h-[40px] flex-1 rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                />
                <label className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/10">
                  <Upload className="h-3.5 w-3.5" />
                  Выбрать PDF
                  <input
                    type="file"
                    accept="application/pdf"
                    className="sr-only"
                    onChange={(e) => {
                      handleLocalPdf(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={data.expandedPdfName}
                onChange={(e) =>
                  onUpdate({ ...data, expandedPdfName: e.target.value })
                }
                placeholder="Отображаемое имя файла PDF"
                aria-label="Имя файла PDF"
                className="min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          )}

          <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
            {safePdfUrl ? (
              <iframe
                src={safePdfUrl}
                title={data.expandedPdfName}
                className="h-[640px] w-full border-0 sm:h-[740px]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300">
                  <BookOpen className="h-5 w-5" />
                </div>
                <p className="mt-4 text-sm font-semibold text-white">
                  PDF-файл пока не загружен
                </p>
                {isAdmin && !showEdit && (
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="mt-4 rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
                  >
                    Прикрепить PDF
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Состав сборника: PRELUDE перед 1-6, без отдельных PDF-слотов */}
        <div className="mt-10">
          <h3 className="text-xs font-semibold text-zinc-400">
            Состав сборника (в едином файле)
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.items.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 ${
                  item.id === 'prelude'
                    ? 'border-sky-400/35 bg-sky-500/[0.06] sm:col-span-2 lg:col-span-2'
                    : 'border-white/10 bg-white/[0.025]'
                }`}
              >
                <p className="text-xs font-medium text-zinc-400 tabular-nums">
                  {item.label}
                </p>
                <h4 className="mt-1.5 font-display text-sm font-semibold text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Анонсированный 7-й выпуск */}
      <section
        aria-labelledby="united-lore-7-heading"
        className="mt-16 border-t border-white/10 pt-12"
      >
        <div className="rounded-2xl border border-rose-400/25 bg-gradient-to-br from-rose-500/[0.08] via-zinc-900/60 to-sky-500/[0.06] p-6 sm:p-8">
          <p className="text-xs font-medium text-rose-300">
            Анонсировано · В разработке
          </p>
          {showEdit ? (
            <div className="mt-3 space-y-3">
              <input
                type="text"
                value={data.upcomingTitle}
                onChange={(e) =>
                  onUpdate({ ...data, upcomingTitle: e.target.value })
                }
                aria-label="Заголовок анонса United Lore 7"
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 font-display text-lg font-semibold text-white focus:border-sky-400 focus:outline-none"
              />
              <textarea
                rows={4}
                value={data.upcomingParagraphs.join('\n\n')}
                onChange={(e) =>
                  onUpdate({
                    ...data,
                    upcomingParagraphs: e.target.value
                      .split(/\n{2,}/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  })
                }
                aria-label="Описание анонса United Lore 7"
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 focus:border-sky-400 focus:outline-none"
              />
            </div>
          ) : (
            <>
              <h2
                id="united-lore-7-heading"
                className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl"
              >
                {data.upcomingTitle}
              </h2>
              <div className="mt-4 max-w-3xl space-y-3 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                {data.upcomingParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {pdfModalOpen && safePdfUrl && (
        <PdfViewerModal
          title={data.expandedPdfName}
          url={safePdfUrl}
          onClose={() => setPdfModalOpen(false)}
        />
      )}
    </div>
  );
}
