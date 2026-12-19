interface BrandHeaderProps {
  size?: 'sm' | 'lg'
  subtitle?: string
}

export function BrandHeader({
  size = 'sm',
  subtitle = 'MISIÓN PARA TODOS',
}: BrandHeaderProps) {
  const isLarge = size === 'lg'

  return (
    <div className="flex flex-col items-center text-center select-none">
      <div
        className={`font-black italic tracking-tight leading-none ov-text-gradient ${
          isLarge ? 'text-7xl xl:text-8xl' : 'text-2xl'
        }`}
      >
        ONEVOICE27
      </div>
      <div
        className={`uppercase font-light text-[#D5D5DB] ${
          isLarge
            ? 'mt-3 text-xl xl:text-2xl tracking-[0.42em]'
            : 'mt-0.5 text-[10px] tracking-[0.34em]'
        }`}
      >
        {subtitle}
      </div>
    </div>
  )
}