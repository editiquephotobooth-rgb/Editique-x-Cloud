export default function BrandLockup({ size = 'compact', className = '' }) {
  const isHero = size === 'hero';
  const isSm = size === 'sm';

  const editiqueCls = isHero
    ? 'h-9 sm:h-11'
    : isSm
      ? 'h-4 sm:h-5'
      : 'h-5 sm:h-6';

  const cloudCls = isHero
    ? 'h-12 sm:h-14'
    : isSm
      ? 'h-5 sm:h-6'
      : 'h-7 sm:h-8';

  const xCls = isHero
    ? 'text-xl sm:text-2xl'
    : isSm
      ? 'text-xs sm:text-sm'
      : 'text-sm sm:text-base';

  return (
    <h1
      className={`brand-lockup inline-flex items-center justify-center ${
        isHero ? 'gap-2.5 sm:gap-3 brand-lockup-hero' : isSm ? 'gap-1.5' : 'gap-2'
      } ${className}`}
      aria-label="Editique x Cloud Coffee"
    >
      <img
        src="/logos/editique-logo.png"
        alt="Editique"
        className={`${editiqueCls} w-auto object-contain block select-none`}
        draggable={false}
      />
      <span className={`hand font-bold text-[#151515]/80 leading-none select-none ${xCls}`} aria-hidden="true">
        ×
      </span>
      <img
        src="/logos/cloud-coffee-logo.png"
        alt="Cloud Coffee"
        className={`${cloudCls} w-auto object-contain block select-none`}
        draggable={false}
      />
    </h1>
  );
}
