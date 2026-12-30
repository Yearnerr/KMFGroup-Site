import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { NewsPost } from '../types';
import { formatDateRu, sortNewsByDateDesc } from '../utils/media';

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
  const [formError, setFormError] = useState('');

  const sortedPosts = sortNewsByDateDesc(posts);
  const selectedPost = activeNewsId
    ? sortedPosts.find((p) => p.id === activeNewsId) ?? null
    : null;

  const resetForm = () => {
    setDraftTitle('');
    setDraftDate('2026-12-30');
    setDraftCategory('Новости');
    setDraftBody('');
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
    setFormError('');
    setShowComposer(true);
    onSelectPost(null);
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

    if (editingPostId) {
      const existing = posts.find((p) => p.id === editingPostId);
      const updated: NewsPost = {
        id: editingPostId,
        date: draftDate,
        title,
        excerpt,
        paragraphs,
        category: draftCategory.trim() || 'Новости',
        author: existing?.author || 'KMFGroup',
        coverUrl: existing?.coverUrl || '',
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
      author: 'KMFGroup',
      coverUrl: '',
    };

    onAddPost(newPost);
    resetForm();
    onSelectPost(newPost.id);
  };

  if (selectedPost) {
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
        {sortedPosts.map((post) => (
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
        ))}

        {sortedPosts.length === 0 && (
          <div className="py-12 text-center text-sm text-zinc-400">
            Новостей пока нет.
          </div>
        )}
      </div>
    </div>
  );
}
