interface WordCloudProps {
  words: string[]
  dimmed?: boolean
}

export function WordCloud({ words, dimmed = false }: WordCloudProps) {
  const count = words.length
  const chipSizeClass =
    count <= 10
      ? 'text-4xl xl:text-5xl px-7 py-4'
      : count <= 18
        ? 'text-3xl xl:text-4xl px-6 py-3.5'
        : 'text-2xl xl:text-3xl px-5 py-3'

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-4 xl:gap-5 max-w-6xl mx-auto transition-opacity duration-300 ${
        dimmed ? 'opacity-20 blur-[2px]' : 'opacity-100'
      }`}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className={`ov-card rounded-2xl font-extrabold tracking-wide text-white shadow-lg shadow-black/40 border border-white/15 ${chipSizeClass}`}
        >
          {word}
        </span>
      ))}
    </div>
  )
}