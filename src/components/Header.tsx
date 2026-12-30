import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RoutePath } from '../types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  siteLogoUrl?: string;
  isAdmin?: boolean;
  isDirty?: boolean;
  onLogoClick?: () => void;
  onAdminBadgeClick?: () => void;
}

const NAV_ITEMS: Array<{ path: RoutePath; label: string }> = [
  { path: '/', label: 'Главная' },
  { path: '/projects', label: 'Проекты' },
  { path: '/news', label: 'Новости' },
  { path: '/members', label: 'Участники' },
  { path: '/partners', label: 'Сотрудничество и спонсоры' },
];

export function Header({
  currentPath,
  onNavigate,
  siteLogoUrl = '',
  isAdmin = false,
  isDirty = false,
  onLogoClick,
  onAdminBadgeClick,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = (path: RoutePath) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  const primaryTarget: RoutePath = currentPath === '/projects' ? '/news' : '/projects';
  const primaryLabel = currentPath === '/projects' ? 'Новости' : 'Все проекты';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0c10]/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Зона 1: Логотип Hopes & Dreams с белым свечением */}
        {isAdmin && onLogoClick ? (
          <button
            type="button"
            onClick={onLogoClick}
            title="Нажмите, чтобы изменить логотип сайта"
            aria-label="Изменить логотип сайта"
            className="flex shrink-0 items-center rounded-md px-1 py-1 ring-1 ring-orange-400/40 transition-colors hover:ring-orange-300/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            <BrandLogo variant="header" logoUrl={siteLogoUrl} />
          </button>
        ) : (
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/');
            }}
            aria-label="Hopes & Dreams - на главную"
            className="flex shrink-0 items-center rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
          >
            <BrandLogo variant="header" logoUrl={siteLogoUrl} />
          </a>
        )}

        {/* Зона 2: Навигация */}
        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={`#${item.path}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 rounded ${
                  active ? 'text-white' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px transition-opacity duration-200 ${
                    active
                      ? 'bg-gradient-to-r from-sky-400 via-white to-rose-400 opacity-100'
                      : 'bg-white/40 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Зона 3: Основное действие и плашка режима администратора */}
        <div className="flex shrink-0 items-center gap-2.5">
          {!isAdmin && (
            <a
              href={`#${primaryTarget}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(primaryTarget);
              }}
              className="hidden shrink-0 whitespace-nowrap rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 lg:inline-flex"
            >
              {primaryLabel}
            </a>
          )}

          {isAdmin && onAdminBadgeClick && (
            <button
              type="button"
              onClick={onAdminBadgeClick}
              title={
                isDirty
                  ? 'Режим администратора (есть несохранённые изменения) - нажмите для выхода'
                  : 'Режим администратора - нажмите для выхода'
              }
              aria-label="Режим администратора - выйти"
              className="kmf-admin-badge relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-orange-300/60 text-sm font-black text-black transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
            >
              А
              {isDirty && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border border-black bg-amber-300"
                />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-zinc-200 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Мобильное и планшетное меню */}
      {menuOpen && (
        <nav
          aria-label="Мобильная навигация"
          className="border-t border-white/10 bg-[#0b0c10]/95 px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={`#${item.path}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.path);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white/10 text-white'
                      : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
