import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  Gamepad2,
  ListOrdered,
  Play,
  QrCode,
  RefreshCw,
  Trophy,
  Users,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react'
import { BrandHeader } from '../components/BrandHeader'
import { AdminLiveTab } from '../components/admin/AdminLiveTab'
import { AdminRoundsTab } from '../components/admin/AdminRoundsTab'
import { AdminTeamsTab } from '../components/admin/AdminTeamsTab'
import { useAdminGame } from '../hooks/useAdminGame'
import { useCountdown } from '../hooks/useCountdown'
import { isSupabaseConfigured } from '../services/realtime'
import type { GamePhase } from '../types/game'
import { attachWakeLock } from '../utils/wakeLock'

const ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN as string | undefined) || '2727'

type AdminTab = 'LIVE' | 'TEAMS' | 'ROUNDS'

const PHASE_LABELS: Record<GamePhase, { text: string; dot: string }> = {
  INTRO: { text: 'Portada inicial', dot: 'bg-[#CD8BBA]' },
  LOBBY: { text: 'QR de registro', dot: 'bg-[#8EE0ED]' },
  READY: { text: 'Ronda preparada', dot: 'bg-amber-400' },
  OPEN: { text: 'Versículo en vivo', dot: 'bg-emerald-400 animate-pulse' },
  GRACE: { text: 'Turno activo · 5s de pie', dot: 'bg-[#4D8F9B] animate-pulse' },
  ANSWERING: { text: 'Turno activo · 15s respuesta', dot: 'bg-rose-400 animate-pulse' },
  REVEAL: { text: 'Respuesta revelada', dot: 'bg-emerald-400' },
  PODIUM: { text: 'Podio final', dot: 'bg-amber-300' },
}

