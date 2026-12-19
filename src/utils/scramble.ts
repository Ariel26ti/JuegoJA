function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function extractWords(text: string): string[] {
  return text
    .replace(/[.,;:¿?¡!«»"—\-()"""'']/g, ' ')
    .split(/\s+/)
    .map((word) => word.trim().toLocaleUpperCase('es-EC'))
    .filter(Boolean)
}

export function scrambleVerseWords(text: string, seed: number): string[] {
  const words = extractWords(text)
  if (words.length <= 2) return [...words].reverse()

  const indexed = words.map((word, idx) => ({ word, idx }))
  const rand = seededRandom(seed * 7919 + 137)

  for (let attempt = 0; attempt < 8; attempt++) {
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      const temp = indexed[i]
      indexed[i] = indexed[j]
      indexed[j] = temp
    }

    let hasAdjacentOriginal = false
    for (let i = 0; i < indexed.length - 1; i++) {
      if (indexed[i + 1].idx === indexed[i].idx + 1) {
        hasAdjacentOriginal = true
        break
      }
    }

    if (!hasAdjacentOriginal || attempt === 7) break
  }

  return indexed.map((item) => item.word)
}