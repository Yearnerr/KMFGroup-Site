import { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';

interface GitHubGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    title: '1. Соберите готовую HTML-версию сайта',
    body: 'После правок в src/data/siteData.ts выполните npm run build (или скачайте готовый архив проекта). В папке dist появятся index.html и все нужные файлы.',
  },
  {
    title: '2. Создайте публичный репозиторий на GitHub',
    body: 'Зайдите на github.com, нажмите New repository, задайте имя (например, hopes-and-dreams-site), выберите видимость Public и нажмите Create repository.',
  },
  {
    title: '3. Загрузите содержимое папки dist в репозиторий',
    body: 'Нажмите Add file - Upload files и перетащите файлы из папки dist (index.html и папку assets) прямо в корень репозитория, затем нажмите Commit changes.',
  },
  {
    title: '4. Включите GitHub Pages для общего доступа',
    body: 'Откройте Settings - Pages. В разделе Build and deployment выберите Deploy from a branch, ветку main и папку / (root), затем нажмите Save.',
  },
  {
    title: '5. Поделитесь готовой ссылкой',
    body: 'Через 1-2 минуты сайт откроется для всех по адресу https://ВАШ_НИК.github.io/hopes-and-dreams-site/. Если назвать репозиторий ВАШ_НИК.github.io, адрес будет коротким.',
  },
];

export function GitHubGuideModal({ open, onClose }: GitHubGuideModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="github-guide-title"
        className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#12141a] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2
              id="github-guide-title"
              className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl"
            >
              Публикация сайта на GitHub Pages
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Короткая инструкция, как открыть сайт в общем доступе для всех.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть инструкцию"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ol className="mt-5 space-y-4">
          {STEPS.map((step) => (
            <li
              key={step.title}
              className="border-b border-white/5 pb-4 last:border-b-0 last:pb-0"
            >
              <h3 className="text-sm font-semibold text-zinc-100">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-zinc-400">
          <span>
            Свои обложки и PDF можно класть в папку{' '}
            <code className="font-mono text-zinc-200">public/assets/</code>
          </span>
          <a
            href="https://pages.github.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-sky-300 hover:text-sky-200"
          >
            Документация GitHub Pages
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
