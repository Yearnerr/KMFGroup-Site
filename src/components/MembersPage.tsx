import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import { GalleryPhoto, MemberLink, TeamMember } from '../types';
import {
  readImageFileAsPersistentUrl,
  sanitizeExternalUrl,
} from '../utils/media';
import { CoverSlot, ImageLightboxModal } from './MediaSlots';

interface MembersPageProps {
  members: TeamMember[];
  activeMemberSlug: string | null;
  isAdmin: boolean;
  onSelectMember: (slug: string | null) => void;
  onUpdateMembers: (next: TeamMember[]) => void;
}

export function MembersPage({
  members,
  activeMemberSlug,
  isAdmin,
  onSelectMember,
  onUpdateMembers,
}: MembersPageProps) {
  const [editMode, setEditMode] = useState(false);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaCaption, setNewMediaCaption] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const showEdit = isAdmin && editMode;

  const activeMember = activeMemberSlug
    ? members.find((m) => m.slug === activeMemberSlug) ?? null
    : null;

  const updateMember = (id: string, patch: Partial<TeamMember>) => {
    onUpdateMembers(
      members.map((member) =>
        member.id === id ? { ...member, ...patch } : member
      )
    );
  };

  const handleLocalAvatar = async (
    memberId: string,
    file: File | undefined
  ) => {
    if (!file) {
      return;
    }
    try {
      const url = await readImageFileAsPersistentUrl(file);
      updateMember(memberId, { photoUrl: url });
    } catch {
      updateMember(memberId, { photoUrl: URL.createObjectURL(file) });
    }
  };

  const handleAddLink = (member: TeamMember, e: React.FormEvent) => {
    e.preventDefault();
    const label = newLinkLabel.trim();
    const safeUrl = sanitizeExternalUrl(newLinkUrl);
    if (!label || !safeUrl) {
      return;
    }
    const link: MemberLink = {
      id: `link-${Date.now()}`,
      label,
      url: safeUrl,
    };
    updateMember(member.id, { links: [...member.links, link] });
    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const removeLink = (member: TeamMember, linkId: string) => {
    updateMember(member.id, {
      links: member.links.filter((l) => l.id !== linkId),
    });
  };

  const handleAddMediaUrl = (member: TeamMember, e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeExternalUrl(newMediaUrl);
    if (!safeUrl) {
      return;
    }
    const item: GalleryPhoto = {
      id: `mem-media-${Date.now()}`,
      url: safeUrl,
      caption: newMediaCaption.trim(),
    };
    updateMember(member.id, { media: [...member.media, item] });
    setNewMediaUrl('');
    setNewMediaCaption('');
  };

  const handleAddMediaFile = async (
    member: TeamMember,
    file: File | undefined
  ) => {
    if (!file) {
      return;
    }
    let url = '';
    try {
      url = await readImageFileAsPersistentUrl(file);
    } catch {
      url = URL.createObjectURL(file);
    }
    updateMember(member.id, {
      media: [
        ...member.media,
        {
          id: `mem-media-${Date.now()}`,
          url,
          caption: newMediaCaption.trim(),
        },
      ],
    });
    setNewMediaCaption('');
  };

  const removeMedia = (member: TeamMember, mediaId: string) => {
    updateMember(member.id, {
      media: member.media.filter((item) => item.id !== mediaId),
    });
  };

  if (activeMember) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setEditMode(false);
              onSelectMember(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Все участники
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
              {editMode ? 'Готово' : 'Редактировать профиль'}
            </button>
          )}
        </div>

        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <CoverSlot
                src={activeMember.photoUrl}
                alt={`Фото участника ${activeMember.name}`}
                placeholderLabel={activeMember.name}
                accent="neutral"
                aspectClass="aspect-square"
                fit="cover"
                showHint={isAdmin}
                hintText="Квадратное фото 1:1 (в режиме редактирования)"
              />
              {showEdit && (
                <div className="mt-3 flex flex-col gap-2">
                  <input
                    type="url"
                    value={activeMember.photoUrl}
                    onChange={(e) =>
                      updateMember(activeMember.id, { photoUrl: e.target.value })
                    }
                    placeholder="Ссылка на фото (https://... или ./assets/...)"
                    aria-label="Ссылка на фото участника"
                    className="min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-zinc-200 hover:bg-white/10">
                    <Upload className="h-3.5 w-3.5" />
                    Выбрать фото 1:1
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        void handleLocalAvatar(
                          activeMember.id,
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
                <p className="text-xs font-medium text-zinc-400">
                  Участник Hopes &amp; Dreams
                </p>
                {showEdit ? (
                  <div className="mt-2 space-y-3">
                    <div>
                      <label
                        htmlFor="member-name"
                        className="block text-xs text-zinc-400"
                      >
                        Имя
                      </label>
                      <input
                        id="member-name"
                        type="text"
                        value={activeMember.name}
                        onChange={(e) =>
                          updateMember(activeMember.id, { name: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 font-display text-lg font-semibold text-white focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="member-short-info"
                        className="block text-xs text-zinc-400"
                      >
                        Краткое описание (для карточки)
                      </label>
                      <textarea
                        id="member-short-info"
                        rows={2}
                        value={activeMember.shortInfo}
                        onChange={(e) =>
                          updateMember(activeMember.id, {
                            shortInfo: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-zinc-100 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="member-bio"
                        className="block text-xs text-zinc-400"
                      >
                        Подробное описание на личной странице
                      </label>
                      <textarea
                        id="member-bio"
                        rows={5}
                        value={activeMember.fullBio}
                        onChange={(e) =>
                          updateMember(activeMember.id, {
                            fullBio: e.target.value,
                          })
                        }
                        placeholder="Расскажите подробнее об участнике, его проектах и увлечениях."
                        className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                      {activeMember.name}
                    </h1>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                      {activeMember.shortInfo}
                    </p>
                    {activeMember.fullBio.trim() && (
                      <div className="mt-4 whitespace-pre-line border-t border-white/10 pt-4 text-sm leading-relaxed text-zinc-300">
                        {activeMember.fullBio}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Ссылки участника */}
              {(activeMember.links.length > 0 || showEdit) && (
                <div className="mt-6 border-t border-white/10 pt-5">
                  <h2 className="text-xs font-semibold text-zinc-400">
                    Ссылки
                  </h2>
                  {activeMember.links.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {activeMember.links.map((link) => {
                        const safeUrl = sanitizeExternalUrl(link.url);
                        if (!safeUrl && !showEdit) {
                          return null;
                        }
                        return (
                          <div
                            key={link.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5"
                          >
                            <a
                              href={safeUrl ?? '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:text-sky-300"
                            >
                              {link.label}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                            {showEdit && (
                              <button
                                type="button"
                                onClick={() => removeLink(activeMember, link.id)}
                                aria-label={`Удалить ссылку ${link.label}`}
                                className="inline-flex h-8 w-8 items-center justify-center border-l border-white/10 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {showEdit && (
                    <form
                      onSubmit={(e) => handleAddLink(activeMember, e)}
                      className="mt-3 flex flex-col gap-2 sm:flex-row"
                    >
                      <input
                        type="text"
                        value={newLinkLabel}
                        onChange={(e) => setNewLinkLabel(e.target.value)}
                        placeholder="Название (YouTube, Telegram...)"
                        aria-label="Название ссылки"
                        className="min-h-[38px] rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none sm:w-44"
                      />
                      <input
                        type="url"
                        value={newLinkUrl}
                        onChange={(e) => setNewLinkUrl(e.target.value)}
                        placeholder="https://..."
                        aria-label="URL ссылки"
                        className="min-h-[38px] flex-1 rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1 rounded-lg bg-white px-3.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Добавить
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Медиа участника */}
        {(activeMember.media.length > 0 || showEdit) && (
          <section aria-labelledby="member-media-heading" className="mt-12">
            <h2
              id="member-media-heading"
              className="font-display text-xl font-semibold text-white"
            >
              Медиа и работы
            </h2>

            {showEdit && (
              <form
                onSubmit={(e) => handleAddMediaUrl(activeMember, e)}
                className="mt-4 flex flex-col gap-2.5 rounded-xl border border-orange-400/25 bg-white/[0.025] p-4 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <label
                    htmlFor="member-media-url"
                    className="block text-xs font-medium text-zinc-400"
                  >
                    Ссылка на изображение
                  </label>
                  <input
                    id="member-media-url"
                    type="url"
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    placeholder="https://... или ./assets/..."
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div className="sm:w-48">
                  <label
                    htmlFor="member-media-caption"
                    className="block text-xs font-medium text-zinc-400"
                  >
                    Подпись
                  </label>
                  <input
                    id="member-media-caption"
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
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        void handleAddMediaFile(
                          activeMember,
                          e.target.files?.[0]
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </form>
            )}

            {activeMember.media.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {activeMember.media.map((item) => {
                  const safeUrl = sanitizeExternalUrl(item.url);
                  if (!safeUrl) {
                    return null;
                  }
                  return (
                    <figure
                      key={item.id}
                      className="group overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxPhoto(item)}
                        className="block aspect-square w-full overflow-hidden bg-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                        aria-label={item.caption || 'Открыть изображение'}
                      >
                        <img
                          src={safeUrl}
                          alt={item.caption || activeMember.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>
                      {(item.caption || showEdit) && (
                        <figcaption className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                          <span className="truncate text-xs text-zinc-300">
                            {item.caption || 'Без подписи'}
                          </span>
                          {showEdit && (
                            <button
                              type="button"
                              onClick={() => removeMedia(activeMember, item.id)}
                              aria-label="Удалить изображение"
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

        {lightboxPhoto && (
          <ImageLightboxModal
            src={lightboxPhoto.url}
            alt={lightboxPhoto.caption || activeMember.name}
            caption={lightboxPhoto.caption}
            onClose={() => setLightboxPhoto(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-medium text-zinc-400">
          Команда творческого объединения
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Участники
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {members.map((member) => (
          <a
            key={member.id}
            href={`#/members/${encodeURIComponent(member.slug)}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectMember(member.slug);
            }}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-200 hover:border-sky-400/45 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <div className="p-4 pb-0">
              <CoverSlot
                src={member.photoUrl}
                alt={`Фото участника ${member.name}`}
                placeholderLabel="Фото 1:1"
                accent="neutral"
                aspectClass="aspect-square"
                fit="cover"
                showHint={isAdmin}
                hintText="Откройте профиль для загрузки"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h2 className="font-display text-base font-semibold leading-snug text-white">
                  {member.name}
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
                  {member.shortInfo}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 transition-transform duration-200 group-hover:translate-x-0.5">
                Открыть профиль
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
