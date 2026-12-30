import { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { PartnersData } from '../types';
import {
  readImageFileAsPersistentUrl,
  sanitizeExternalUrl,
} from '../utils/media';
import { CoverSlot } from './MediaSlots';

interface PartnersPageProps {
  data: PartnersData;
  isAdmin: boolean;
  onUpdate: (next: PartnersData) => void;
}

export function PartnersPage({ data, isAdmin, onUpdate }: PartnersPageProps) {
  const [editMode, setEditMode] = useState(false);

  const showEdit = isAdmin && editMode;
  const safeWebsiteUrl = sanitizeExternalUrl(data.clownsProdWebsite);
  const safeDiscordUrl = sanitizeExternalUrl(data.clownsProdDiscord);

  const handleLocalPhoto = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    try {
      const url = await readImageFileAsPersistentUrl(file);
      onUpdate({ ...data, clownsProdPhotoUrl: url });
    } catch {
      onUpdate({ ...data, clownsProdPhotoUrl: URL.createObjectURL(file) });
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">
            Дружеские организации и поддержка проектов
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Сотрудничество и спонсоры
          </h1>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setEditMode((prev) => !prev)}
            aria-pressed={editMode}
            className={`inline-flex min-h-[38px] items-center gap-2 self-start whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:self-auto ${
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

      <div className="mt-10 space-y-8">
        {/* ClownsProd */}
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <CoverSlot
                src={data.clownsProdPhotoUrl}
                alt="Логотип организации ClownsProd"
                placeholderLabel="ClownsProd"
                accent="red"
                aspectClass="aspect-[4/3]"
                fit="contain"
                showHint={isAdmin}
                hintText="Загрузите логотип ClownsProd в режиме редактирования"
              />
              {showEdit && (
                <div className="mt-3 flex flex-col gap-2">
                  <input
                    type="url"
                    value={data.clownsProdPhotoUrl}
                    onChange={(e) =>
                      onUpdate({ ...data, clownsProdPhotoUrl: e.target.value })
                    }
                    placeholder="Ссылка на фото ClownsProd (https://... или ./assets/...)"
                    aria-label="Ссылка на фото организации ClownsProd"
                    className="min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-zinc-200 hover:bg-white/10">
                    <Upload className="h-3.5 w-3.5" />
                    Выбрать фото
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        void handleLocalPhoto(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  ClownsProd
                </h2>
                {showEdit ? (
                  <textarea
                    rows={4}
                    value={data.clownsProdDescription}
                    onChange={(e) =>
                      onUpdate({
                        ...data,
                        clownsProdDescription: e.target.value,
                      })
                    }
                    aria-label="Описание ClownsProd"
                    className="mt-3 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 focus:border-sky-400 focus:outline-none"
                  />
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                    {data.clownsProdDescription}
                  </p>
                )}

                <div className="mt-6 border-t border-white/10 pt-5">
                  <h3 className="text-xs font-semibold text-zinc-400">
                    Участники:
                  </h3>
                  {showEdit ? (
                    <input
                      type="text"
                      value={data.clownsProdMembers.join(', ')}
                      onChange={(e) =>
                        onUpdate({
                          ...data,
                          clownsProdMembers: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      aria-label="Участники ClownsProd через запятую"
                      className="mt-2 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-zinc-100 focus:border-sky-400 focus:outline-none"
                    />
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                      {data.clownsProdMembers.join(' · ')}
                    </p>
                  )}
                </div>
              </div>

              {showEdit ? (
                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cp-website"
                      className="block text-xs text-zinc-400"
                    >
                      Сайт
                    </label>
                    <input
                      id="cp-website"
                      type="url"
                      value={data.clownsProdWebsite}
                      onChange={(e) =>
                        onUpdate({ ...data, clownsProdWebsite: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cp-discord"
                      className="block text-xs text-zinc-400"
                    >
                      Discord сервер
                    </label>
                    <input
                      id="cp-discord"
                      type="url"
                      value={data.clownsProdDiscord}
                      onChange={(e) =>
                        onUpdate({ ...data, clownsProdDiscord: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5">
                  {safeWebsiteUrl && (
                    <a
                      href={safeWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Сайт clwn.org
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {safeDiscordUrl && (
                    <a
                      href={safeDiscordUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Discord сервер
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </article>

        {/* Child Suicide Factory (только текст, без изображений и ссылок) */}
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-white">
            Child Suicide Factory
          </h2>
          {showEdit ? (
            <textarea
              rows={4}
              value={data.childFactoryText}
              onChange={(e) =>
                onUpdate({ ...data, childFactoryText: e.target.value })
              }
              aria-label="Описание Child Suicide Factory"
              className="mt-3 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 focus:border-sky-400 focus:outline-none"
            />
          ) : (
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
              {data.childFactoryText}
            </p>
          )}
        </article>

        {/* Большая плавно переливающаяся красная плашка-предупреждение */}
        <section
          aria-labelledby="do-not-partner-heading"
          className="kmf-warning-banner mt-12 rounded-2xl border p-6 sm:p-9"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-red-400/40 bg-red-950/70 text-red-300">
              <AlertTriangle className="h-8 w-8" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <h2
                id="do-not-partner-heading"
                className="font-display text-xl font-bold tracking-wide text-red-100 sm:text-2xl"
              >
                НЕ СОТРУДНИЧАЕМ С:
              </h2>

              <div className="space-y-3 text-sm leading-relaxed text-red-50/95 sm:text-[15px]">
                <p>
                  - Кайфовый Сервер - бывший сервер друзей, ныне автократичный,
                  недемократический и общественно опасный для посещения! Всем,
                  кто туда зайдёт, не поздоровится.
                </p>
                <p>
                  Особенно опасны следующие личности (предположительно
                  любовники):
                  <br />
                  <strong className="font-semibold text-white">
                    Overseer и Obri
                  </strong>
                </p>
              </div>

              <div className="space-y-1.5 border-t border-red-300/25 pt-4 text-xs leading-relaxed text-red-100/80">
                <p>
                  [ВНИМАНИЕ! Не является проплаченной рекламой от каких-либо
                  компаний вроде ClownsProd и иных коммерческих и некоммерческих
                  организаций, любые совпадения с реальными людьми случайны, а
                  данное заявление на 100% стоит рассматривать как шуточное и
                  несерьёзное!
                </p>
                <p>Также заходите на Clowns и Hopes &amp; Dreams!</p>
                <p>
                  Уведомление ЕРИР: данная шутка не зарегистрирована в
                  Роскомнадзоре.
                </p>
                <p>
                  Реклама. ООО «КлоунсПрод», ИНН 7400005267. erid: 2VtzquCLOWN]
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