export function AdminPage() {
  const [authorized, setAuthorized] = useState(
    () => sessionStorage.getItem('onevoice27_admin_ok') === '1'
  )
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)
  const [activeTab, setActiveTab] = useState<AdminTab>('LIVE')

  const {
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
  } = useAdminGame()

  const timerRunning =
    !state.timerPaused &&
    !state.timerExpired &&
    (state.phase === 'OPEN' || state.phase === 'GRACE' || state.phase === 'ANSWERING')

  const displayMs = useCountdown(state.timerRemainingMs, timerRunning, state.syncNonce)
  const secondsLeft = Math.ceil(displayMs / 1000)

  useEffect(() => attachWakeLock(), [])

  useEffect(() => {
    if (state.phase === 'GRACE' || state.phase === 'ANSWERING') {
      setActiveTab('LIVE')
    }
  }, [state.phase])

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    if (pinInput.trim() === ADMIN_PIN) {
      sessionStorage.setItem('onevoice27_admin_ok', '1')
      setAuthorized(true)
      setPinError(false)
    } else {
      setPinError(true)
    }
  }

  const handleJumpRound = (index: number) => {
    selectRound(index)
    setActiveTab('LIVE')
  }

  const handleJumpPhase = (phase: GamePhase) => {
    setPhase(phase)
    setActiveTab('LIVE')
  }

  if (!authorized) {
    return (
      <main className="min-h-dvh max-w-md mx-auto flex flex-col items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="ov-card rounded-3xl p-7 w-full flex flex-col items-center gap-5"
        >
          <BrandHeader size="sm" />
          <h1 className="text-xl font-extrabold">Acceso Moderador</h1>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="PIN"
            maxLength={8}
            className="w-full text-center text-3xl font-black tracking-[0.4em] rounded-2xl bg-black/40 border border-white/20 py-3.5 px-4 focus:outline-none focus:border-[#CD8BBA]"
          />
          {pinError && <p className="text-xs text-rose-400 font-semibold">PIN incorrecto</p>}
          <button
            type="submit"
            className="w-full ov-bg-gradient rounded-2xl py-4 font-extrabold text-lg"
          >
            Entrar al Panel
          </button>
        </form>
      </main>
    )
  }

  const phaseMeta = PHASE_LABELS[state.phase]

  return (
    <div className="min-h-dvh max-w-md mx-auto flex flex-col pb-32">
      <header className="sticky top-0 z-20 bg-[#07001E]/95 backdrop-blur border-b border-white/10 px-4 pt-3 pb-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-black italic text-sm ov-text-gradient">ONEVOICE27 ADMIN</div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${phaseMeta.dot}`} />
              <span className="text-xs font-bold text-white/90">{phaseMeta.text}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
                connected
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {connected ? 'En vivo' : 'Offline'}
            </span>
            <button
              onClick={forceSync}
              className="p-2 rounded-xl bg-white/10 text-white active:scale-95"
              title="Resincronizar proyector"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav className="grid grid-cols-3 gap-1.5 bg-black/35 p-1 rounded-2xl border border-white/10">
          <button
            onClick={() => setActiveTab('LIVE')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'LIVE' ? 'ov-bg-gradient text-white shadow' : 'text-[#D5D5DB]/75'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            En Vivo
          </button>
          <button
            onClick={() => setActiveTab('TEAMS')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'TEAMS' ? 'ov-bg-gradient text-white shadow' : 'text-[#D5D5DB]/75'
            }`}
          >
            <Users className="w-4 h-4" />
            Equipos ({state.teams.length})
          </button>
          <button
            onClick={() => setActiveTab('ROUNDS')}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'ROUNDS' ? 'ov-bg-gradient text-white shadow' : 'text-[#D5D5DB]/75'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            Rondas
          </button>
        </nav>
      </header>

      {!isSupabaseConfigured && (
        <div className="mx-4 mt-3 rounded-2xl bg-rose-500/20 border border-rose-400/40 p-3 text-xs text-rose-200">
          Falta configurar <strong>VITE_SUPABASE_URL</strong> y{' '}
          <strong>VITE_SUPABASE_PUBLISHABLE_KEY</strong>.
        </div>
      )}

      <main className="flex-1 p-4">
        {activeTab === 'LIVE' && (
          <AdminLiveTab
            state={state}
            currentVerse={currentVerse}
            secondsLeft={secondsLeft}
            onSelectRound={selectRound}
            onTogglePause={togglePause}
            onAddExtraTime={addExtraTime}
            onUnlockTeam={unlockTeamInRound}
            onToggleLobbyLock={toggleLobbyLock}
            onRemoveTeam={removeTeam}
          />
        )}

        {activeTab === 'TEAMS' && (
          <AdminTeamsTab
            state={state}
            onToggleLobbyLock={toggleLobbyLock}
            onAdjustScore={adjustScore}
            onManualSelectTeam={(teamId) => {
              manualSelectTeam(teamId)
              setActiveTab('LIVE')
            }}
            onUnlockTeam={unlockTeamInRound}
            onRemoveTeam={removeTeam}
          />
        )}

        {activeTab === 'ROUNDS' && (
          <AdminRoundsTab
            state={state}
            onSelectRound={handleJumpRound}
            onSetPhase={handleJumpPhase}
            onForceSync={forceSync}
            onResetScores={resetScores}
            onResetAll={resetAll}
          />
        )}
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 bg-[#07001E]/95 backdrop-blur border-t border-white/15 px-4 py-3">
        <div className="max-w-md mx-auto">
          {state.phase === 'INTRO' && (
            <button
              onClick={() => handleJumpPhase('LOBBY')}
              className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-base flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <QrCode className="w-5 h-5" />
              Paso siguiente: Mostrar QR
            </button>
          )}

          {state.phase === 'LOBBY' && (
            <button
              onClick={() => handleJumpRound(0)}
              disabled={state.teams.length === 0}
              className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-base flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98]"
            >
              <Play className="w-5 h-5" />
              {state.teams.length === 0
                ? 'Esperando al menos 1 equipo...'
                : `Empezar Ronda 1 (${state.teams.length} equipos)`}
            </button>
          )}

          {state.phase === 'READY' && (
            <button
              onClick={startRound}
              className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-lg flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Play className="w-5 h-5" />
              LANZAR VERSÍCULO {state.roundIndex + 1}
            </button>
          )}

          {state.phase === 'OPEN' && (
            <button
              onClick={revealWithoutPoint}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-white/15 border border-white/20 py-4 font-extrabold text-base active:scale-[0.98]"
            >
              <Eye className="w-5 h-5" />
              Revelar respuesta (sin punto)
            </button>
          )}

          {(state.phase === 'GRACE' || state.phase === 'ANSWERING') && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={markIncorrect}
                className="flex flex-col items-center justify-center rounded-2xl bg-rose-600 py-3 px-2 text-white active:scale-95"
              >
                <span className="flex items-center gap-1.5 font-black text-base">
                  <XCircle className="w-5 h-5" />
                  INCORRECTO
                </span>
                <span className="text-[10px] text-rose-100 font-semibold">
                  Bloquea y reabre
                </span>
              </button>
              <button
                onClick={markCorrect}
                className="flex flex-col items-center justify-center rounded-2xl bg-emerald-600 py-3 px-2 text-white active:scale-95"
              >
                <span className="flex items-center gap-1.5 font-black text-base">
                  <CheckCircle2 className="w-5 h-5" />
                  CORRECTO
                </span>
                <span className="text-[10px] text-emerald-100 font-semibold">
                  +1 punto y revela
                </span>
              </button>
            </div>
          )}

          {state.phase === 'REVEAL' && (
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleJumpPhase('PODIUM')}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-white/10 py-4 font-bold text-sm"
              >
                <Trophy className="w-4 h-4 text-amber-300" />
                Podio
              </button>
              <button
                onClick={() => {
                  nextRound()
                  setActiveTab('LIVE')
                }}
                className="col-span-2 ov-bg-gradient rounded-2xl py-4 font-black text-base active:scale-[0.98]"
              >
                {state.roundIndex + 1 >= state.totalRounds
                  ? 'Ver Podio Final'
                  : `Siguiente: Ronda ${state.roundIndex + 2}`}
              </button>
            </div>
          )}

          {state.phase === 'PODIUM' && (
            <button
              onClick={() => handleJumpPhase('INTRO')}
              className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-base"
            >
              Volver a Portada
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
