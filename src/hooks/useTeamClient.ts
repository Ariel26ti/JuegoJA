import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { createRoomChannel } from '../services/realtime'
import type { PublicGameState } from '../types/game'

interface SavedIdentity {
  teamId: string
  name: string
  colorIndex: number
}

const IDENTITY_KEY = 'onevoice27_team_identity_v2'

function createTeamId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `team-${Date.now()}-${Math.floor(Math.random() * 10000)}`
}

function loadIdentity(): SavedIdentity | null {
  try {
    const raw = localStorage.getItem(IDENTITY_KEY)
    if (!raw) return null
    return JSON.parse(raw) as SavedIdentity
  } catch {
    return null
  }
}

export function useTeamClient() {
  const [identity, setIdentity] = useState<SavedIdentity | null>(() => loadIdentity())
  const [state, setState] = useState<PublicGameState | null>(null)
  const [connected, setConnected] = useState(false)

  const channelRef = useRef<RealtimeChannel | null>(null)
  const identityRef = useRef<SavedIdentity | null>(identity)
  const prevActiveRef = useRef<string | null>(null)

  useEffect(() => {
    identityRef.current = identity
  }, [identity])

  useEffect(() => {
    const channel = createRoomChannel()
    if (!channel) return
    channelRef.current = channel

    channel
      .on('broadcast', { event: 'SYNC_STATE' }, ({ payload }) => {
        const next = payload as PublicGameState
        if (!next) return

        const myId = identityRef.current?.teamId
        if (myId && next.activeTeamId === myId && prevActiveRef.current !== myId) {
          if ('vibrate' in navigator) {
            navigator.vibrate([120, 60, 140])
          }
        }
        prevActiveRef.current = next.activeTeamId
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
      channelRef.current = null
    }
  }, [])

  const joinTeam = useCallback((name: string, colorIndex: number) => {
    if (!channelRef.current) return
    const nextIdentity: SavedIdentity = {
      teamId: identityRef.current?.teamId ?? createTeamId(),
      name: name.trim().slice(0, 18),
      colorIndex,
    }
    setIdentity(nextIdentity)
    identityRef.current = nextIdentity
    localStorage.setItem(IDENTITY_KEY, JSON.stringify(nextIdentity))

    void channelRef.current.send({
      type: 'broadcast',
      event: 'JOIN_TEAM',
      payload: {
        teamId: nextIdentity.teamId,
        name: nextIdentity.name,
        colorIndex: nextIdentity.colorIndex,
      },
    })
  }, [])

  const sendBuzz = useCallback(() => {
    if (!channelRef.current || !identityRef.current || !state) return
    if (state.phase !== 'OPEN') return
    if (state.failedTeamIds.includes(identityRef.current.teamId)) return

    if ('vibrate' in navigator) {
      navigator.vibrate(60)
    }

    void channelRef.current.send({
      type: 'broadcast',
      event: 'BUZZ',
      payload: {
        teamId: identityRef.current.teamId,
        roundIndex: state.roundIndex,
      },
    })
  }, [state])

  const leaveTeam = useCallback(() => {
    localStorage.removeItem(IDENTITY_KEY)
    setIdentity(null)
    identityRef.current = null
  }, [])

  const myTeam = identity
    ? state?.teams.find((t) => t.id === identity.teamId) ?? null
    : null

  return {
    state,
    connected,
    identity,
    myTeam,
    joinTeam,
    sendBuzz,
    leaveTeam,
  }
}
