interface BrandLogoProps {
  variant?: 'header' | 'hero';
  className?: string;
}

const LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/Image_7-Photoroom_a07fb63a.png`;

/**
 * Показывает прикреплённый логотип KMFGroup с точной кадрировкой прозрачных полей
 * (контент 1748x402 внутри холста 2048x2048) и мягким белым свечением за текстом.
 */
export function BrandLogo({ variant = 'header', className = '' }: BrandLogoProps) {
  const glowClass = variant === 'hero' ? 'kmf-logo-glow-hero' : 'kmf-logo-glow-header';
  const haloClass = variant === 'hero' ? 'kmf-white-halo' : 'kmf-white-halo-header';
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
          src={LOGO_SRC}
          alt="KMFGroup - Creative Entertainment Association"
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
