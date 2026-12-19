import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { createRoomChannel } from '../services/realtime'
import type { PublicGameState } from '../types/game'
import { buildInitialState } from '../utils/gameState'
import { soundEngine } from '../utils/sound'

export function useScreenClient() {
  const [state, setState] = useState<PublicGameState>(buildInitialState)
  const [connected, setConnected] = useState(false)
  const lastNonceRef = useRef<number>(0)

  useEffect(() => {
    const channel = createRoomChannel()
    if (!channel) return

    channel
      .on('broadcast', { event: 'SYNC_STATE' }, ({ payload }) => {
        const next = payload as PublicGameState
        if (!next) return

        if (next.syncNonce !== lastNonceRef.current) {
          lastNonceRef.current = next.syncNonce
          if (next.lastEvent === 'BUZZ') soundEngine.playBuzz()
          if (next.lastEvent === 'ANSWER_START') soundEngine.playAnswerStart()
          if (next.lastEvent === 'WRONG') soundEngine.playWrong()
          if (next.lastEvent === 'TIME_UP') soundEngine.playTimeUp()
          if (next.lastEvent === 'CORRECT') {
            soundEngine.playCorrect()
            void confetti({
              particleCount: 120,
              spread: 85,
              origin: { y: 0.65 },
              colors: ['#CD8BBA', '#7D4297', '#2A5AA0', '#4D8F9B', '#FFFFFF'],
            })
          }
        }

        setState(next)
      })
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED')
        if (status === 'SUBSCRIBED') {
          void channel.send({
            type: 'broadcast',
            event: 'REQUEST_SYNC',
            payload: {},
          })
        }
      })

    return () => {
      setConnected(false)
      void channel.unsubscribe()
    }
  }, [])

  return { state, connected }
}
