import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Code2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  ShieldCheck,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { readImageFileAsPersistentUrl, verifyAdminCode } from '../utils/media';
import { BrandLogo } from './BrandLogo';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminLoginModal({
  open,
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!open) {
      setCode('');
      setShowCode(false);
      setError('');
      setChecking(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Введите код доступа.');
      return;
    }
    setChecking(true);
    setError('');
    try {
      const ok = await verifyAdminCode(code);
      if (ok) {
        setCode('');
        onSuccess();
      } else {
        setError('Неверный код доступа. Попробуйте ещё раз.');
      }
    } catch {
      setError('Не удалось проверить код доступа в этом браузере.');
    } finally {
      setChecking(false);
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
        aria-labelledby="admin-login-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-orange-400/30 bg-[#121318] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-400/30 bg-orange-500/10 text-orange-300">
              <Lock className="h-5 w-5" />
            </div>
            <h2
              id="admin-login-title"
              className="font-display text-lg font-semibold text-white"
            >
              Режим Администратора
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно входа"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <p className="text-sm leading-relaxed text-zinc-300">
            Чтобы войти, введите код доступа. После успешного ввода вы сможете
            вносить правки, добавлять и удалять медиа, а также создавать новости
          </p>

          <div>
            <label
              htmlFor="admin-access-code"
              className="block text-xs font-medium text-zinc-400"
            >
              Код доступа
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-access-code"
                type={showCode ? 'text' : 'password'}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) {
                    setError('');
                  }
                }}
                autoComplete="off"
                autoFocus
                placeholder="Введите секретный код"
                className="min-h-[42px] w-full rounded-lg border border-white/15 bg-black/50 px-3.5 pr-10 font-mono text-sm text-white placeholder:font-sans placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCode((prev) => !prev)}
                aria-label={showCode ? 'Скрыть код' : 'Показать код'}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                {showCode ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={checking}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-orange-500 px-5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-orange-400 disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {checking ? 'Проверка...' : 'Войти'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AdminExitModalProps {
  open: boolean;
  isDirty: boolean;
  onClose: () => void;
  onSaveAndExit: () => void;
  onExitWithoutSave: () => void;
}

export function AdminExitModal({
  open,
  isDirty,
  onClose,
  onSaveAndExit,
  onExitWithoutSave,
}: AdminExitModalProps) {
  useEffect(() => {
    if (!open) {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-exit-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-orange-400/30 bg-[#121318] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="kmf-admin-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-black text-black">
              А
            </div>
            <h2
              id="admin-exit-title"
              className="font-display text-base font-semibold text-white sm:text-lg"
            >
              Выход из режима администратора
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <p className="text-sm leading-relaxed text-zinc-200">
            Чтобы вернуться в режим администратора вам придётся снова ввести код
            доступа.
          </p>

          {isDirty && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                Вы не сохранили изменённые данные. Сохраните их перед выходом
                или выйдите без сохранения.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              Отмена
            </button>

            {isDirty ? (
              <>
                <button
                  type="button"
                  onClick={onExitWithoutSave}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-400/35 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Выйти без сохранения
                </button>
                <button
                  type="button"
                  onClick={onSaveAndExit}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-orange-400"
                >
                  <Save className="h-3.5 w-3.5" />
                  Сохранить и выйти
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onExitWithoutSave}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-orange-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                Выйти
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AdminBarProps {
  isDirty: boolean;
  justSaved: boolean;
  hasLocalChanges: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onResetDefaults: () => void;
  onOpenExport: () => void;
  onOpenGitHubGuide: () => void;
}

export function AdminBar({
  isDirty,
  justSaved,
  hasLocalChanges,
  onSave,
  onDiscard,
  onResetDefaults,
  onOpenExport,
  onOpenGitHubGuide,
}: AdminBarProps) {
  return (
    <div
      role="region"
      aria-label="Панель администратора"
      className="sticky bottom-0 z-30 border-t border-orange-400/35 bg-[#111014]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 text-xs">
          <span
            aria-hidden="true"
            className="kmf-admin-badge inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-black text-black"
          >
            А
          </span>
          <span className="font-semibold text-orange-200">
            Режим администратора
          </span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          {isDirty ? (
            <span className="font-medium text-amber-300">
              Есть несохранённые изменения
            </span>
          ) : justSaved ? (
            <span className="font-medium text-emerald-300">
              Изменения сохранены
            </span>
          ) : (
            <span className="text-zinc-400">Все изменения сохранены</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSave}
            disabled={!isDirty}
            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-orange-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500"
          >
            <Save className="h-3.5 w-3.5" />
            Сохранить изменения
          </button>

          {isDirty && (
            <button
              type="button"
              onClick={onDiscard}
              className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Отменить
            </button>
          )}

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
          >
            <Code2 className="h-3.5 w-3.5" />
            Экспорт для GitHub
          </button>

          <button
            type="button"
            onClick={onOpenGitHubGuide}
            className="inline-flex min-h-[34px] items-center whitespace-nowrap rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:bg-white/5 hover:text-sky-200"
          >
            Инструкция GitHub
          </button>

          {hasLocalChanges && (
            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
            >
              <RotateCcw className="h-3 w-3" />
              Сброс
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface LogoEditorModalProps {
  open: boolean;
  logoUrl: string;
  onClose: () => void;
  onSave: (nextLogoUrl: string) => void;
}

export function LogoEditorModal({
  open,
  logoUrl,
  onClose,
  onSave,
}: LogoEditorModalProps) {
  const [draftUrl, setDraftUrl] = useState(logoUrl);

  useEffect(() => {
    if (!open) {
      return;
    }
    setDraftUrl(logoUrl);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, logoUrl, onClose]);

  if (!open) {
    return null;
  }

  const handleLocalFile = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    try {
      const url = await readImageFileAsPersistentUrl(file);
      setDraftUrl(url);
    } catch {
      setDraftUrl(URL.createObjectURL(file));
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
        aria-labelledby="logo-editor-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-orange-400/30 bg-[#121318] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2
              id="logo-editor-title"
              className="font-display text-base font-semibold text-white sm:text-lg"
            >
              Логотип сайта
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Обновит логотип одновременно в шапке и на главной странице.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть редактор логотипа"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="flex min-h-[150px] items-center justify-center rounded-xl border border-white/10 bg-[#0d0f14] p-6">
            <BrandLogo variant="header" logoUrl={draftUrl} />
          </div>

          <div>
            <label
              htmlFor="site-logo-url"
              className="block text-xs font-medium text-zinc-400"
            >
              Ссылка на изображение логотипа
            </label>
            <input
              id="site-logo-url"
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://... или ./assets/..."
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-white/15 bg-black/50 px-3 text-xs text-white placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10">
              <Upload className="h-3.5 w-3.5" />
              Загрузить файл
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  void handleLocalFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>

            {draftUrl.trim() && (
              <button
                type="button"
                onClick={() => setDraftUrl('')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/10 px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Вернуть стандартный
              </button>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draftUrl.trim());
                onClose();
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-orange-400"
            >
              <Save className="h-3.5 w-3.5" />
              Применить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

