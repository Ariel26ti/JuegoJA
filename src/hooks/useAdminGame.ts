import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { ANSWER_MS, GRACE_MS, MAX_TEAMS, VERSICULOS } from '../data/versiculos'
import { createRoomChannel, DEFAULT_ROOM_CODE } from '../services/realtime'
import type {
  BuzzPayload,
  GamePhase,
  JoinTeamPayload,
  PublicGameState,
  Team,
} from '../types/game'
import { buildInitialState } from '../utils/gameState'
import { scrambleVerseWords } from '../utils/scramble'

const STORAGE_KEY = 'onevoice27_admin_state_v2'

function loadSavedState(): PublicGameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return buildInitialState()
    const parsed = JSON.parse(raw) as PublicGameState
    if (!Array.isArray(parsed.teams)) return buildInitialState()
    return {
      ...parsed,
      roomCode: DEFAULT_ROOM_CODE,
      timerPaused: parsed.phase === 'OPEN' ? true : parsed.timerPaused,
    }
  } catch {
    return buildInitialState()
  }
}

export function useAdminGame() {
  const [state, setState] = useState<PublicGameState>(loadSavedState)
  const [connected, setConnected] = useState(false)

  const stateRef = useRef<PublicGameState>(state)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const phaseStartedAtRef = useRef<number>(Date.now())
  const searchRemainingMsRef = useRef<number>(state.timerRemainingMs)

  useEffect(() => {
    stateRef.current = state
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      return
    }
  }, [state])

  const broadcastState = useCallback((next: PublicGameState) => {
    if (!channelRef.current) return
    void channelRef.current.send({
      type: 'broadcast',
      event: 'SYNC_STATE',
      payload: next,
    })
  }, [])

  const commitState = useCallback(
    (updater: (prev: PublicGameState) => PublicGameState) => {
      setState((prev) => {
        const next = updater(prev)
        const stamped: PublicGameState = {
          ...next,
          syncNonce: prev.syncNonce + 1,
        }
        stateRef.current = stamped
        phaseStartedAtRef.current = Date.now()
        broadcastState(stamped)
        return stamped
      })
    },
    [broadcastState]
  )

  const getLiveRemainingMs = useCallback((current: PublicGameState): number => {
    if (current.timerPaused || current.timerExpired) return current.timerRemainingMs
    const elapsed = Date.now() - phaseStartedAtRef.current
    return Math.max(0, current.timerRemainingMs - elapsed)
  }, [])

  useEffect(() => {
    const channel = createRoomChannel()
    if (!channel) return
    channelRef.current = channel

    channel
      .on('broadcast', { event: 'REQUEST_SYNC' }, () => {
        const current = stateRef.current
        const liveRemaining = getLiveRemainingMs(current)
        const payload: PublicGameState = {
          ...current,
          timerRemainingMs: liveRemaining,
          syncNonce: current.syncNonce + 1,
          lastEvent: 'NONE',
        }
        void channel.send({
          type: 'broadcast',
          event: 'SYNC_STATE',
          payload,
        })
      })
      .on('broadcast', { event: 'JOIN_TEAM' }, ({ payload }) => {
        const data = payload as JoinTeamPayload
        if (!data?.teamId || !data?.name?.trim()) return
        commitState((prev) => {
          const cleanName = data.name.trim().slice(0, 18)
          const existing = prev.teams.find((t) => t.id === data.teamId)
          if (existing) {
            return {
              ...prev,
              teams: prev.teams.map((t) =>
                t.id === data.teamId
                  ? { ...t, name: cleanName, colorIndex: data.colorIndex }
                  : t
              ),
              lastEvent: 'NONE',
            }
          }
          if (prev.lobbyLocked || prev.teams.length >= MAX_TEAMS) {
            return { ...prev, lastEvent: 'NONE' }
          }
          const newTeam: Team = {
            id: data.teamId,
            name: cleanName,
            colorIndex: data.colorIndex % MAX_TEAMS,
            score: 0,
          }
          return {
            ...prev,
            teams: [...prev.teams, newTeam],
            lastEvent: 'NONE',
          }
        })
      })
      .on('broadcast', { event: 'BUZZ' }, ({ payload }) => {
        const data = payload as BuzzPayload
        const current = stateRef.current
        if (current.phase !== 'OPEN') return
        if (data.roundIndex !== current.roundIndex) return
        if (current.failedTeamIds.includes(data.teamId)) return
        if (!current.teams.some((t) => t.id === data.teamId)) return

        searchRemainingMsRef.current = getLiveRemainingMs(current)

        commitState((prev) => {
          if (prev.phase !== 'OPEN' || prev.activeTeamId) return prev
          return {
            ...prev,
            phase: 'GRACE',
            activeTeamId: data.teamId,
            timerRemainingMs: GRACE_MS,
            timerDurationMs: GRACE_MS,
            timerPaused: false,
            timerExpired: false,
            lastEvent: 'BUZZ',
          }
        })
      })
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED')
        if (status === 'SUBSCRIBED') {
          broadcastState(stateRef.current)
        }
      })

    return () => {
      setConnected(false)
      void channel.unsubscribe()
      channelRef.current = null
    }
  }, [broadcastState, commitState, getLiveRemainingMs])

  useEffect(() => {
    if (state.timerPaused || state.timerExpired) return

    if (state.phase === 'GRACE') {
      const id = window.setTimeout(() => {
        commitState((prev) => {
          if (prev.phase !== 'GRACE') return prev
          return {
            ...prev,
            phase: 'ANSWERING',
            timerRemainingMs: ANSWER_MS,
            timerDurationMs: ANSWER_MS,
            timerPaused: false,
            timerExpired: false,
            lastEvent: 'ANSWER_START',
          }
        })
      }, state.timerRemainingMs)
      return () => window.clearTimeout(id)
    }

    if (state.phase === 'ANSWERING' || state.phase === 'OPEN') {
      const id = window.setTimeout(() => {
        commitState((prev) => {
          if (prev.phase !== state.phase) return prev
          return {
            ...prev,
            timerRemainingMs: 0,
            timerExpired: true,
            lastEvent: 'TIME_UP',
          }
        })
      }, state.timerRemainingMs)
      return () => window.clearTimeout(id)
    }
  }, [
    state.phase,
    state.timerPaused,
    state.timerExpired,
    state.timerRemainingMs,
    state.syncNonce,
    commitState,
  ])

  const currentVerse = VERSICULOS[state.roundIndex] ?? VERSICULOS[0]

  const setPhase = useCallback(
    (phase: GamePhase) => {
      commitState((prev) => ({ ...prev, phase, lastEvent: 'NONE' }))
    },
    [commitState]
  )

  const toggleLobbyLock = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      lobbyLocked: !prev.lobbyLocked,
      lastEvent: 'NONE',
    }))
  }, [commitState])

  const removeTeam = useCallback(
    (teamId: string) => {
      commitState((prev) => ({
        ...prev,
        teams: prev.teams.filter((t) => t.id !== teamId),
        failedTeamIds: prev.failedTeamIds.filter((id) => id !== teamId),
        activeTeamId: prev.activeTeamId === teamId ? null : prev.activeTeamId,
        lastEvent: 'NONE',
      }))
    },
    [commitState]
  )

  const adjustScore = useCallback(
    (teamId: string, delta: number) => {
      commitState((prev) => ({
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t
        ),
        lastEvent: 'NONE',
      }))
    },
    [commitState]
  )

  const selectRound = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(VERSICULOS.length - 1, index))
      const verse = VERSICULOS[clamped]
      searchRemainingMsRef.current = verse.searchSeconds * 1000
      commitState((prev) => ({
        ...prev,
        roundIndex: clamped,
        phase: 'READY',
        difficulty: verse.difficulty,
        scrambledWords: scrambleVerseWords(verse.text, verse.id),
        failedTeamIds: [],
        activeTeamId: null,
        winnerTeamId: null,
        timerRemainingMs: verse.searchSeconds * 1000,
        timerDurationMs: verse.searchSeconds * 1000,
        timerPaused: true,
        timerExpired: false,
        revealedText: null,
        revealedReference: null,
        lastEvent: 'NONE',
      }))
    },
    [commitState]
  )

  const startRound = useCallback(() => {
    const verse = VERSICULOS[stateRef.current.roundIndex]
    searchRemainingMsRef.current = verse.searchSeconds * 1000
    commitState((prev) => ({
      ...prev,
      phase: 'OPEN',
      lobbyLocked: true,
      activeTeamId: null,
      winnerTeamId: null,
      timerRemainingMs: verse.searchSeconds * 1000,
      timerDurationMs: verse.searchSeconds * 1000,
      timerPaused: false,
      timerExpired: false,
      revealedText: null,
      revealedReference: null,
      lastEvent: 'NONE',
    }))
  }, [commitState])

  const togglePause = useCallback(() => {
    commitState((prev) => {
      if (prev.timerPaused) {
        return { ...prev, timerPaused: false, lastEvent: 'NONE' }
      }
      const left = getLiveRemainingMs(prev)
      return { ...prev, timerRemainingMs: left, timerPaused: true, lastEvent: 'NONE' }
    })
  }, [commitState, getLiveRemainingMs])

  const addExtraTime = useCallback(
    (seconds: number) => {
      commitState((prev) => {
        const currentLeft = getLiveRemainingMs(prev)
        const nextMs = currentLeft + seconds * 1000
        return {
          ...prev,
          timerRemainingMs: nextMs,
          timerDurationMs: Math.max(prev.timerDurationMs, nextMs),
          timerExpired: false,
          lastEvent: 'NONE',
        }
      })
    },
    [commitState, getLiveRemainingMs]
  )

  const manualSelectTeam = useCallback(
    (teamId: string) => {
      const current = stateRef.current
      if (current.failedTeamIds.includes(teamId)) return
      if (current.phase === 'OPEN') {
        searchRemainingMsRef.current = getLiveRemainingMs(current)
      }
      commitState((prev) => ({
        ...prev,
        phase: 'GRACE',
        activeTeamId: teamId,
        timerRemainingMs: GRACE_MS,
        timerDurationMs: GRACE_MS,
        timerPaused: false,
        timerExpired: false,
        lastEvent: 'BUZZ',
      }))
    },
    [commitState, getLiveRemainingMs]
  )

  const markCorrect = useCallback(() => {
    const verse = VERSICULOS[stateRef.current.roundIndex]
    commitState((prev) => {
      if (!prev.activeTeamId) return prev
      const winnerId = prev.activeTeamId
      return {
        ...prev,
        phase: 'REVEAL',
        winnerTeamId: winnerId,
        activeTeamId: null,
        timerPaused: true,
        timerExpired: false,
        teams: prev.teams.map((t) =>
          t.id === winnerId ? { ...t, score: t.score + 1 } : t
        ),
        revealedText: verse.text,
        revealedReference: verse.reference,
        lastEvent: 'CORRECT',
      }
    })
  }, [commitState])

  const markIncorrect = useCallback(() => {
    const verse = VERSICULOS[stateRef.current.roundIndex]
    commitState((prev) => {
      if (!prev.activeTeamId) return prev
      const nextFailed = Array.from(new Set([...prev.failedTeamIds, prev.activeTeamId]))
      const remainingTeams = prev.teams.filter((t) => !nextFailed.includes(t.id))

      if (remainingTeams.length === 0) {
        return {
          ...prev,
          phase: 'REVEAL',
          activeTeamId: null,
          winnerTeamId: null,
          failedTeamIds: nextFailed,
          timerPaused: true,
          timerExpired: false,
          revealedText: verse.text,
          revealedReference: verse.reference,
          lastEvent: 'WRONG',
        }
      }

      const resumeMs = Math.max(15000, searchRemainingMsRef.current)
      return {
        ...prev,
        phase: 'OPEN',
        activeTeamId: null,
        failedTeamIds: nextFailed,
        timerRemainingMs: resumeMs,
        timerDurationMs: Math.max(verse.searchSeconds * 1000, resumeMs),
        timerPaused: false,
        timerExpired: false,
        lastEvent: 'WRONG',
      }
    })
  }, [commitState])

  const unlockTeamInRound = useCallback(
    (teamId: string) => {
      commitState((prev) => ({
        ...prev,
        failedTeamIds: prev.failedTeamIds.filter((id) => id !== teamId),
        lastEvent: 'NONE',
      }))
    },
    [commitState]
  )

  const revealWithoutPoint = useCallback(() => {
    const verse = VERSICULOS[stateRef.current.roundIndex]
    commitState((prev) => ({
      ...prev,
      phase: 'REVEAL',
      activeTeamId: null,
      winnerTeamId: null,
      timerPaused: true,
      timerExpired: false,
      revealedText: verse.text,
      revealedReference: verse.reference,
      lastEvent: 'NONE',
    }))
  }, [commitState])

  const nextRound = useCallback(() => {
    if (stateRef.current.roundIndex + 1 >= VERSICULOS.length) {
      setPhase('PODIUM')
      return
    }
    selectRound(stateRef.current.roundIndex + 1)
  }, [selectRound, setPhase])

  const forceSync = useCallback(() => {
    const current = stateRef.current
    broadcastState({
      ...current,
      timerRemainingMs: getLiveRemainingMs(current),
      syncNonce: current.syncNonce + 1,
      lastEvent: 'NONE',
    })
  }, [broadcastState, getLiveRemainingMs])

  const resetScores = useCallback(() => {
    const fresh = buildInitialState()
    searchRemainingMsRef.current = fresh.timerRemainingMs
    commitState((prev) => ({
      ...fresh,
      phase: 'LOBBY',
      teams: prev.teams.map((t) => ({ ...t, score: 0 })),
    }))
  }, [commitState])

  const resetAll = useCallback(() => {
    const fresh = buildInitialState()
    searchRemainingMsRef.current = fresh.timerRemainingMs
    commitState(() => fresh)
  }, [commitState])

  return {
    state,
    connected,
    currentVerse,
    setPhase,
    toggleLobbyLock,
    removeTeam,
    adjustScore,
    selectRound,
    startRound,
    togglePause,
    addExtraTime,
    manualSelectTeam,
    markCorrect,
    markIncorrect,
    unlockTeamInRound,
    revealWithoutPoint,
    nextRound,
    forceSync,
    resetScores,
    resetAll,
  }
}
