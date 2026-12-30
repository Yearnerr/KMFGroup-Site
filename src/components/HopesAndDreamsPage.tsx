import { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { HopesAndDreamsData, StaffMember } from '../types';
import {
  readImageFileAsPersistentUrl,
  sanitizeExternalUrl,
} from '../utils/media';
import { CoverSlot } from './MediaSlots';

interface HopesAndDreamsPageProps {
  data: HopesAndDreamsData;
  isAdmin: boolean;
  onBack: () => void;
  onUpdate: (next: HopesAndDreamsData) => void;
}

export function HopesAndDreamsPage({
  data,
  isAdmin,
  onBack,
  onUpdate,
}: HopesAndDreamsPageProps) {
  const [editMode, setEditMode] = useState(false);

  const showEdit = isAdmin && editMode;
  const safeInviteUrl = sanitizeExternalUrl(data.inviteUrl);

  const handleLocalBanner = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    try {
      const url = await readImageFileAsPersistentUrl(file);
      onUpdate({ ...data, bannerUrl: url });
    } catch {
      onUpdate({ ...data, bannerUrl: URL.createObjectURL(file) });
    }
  };

  const updateStaffMember = (id: string, patch: Partial<StaffMember>) => {
    onUpdate({
      ...data,
      staff: data.staff.map((member) =>
        member.id === id ? { ...member, ...patch } : member
      ),
    });
  };

  const addStaffMember = () => {
    onUpdate({
      ...data,
      staff: [
        ...data.staff,
        {
          id: `staff-${Date.now()}`,
          role: 'Модерация',
          name: 'Новый участник',
        },
      ],
    });
  };

  const removeStaffMember = (id: string) => {
    onUpdate({
      ...data,
      staff: data.staff.filter((member) => member.id !== id),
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

      {/* Баннер сервера */}
      <div className="mt-8">
        <CoverSlot
          src={data.bannerUrl}
          alt={`Баннер Discord-сервера ${data.title}`}
          placeholderLabel="Баннер Hopes & Dreams"
          accent="blue"
          aspectClass="aspect-[21/7]"
          showHint={isAdmin}
          hintText="Загрузите баннер в режиме редактирования"
        />
        {showEdit && (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={data.bannerUrl}
              onChange={(e) => onUpdate({ ...data, bannerUrl: e.target.value })}
              placeholder="Ссылка на баннер (https://... или ./assets/banner.jpg)"
              aria-label="Ссылка на баннер Hopes & Dreams"
              className="min-h-[40px] flex-1 rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-indigo-400 focus:outline-none"
            />
            <label className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-zinc-200 hover:bg-white/10">
              <Upload className="h-3.5 w-3.5" />
              Выбрать баннер
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  void handleLocalBanner(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        )}
      </div>

      {/* Заголовок и приглашение */}
      <header className="mt-8 flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-indigo-300">
            Discord-сервер · Основан: {data.founded}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {data.title}
          </h1>
        </div>

        <div className="shrink-0">
          {showEdit ? (
            <input
              type="url"
              value={data.inviteUrl}
              onChange={(e) => onUpdate({ ...data, inviteUrl: e.target.value })}
              placeholder="https://discord.gg/..."
              aria-label="Ссылка-приглашение на Discord сервер"
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-indigo-400 focus:outline-none sm:w-64"
            />
          ) : safeInviteUrl ? (
            <a
              href={safeInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Перейти на сервер Discord
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </header>

      {/* Описание */}
      <section className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-white">
            О сервере
          </h2>
          {showEdit ? (
            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="hd-founded"
                  className="block text-xs font-medium text-zinc-400"
                >
                  Дата основания
                </label>
                <input
                  id="hd-founded"
                  type="text"
                  value={data.founded}
                  onChange={(e) => onUpdate({ ...data, founded: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="hd-description"
                  className="block text-xs font-medium text-zinc-400"
                >
                  Описание (разделяйте абзацы пустой строкой)
                </label>
                <textarea
                  id="hd-description"
                  rows={7}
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
                  className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 focus:border-indigo-400 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
              {data.descriptionParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          )}
        </div>

        {/* Состав администрации */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-white">
                Нынешняя модерация
              </h2>
              {showEdit && (
                <button
                  type="button"
                  onClick={addStaffMember}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить
                </button>
              )}
            </div>

            <div className="mt-5 divide-y divide-white/10">
              {data.staff.map((member) => (
                <div
                  key={member.id}
                  className="py-3.5 first:pt-0 last:pb-0"
                >
                  {showEdit ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={member.role}
                          onChange={(e) =>
                            updateStaffMember(member.id, { role: e.target.value })
                          }
                          aria-label="Роль"
                          className="flex-1 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-indigo-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeStaffMember(member.id)}
                          aria-label={`Удалить ${member.name}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) =>
                          updateStaffMember(member.id, { name: e.target.value })
                        }
                        aria-label="Имя участника администрации"
                        className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-sm font-medium text-white focus:border-indigo-400 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-zinc-400">{member.role}</p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        {member.name}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
