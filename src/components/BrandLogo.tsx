import { useEffect, useState } from 'react';
import { sanitizeExternalUrl } from '../utils/media';

interface BrandLogoProps {
  variant?: 'header' | 'hero';
  logoUrl?: string;
  className?: string;
}

const DEFAULT_LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/Image_7-Photoroom_a07fb63a.png`;

/**
 * Показывает логотип Hopes & Dreams: пользовательский (если загружен в режиме администратора)
 * или встроенный базовый логотип с точной кадрировкой прозрачных полей
 * (контент 1748x402 внутри холста 2048x2048) и мягким белым свечением за текстом.
 */
export function BrandLogo({
  variant = 'header',
  logoUrl = '',
  className = '',
}: BrandLogoProps) {
  const [customFailed, setCustomFailed] = useState(false);
  const safeCustomUrl = sanitizeExternalUrl(logoUrl);

  useEffect(() => {
    setCustomFailed(false);
  }, [logoUrl]);

  const glowClass = variant === 'hero' ? 'kmf-logo-glow-hero' : 'kmf-logo-glow-header';
  const haloClass = variant === 'hero' ? 'kmf-white-halo' : 'kmf-white-halo-header';

  if (safeCustomUrl && !customFailed) {
    const customSize =
      variant === 'hero'
        ? 'h-[168px] w-full max-w-[260px] sm:h-[208px] sm:max-w-[280px]'
        : 'h-10 max-w-[168px]';
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center select-none ${
          className.trim() && variant === 'hero' ? `${className} h-[180px] sm:h-[210px]` : customSize
        }`}
      >
        <span
          aria-hidden="true"
          className={`${haloClass} pointer-events-none absolute rounded-full ${
            variant === 'hero'
              ? '-inset-x-6 -inset-y-6 blur-md'
              : '-inset-x-4 -inset-y-2 blur-sm'
          }`}
        />
        <img
          src={safeCustomUrl}
          alt="Hopes & Dreams"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setCustomFailed(true)}
          className={`pointer-events-none relative max-h-full max-w-full object-contain select-none ${glowClass}`}
        />
      </span>
    );
  }

  const defaultSize =
    variant === 'hero' ? 'w-full max-w-[300px]' : 'w-[144px] sm:w-[168px]';
  const resolvedSize = className.trim() ? className : defaultSize;

  return (
    <span
      className={`relative inline-block aspect-[1748/402] shrink-0 select-none ${resolvedSize}`}
    >
      {/* Мягкое белое свечение за текстом логотипа, чтобы чёрная часть уверенно читалась на тёмном фоне */}
      <span
        aria-hidden="true"
        className={`${haloClass} pointer-events-none absolute rounded-full ${
          variant === 'hero'
            ? '-inset-x-6 -inset-y-6 blur-md'
            : '-inset-x-4 -inset-y-3 blur-sm'
        }`}
      />
      <span className={`relative block h-full w-full overflow-hidden ${glowClass}`}>
        <img
          src={DEFAULT_LOGO_SRC}
          alt="Hopes & Dreams"
          referrerPolicy="no-referrer"
          draggable={false}
          className="pointer-events-none absolute max-w-none select-none"
          style={{
            width: '117.16%',
            height: 'auto',
            left: '-8.81%',
            top: '-216.42%',
          }}
        />
      </span>
    </span>
  );
}

