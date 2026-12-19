export function attachWakeLock(): () => void {
  let sentinel: WakeLockSentinel | null = null
  let active = true

  const requestLock = async () => {
    if (!active || !('wakeLock' in navigator)) return
    try {
      sentinel = await navigator.wakeLock.request('screen')
    } catch {
      sentinel = null
    }
  }

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') {
      void requestLock()
    }
  }

  void requestLock()
  document.addEventListener('visibilitychange', handleVisibility)

  return () => {
    active = false
    document.removeEventListener('visibilitychange', handleVisibility)
    if (sentinel) {
      void sentinel.release()
    }
  }
}