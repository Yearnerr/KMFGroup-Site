import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import { resolveVideoSource, sanitizeExternalUrl } from '../utils/media';

interface CoverSlotProps {
  src: string;
  alt: string;
  placeholderLabel: string;
  accent?: 'blue' | 'red' | 'neutral';
  aspectClass?: string;
  fit?: 'cover' | 'contain';
  showHint?: boolean;
  hintText?: string;
  containerClassName?: string;
}

/**
 * Безопасный контейнер для изображения: если ссылка пустая или не загрузилась,
 * показывает аккуратную графическую заглушку вместо сломанного <img>.
 * При fit="contain" сохраняет исходные пропорции логотипа внутри рамки.
 */
export function CoverSlot({
  src,
  alt,
  placeholderLabel,
  accent = 'neutral',
  aspectClass = 'aspect-[16/10]',
  fit = 'cover',
  showHint = false,
  hintText = 'Место для изображения (доступно в режиме администратора)',
  containerClassName = '',
}: CoverSlotProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeExternalUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const gradientClass =
    accent === 'blue'
      ? 'from-sky-500/20 via-zinc-900 to-rose-500/10'
      : accent === 'red'
        ? 'from-rose-500/20 via-zinc-900 to-sky-500/10'
        : 'from-zinc-700/25 via-zinc-900 to-zinc-950';

  if (safeSrc && !failed) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-white/10 ${
          fit === 'contain'
            ? 'flex items-center justify-center bg-black/40 p-3'
            : 'bg-zinc-900'
        } ${aspectClass} ${containerClassName}`}
      >
        <img
          src={safeSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={
            fit === 'contain'
              ? 'max-h-full max-w-full object-contain'
              : 'h-full w-full object-cover'
          }
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-dashed border-white/15 bg-gradient-to-br p-6 text-center ${gradientClass} ${aspectClass} ${containerClassName}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-black/35 text-zinc-300">
        <ImageIcon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-200">{placeholderLabel}</p>
        {showHint && (
          <p className="mt-1 text-xs text-zinc-400">{hintText}</p>
        )}
      </div>
    </div>
  );
}

interface VideoEmbedPlayerProps {
  url: string;
  title: string;
  className?: string;
}

/**
 * Проигрывает видео из Google Drive, YouTube или прямой ссылки/файла.
 * Если ссылка пустая или некорректная, ничего не отображает.
 */
export function VideoEmbedPlayer({
  url,
  title,
  className = '',
}: VideoEmbedPlayerProps) {
  const resolved = resolveVideoSource(url);
  if (!resolved) {
    return null;
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 ${className}`}
    >
      <div className="aspect-video w-full">
        {resolved.kind === 'iframe' ? (
          <iframe
            key={resolved.src}
            src={resolved.src}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <video
            key={resolved.src}
            src={resolved.src}
            controls
            preload="metadata"
            className="h-full w-full bg-black object-contain"
          />
        )}
      </div>
    </div>
  );
}

interface ImageLightboxModalProps {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}

export function ImageLightboxModal({
  src,
  alt,
  caption,
  onClose,
}: ImageLightboxModalProps) {
  const safeSrc = sanitizeExternalUrl(src);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!safeSrc) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={alt}
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#101217] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
          <p className="truncate text-sm font-medium text-zinc-100">
            {caption || alt}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть изображение"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center overflow-auto bg-black/60 p-4">
          <img
            src={safeSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            className="max-h-[75vh] max-w-full rounded-lg object-contain"
          />
        </div>
      </div>
    </div>
  );
}

interface PdfViewerModalProps {
  title: string;
  url: string;
  onClose: () => void;
}

export function PdfViewerModal({ title, url, onClose }: PdfViewerModalProps) {
  const safeUrl = sanitizeExternalUrl(url);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!safeUrl) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111318] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-white">{title}</h3>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              Открыть отдельно
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть просмотр PDF"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-zinc-950">
          <iframe
            src={safeUrl}
            title={title}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

interface ExportModalProps {
  open: boolean;
  code: string;
  onClose: () => void;
}

export function ExportModal({ open, code, onClose }: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#12141a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-base font-semibold text-white sm:text-lg"
            >
              Экспорт настроек для GitHub
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Скопируйте этот код и замените им содержимое файла{' '}
              <code className="font-mono text-zinc-200">src/data/siteData.ts</code>{' '}
              перед сборкой сайта.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно экспорта"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-black/50 p-4">
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-zinc-200">
            {code}
          </pre>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-6 py-3.5">
          <span className="text-xs text-zinc-400">
            Временные локальные файлы (blob) не сохраняются в код - загрузите их в{' '}
            <code className="font-mono text-zinc-200">public/assets/</code>.
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Скопировано
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Копировать код
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
