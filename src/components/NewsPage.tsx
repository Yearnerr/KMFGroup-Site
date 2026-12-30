import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { MediaItem, NewsPost } from '../types';
import {
  formatDateRu,
  readImageFileAsPersistentUrl,
  resolveVideoSource,
  sanitizeExternalUrl,
  sortNewsByDateDesc,
} from '../utils/media';
import { ImageLightboxModal, VideoEmbedPlayer } from './MediaSlots';

interface NewsPageProps {
  posts: NewsPost[];
  activeNewsId: string | null;
  isAdmin: boolean;
  onSelectPost: (postId: string | null) => void;
  onAddPost: (post: NewsPost) => void;
  onUpdatePost: (post: NewsPost) => void;
  onDeletePost: (postId: string) => void;
}

export function NewsPage({
  posts,
  activeNewsId,
  isAdmin,
  onSelectPost,
  onAddPost,
  onUpdatePost,
  onDeletePost,
}: NewsPageProps) {
  const [showComposer, setShowComposer] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDate, setDraftDate] = useState('2026-12-30');
  const [draftCategory, setDraftCategory] = useState('Новости');
  const [draftBody, setDraftBody] = useState('');
  const [draftMedia, setDraftMedia] = useState<MediaItem[]>([]);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');
  const [formError, setFormError] = useState('');
  const [lightboxItem, setLightboxItem] = useState<MediaItem | null>(null);

  const sortedPosts = sortNewsByDateDesc(posts);
  const selectedPost = activeNewsId
    ? sortedPosts.find((p) => p.id === activeNewsId) ?? null
    : null;

  const getPostMedia = (post: NewsPost): MediaItem[] => {
    const attached = Array.isArray(post.media) ? post.media : [];
    const safeCover = sanitizeExternalUrl(post.coverUrl);
    if (safeCover && !attached.some((m) => m.url === post.coverUrl)) {
      return [
        {
          id: `legacy-cover-${post.id}`,
          type: 'image',
          url: safeCover,
          caption: post.title,
        },
        ...attached,
      ];
    }
    return attached.filter((item) =>
      item.type === 'video'
        ? Boolean(resolveVideoSource(item.url))
        : Boolean(sanitizeExternalUrl(item.url))
    );
  };

  const resetForm = () => {
    setDraftTitle('');
    setDraftDate('2026-12-30');
    setDraftCategory('Новости');
    setDraftBody('');
    setDraftMedia([]);
    setMediaType('image');
    setMediaUrl('');
    setMediaCaption('');
    setFormError('');
    setEditingPostId(null);
    setShowComposer(false);
  };

  const startEditPost = (post: NewsPost) => {
    setEditingPostId(post.id);
    setDraftTitle(post.title);
    setDraftDate(post.date);
    setDraftCategory(post.category);
    setDraftBody(post.paragraphs.join('\n\n'));
    setDraftMedia(getPostMedia(post));
    setMediaUrl('');
    setMediaCaption('');
    setFormError('');
    setShowComposer(true);
    onSelectPost(null);
  };

  const handleAddDraftMediaUrl = () => {
    const raw = mediaUrl.trim();
    if (!raw) {
      return;
    }
    const isValid =
      mediaType === 'video'
        ? Boolean(resolveVideoSource(raw))
        : Boolean(sanitizeExternalUrl(raw));
    if (!isValid) {
      setFormError(
        mediaType === 'video'
          ? 'Укажите корректную ссылку на видео (Google Диск, YouTube или mp4).'
          : 'Укажите корректную ссылку на изображение.'
      );
      return;
    }
    setFormError('');
    setDraftMedia((prev) => [
      ...prev,
      {
        id: `news-media-${Date.now()}`,
        type: mediaType,
        url: raw,
        caption: mediaCaption.trim(),
      },
    ]);
    setMediaUrl('');
    setMediaCaption('');
  };

  const handleAddDraftMediaFile = async (file: File | undefined) => {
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
    setDraftMedia((prev) => [
      ...prev,
      {
        id: `news-media-${Date.now()}`,
        type: isVideo ? 'video' : 'image',
        url,
        caption: mediaCaption.trim(),
      },
    ]);
    setMediaCaption('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = draftTitle.trim();
    const body = draftBody.trim();
    if (!title || !body || !draftDate) {
      setFormError('Заполните дату, заголовок и текст записи.');
      return;
    }

    const paragraphs = body
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const excerpt =
      paragraphs[0].length > 160
        ? `${paragraphs[0].slice(0, 157)}...`
        : paragraphs[0];

    const normalizedMedia = draftMedia.filter((item) =>
      item.type === 'video'
        ? Boolean(resolveVideoSource(item.url))
        : Boolean(sanitizeExternalUrl(item.url))
    );

    if (editingPostId) {
      const existing = posts.find((p) => p.id === editingPostId);
      const updated: NewsPost = {
        id: editingPostId,
        date: draftDate,
        title,
        excerpt,
        paragraphs,
        category: draftCategory.trim() || 'Новости',
        author: existing?.author || 'Hopes & Dreams',
        coverUrl: '',
        media: normalizedMedia,
      };
      onUpdatePost(updated);
      resetForm();
      onSelectPost(updated.id);
      return;
    }

    const newPost: NewsPost = {
      id: `post-${Date.now()}`,
      date: draftDate,
      title,
      excerpt,
      paragraphs,
      category: draftCategory.trim() || 'Новости',
      author: 'Hopes & Dreams',
      coverUrl: '',
      media: normalizedMedia,
    };

    onAddPost(newPost);
    resetForm();
    onSelectPost(newPost.id);
  };

  if (selectedPost) {
    const postMedia = getPostMedia(selectedPost);

    return (
      <article className="mx-auto w-full max-w-3xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectPost(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Все новости
          </button>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEditPost(selectedPost)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
              >
                <Pencil className="h-3.5 w-3.5" />
                Редактировать
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePost(selectedPost.id);
                  onSelectPost(null);
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Удалить
              </button>
            </div>
          )}
        </div>

        <header className="mt-8 border-b border-white/10 pb-6">
          <p className="text-xs font-medium text-zinc-400 tabular-nums">
            <time dateTime={selectedPost.date}>
              {formatDateRu(selectedPost.date)}
            </time>
            <span aria-hidden="true"> · </span>
            <span>{selectedPost.category}</span>
            <span aria-hidden="true"> · </span>
            <span>{selectedPost.author}</span>
          </p>
          <h1 className="text-balance mt-3 font-display text-2xl font-semibold leading-snug text-white sm:text-3xl">
            {selectedPost.title}
          </h1>
        </header>

        <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-zinc-200">
          {selectedPost.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {/* Медиа рендерятся ТОЛЬКО если они реально прикреплены к записи */}
        {postMedia.length > 0 && (
          <div className="mt-8 space-y-5">
            {postMedia.map((item) => {
              if (item.type === 'video') {
                return (
                  <figure key={item.id} className="space-y-2">
                    <VideoEmbedPlayer
                      url={item.url}
                      title={item.caption || selectedPost.title}
                    />
                    {item.caption && (
                      <figcaption className="text-xs text-zinc-400">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              }
              const safeImg = sanitizeExternalUrl(item.url);
              if (!safeImg) {
                return null;
              }
              return (
                <figure key={item.id} className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="block w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    aria-label={item.caption || 'Открыть изображение'}
                  >
                    <img
                      src={safeImg}
                      alt={item.caption || selectedPost.title}
                      referrerPolicy="no-referrer"
                      className="max-h-[540px] w-full object-contain"
                    />
                  </button>
                  {item.caption && (
                    <figcaption className="text-xs text-zinc-400">
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </div>
        )}

        {lightboxItem && lightboxItem.type === 'image' && (
          <ImageLightboxModal
            src={lightboxItem.url}
            alt={lightboxItem.caption || selectedPost.title}
            caption={lightboxItem.caption}
            onClose={() => setLightboxItem(null)}
          />
        )}
      </article>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">
            Блог с датой публикации до дня
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Новости
          </h1>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              if (showComposer) {
                resetForm();
              } else {
                setShowComposer(true);
              }
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-orange-400/40 bg-orange-500/15 px-4 py-2 text-xs font-semibold text-orange-100 transition-colors hover:bg-orange-500/25 sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            {showComposer ? 'Скрыть форму' : 'Создать новость'}
          </button>
        )}
      </div>

      {isAdmin && showComposer && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-orange-400/30 bg-white/[0.03] p-6"
        >
          <h2 className="text-sm font-semibold text-white">
            {editingPostId ? 'Редактирование новости' : 'Новая новость'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="news-date"
                className="block text-xs font-medium text-zinc-400"
              >
                Дата публикации
              </label>
              <input
                id="news-date"
                type="date"
                value={draftDate}
                onChange={(e) => setDraftDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="news-category"
                className="block text-xs font-medium text-zinc-400"
              >
                Рубрика
              </label>
              <input
                id="news-category"
                type="text"
                value={draftCategory}
                onChange={(e) => setDraftCategory(e.target.value)}
                placeholder="Сайт, United Lore, Видео"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="news-title"
              className="block text-xs font-medium text-zinc-400"
            >
              Заголовок
            </label>
            <input
              id="news-title"
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Короткий заголовок новости"
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="news-body"
              className="block text-xs font-medium text-zinc-400"
            >
              Текст записи
            </label>
            <textarea
              id="news-body"
              rows={5}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              placeholder="Разделяйте абзацы пустой строкой."
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          {/* Необязательное прикрепление фото или видео */}
          <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-4">
            <p className="text-xs font-semibold text-zinc-300">
              Медиа (необязательно)
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Если ничего не прикреплять, новость отобразится только текстом без заглушек.
            </p>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                value={mediaType}
                onChange={(e) =>
                  setMediaType(e.target.value === 'video' ? 'video' : 'image')
                }
                aria-label="Тип вложения"
                className="min-h-[38px] rounded-lg border border-white/15 bg-black/50 px-2.5 text-xs text-white focus:border-sky-400 focus:outline-none sm:w-28"
              >
                <option value="image">Фото</option>
                <option value="video">Видео</option>
              </select>
              <input
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder={
                  mediaType === 'video'
                    ? 'Ссылка Google Диск / YouTube / mp4'
                    : 'Ссылка на изображение (https://...)'
                }
                aria-label="Ссылка на медиа для новости"
                className="min-h-[38px] flex-1 rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
              />
              <input
                type="text"
                value={mediaCaption}
                onChange={(e) => setMediaCaption(e.target.value)}
                placeholder="Подпись"
                aria-label="Подпись к медиа"
                className="min-h-[38px] rounded-lg border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none sm:w-36"
              />
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={handleAddDraftMediaUrl}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-white px-3 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить
                </button>
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-zinc-200 hover:bg-white/10">
                  <Upload className="h-3.5 w-3.5" />
                  Файл
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="sr-only"
                    onChange={(e) => {
                      void handleAddDraftMediaFile(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            {draftMedia.length > 0 && (
              <ul className="mt-3 space-y-2">
                {draftMedia.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 truncate text-zinc-200">
                      <span className="font-semibold text-sky-300">
                        {item.type === 'video' ? 'Видео' : 'Фото'}:
                      </span>{' '}
                      {item.caption || item.url}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftMedia((prev) =>
                          prev.filter((m) => m.id !== item.id)
                        )
                      }
                      aria-label="Удалить вложение"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {formError && (
            <p className="mt-3 text-xs font-medium text-rose-300">{formError}</p>
          )}

          <div className="mt-5 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-orange-400"
            >
              {editingPostId ? 'Применить правки' : 'Опубликовать'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5"
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 divide-y divide-white/10">
        {sortedPosts.map((post) => {
          const postMedia = getPostMedia(post);
          const previewImage = postMedia.find((m) => m.type === 'image');

          return (
            <article key={post.id} className="py-8 first:pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-zinc-400 tabular-nums">
                  <time dateTime={post.date}>{formatDateRu(post.date)}</time>
                  <span aria-hidden="true"> · </span>
                  <span>{post.category}</span>
                </p>

                {isAdmin && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPost(post)}
                      aria-label={`Редактировать новость ${post.title}`}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 px-2 text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
                    >
                      <Pencil className="h-3 w-3" />
                      Изменить
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      aria-label={`Удалить новость ${post.title}`}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 px-2 text-xs text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3 w-3" />
                      Удалить
                    </button>
                  </div>
                )}
              </div>

              <h2 className="mt-2 font-display text-xl font-semibold text-white sm:text-2xl">
                <a
                  href={`#/news/${post.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectPost(post.id);
                  }}
                  className="transition-colors hover:text-sky-300"
                >
                  {post.title}
                </a>
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300">
                {post.excerpt}
              </p>

              {/* Показываем превью ТОЛЬКО если к новости реально прикреплено изображение */}
              {previewImage && (
                <a
                  href={`#/news/${post.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectPost(post.id);
                  }}
                  className="mt-4 block max-w-xl overflow-hidden rounded-xl border border-white/10 bg-zinc-950"
                >
                  <img
                    src={sanitizeExternalUrl(previewImage.url) ?? ''}
                    alt={previewImage.caption || post.title}
                    referrerPolicy="no-referrer"
                    className="max-h-72 w-full object-cover"
                  />
                </a>
              )}

              <a
                href={`#/news/${post.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectPost(post.id);
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sky-300 transition-colors hover:text-sky-200"
              >
                Читать полностью
                <ArrowRight className="h-4 w-4" />
              </a>
            </article>
          );
        })}

        {sortedPosts.length === 0 && (
          <div className="py-12 text-center text-sm text-zinc-400">
            Новостей пока нет.
          </div>
        )}
      </div>
    </div>
  );
}
