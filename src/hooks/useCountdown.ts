import { useEffect, useState } from 'react'

export function useCountdown(
  remainingMs: number,
  isRunning: boolean,
  syncNonce: number
): number {
  const [displayMs, setDisplayMs] = useState(remainingMs)

  useEffect(() => {
    setDisplayMs(remainingMs)
    if (!isRunning || remainingMs <= 0) return

    const endsAt = Date.now() + remainingMs
    const interval = window.setInterval(() => {
      const left = Math.max(0, endsAt - Date.now())
      setDisplayMs(left)
      if (left === 0) {
        window.clearInterval(interval)
      }
    }, 100)

    return () => window.clearInterval(interval)
  }, [remainingMs, isRunning, syncNonce])

  return displayMs
}
