import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Trophy,
  Unlock,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react'
import { BrandHeader } from '../components/BrandHeader'
import { MAX_TEAMS } from '../data/versiculos'
import { useAdminGame } from '../hooks/useAdminGame'
import { useCountdown } from '../hooks/useCountdown'
import { isSupabaseConfigured } from '../services/realtime'
import { TEAM_COLORS } from '../types/game'
import { attachWakeLock } from '../utils/wakeLock'

const ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN as string | undefined) || '2727'

export function AdminPage() {
  const [authorized, setAuthorized] = useState(
    () => sessionStorage.getItem('onevoice27_admin_ok') === '1'
  )
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)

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

  const handleResetScores = () => {
    if (window.confirm('¿Reiniciar todos los puntajes a 0 conservando los equipos?')) {
      resetScores()
    }
  }

  const handleResetAll = () => {
    if (window.confirm('¿Reiniciar toda la partida y borrar los equipos conectados?')) {
      resetAll()
    }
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
            placeholder="PIN (4 dígitos)"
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

  const activeTeam = state.teams.find((t) => t.id === state.activeTeamId) ?? null

  return (
    <div className="min-h-dvh max-w-md mx-auto flex flex-col pb-28">
      <header className="sticky top-0 z-20 bg-[#07001E]/95 backdrop-blur border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div>
          <div className="font-black italic text-base ov-text-gradient">ONEVOICE27 ADMIN</div>
          <div className="text-[11px] text-[#D5D5DB]/75">
            Control directo del proyector
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`p-2 rounded-xl ${
              connected ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
            }`}
          >
            {connected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
          </span>
          <button
            onClick={forceSync}
            className="p-2 rounded-xl bg-white/10 text-white active:scale-95"
            title="Resincronizar proyector"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {!isSupabaseConfigured && (
        <div className="mx-4 mt-3 rounded-2xl bg-rose-500/20 border border-rose-400/40 p-3 text-xs text-rose-200">
          Falta configurar <strong>VITE_SUPABASE_URL</strong> y{' '}
          <strong>VITE_SUPABASE_PUBLISHABLE_KEY</strong> en <code>.env</code>.
        </div>
      )}

      <main className="flex-1 p-4 flex flex-col gap-4">
        <div className="grid grid-cols-4 gap-2 text-xs font-bold">
          {(['INTRO', 'LOBBY', 'READY', 'PODIUM'] as const).map((p) => (
            <button
              key={p}
              onClick={() => (p === 'READY' ? selectRound(state.roundIndex) : setPhase(p))}
              className={`py-2.5 rounded-xl border ${
                state.phase === p
                  ? 'ov-bg-gradient border-transparent text-white'
                  : 'bg-white/5 border-white/10 text-[#D5D5DB]'
              }`}
            >
              {p === 'INTRO' ? 'Portada' : p === 'LOBBY' ? 'QR' : p === 'READY' ? 'Juego' : 'Podio'}
            </button>
          ))}
        </div>

        <section className="ov-card rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => selectRound(state.roundIndex - 1)}
              disabled={state.roundIndex === 0}
              className="p-2 rounded-xl bg-white/10 disabled:opacity-30"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="text-center">
              <div className="text-xs uppercase tracking-widest text-[#CD8BBA] font-bold">
                Ronda {state.roundIndex + 1} / {state.totalRounds} · {currentVerse.difficulty}
              </div>
              <div className="text-base font-black text-white mt-0.5">
                {currentVerse.reference}
              </div>
            </div>

            <button
              onClick={() => selectRound(state.roundIndex + 1)}
              disabled={state.roundIndex >= state.totalRounds - 1}
              className="p-2 rounded-xl bg-white/10 disabled:opacity-30"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="rounded-xl bg-black/40 border border-white/10 p-3.5">
            <div className="text-[10px] uppercase tracking-widest text-[#8EE0ED] font-bold mb-1">
              Respuesta privada (RVR95)
            </div>
            <p className="text-sm leading-relaxed text-white font-medium">
              {currentVerse.text}
            </p>
          </div>

          {(state.phase === 'OPEN' || state.phase === 'GRACE' || state.phase === 'ANSWERING') && (
            <div className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#D5D5DB]">
                  {state.phase === 'GRACE'
                    ? 'Gracia (De pie)'
                    : state.phase === 'ANSWERING'
                      ? 'Respondiendo'
                      : 'Buscando'}
                </div>
                <div
                  className={`text-2xl font-black tabular-nums ${
                    state.timerExpired ? 'text-rose-400' : 'text-white'
                  }`}
                >
                  {state.timerExpired ? '0s · TIEMPO' : `${secondsLeft}s`}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={togglePause}
                  className="p-2.5 rounded-xl bg-white/10 text-white active:scale-95"
                >
                  {state.timerPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => addExtraTime(state.phase === 'OPEN' ? 15 : 5)}
                  className="px-3 py-2 rounded-xl bg-white/10 text-xs font-extrabold active:scale-95"
                >
                  +{state.phase === 'OPEN' ? '15s' : '5s'}
                </button>
              </div>
            </div>
          )}
        </section>

        {(state.phase === 'GRACE' || state.phase === 'ANSWERING') && activeTeam && (
          <section className="rounded-2xl p-4 bg-[#993E92]/25 border-2 border-[#CD8BBA] space-y-2 text-center">
            <div className="text-xs font-bold uppercase tracking-widest text-[#CD8BBA]">
              {state.phase === 'GRACE' ? '¡Poniéndose de pie! (5s)' : '¡Recitando versículo! (15s)'}
            </div>
            <div className="text-2xl font-black text-white">{activeTeam.name}</div>
          </section>
        )}

        <section className="ov-card rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-sm uppercase tracking-wider text-[#D5D5DB]">
              Equipos ({state.teams.length}/{MAX_TEAMS})
            </h2>
            <button
              onClick={toggleLobbyLock}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl ${
                state.lobbyLocked
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {state.lobbyLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              {state.lobbyLocked ? 'Lobby cerrado' : 'Lobby abierto'}
            </button>
          </div>

          {state.teams.length === 0 ? (
            <p className="text-xs text-[#D5D5DB]/70 text-center py-4">
              Pasa a la vista QR para que los líderes escaneen y registren su equipo.
            </p>
          ) : (
            <div className="space-y-2">
              {state.teams.map((team) => {
                const color = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
                const isFailed = state.failedTeamIds.includes(team.id)

                return (
                  <div
                    key={team.id}
                    className="rounded-xl bg-black/35 border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span
                        className={`font-bold text-sm truncate ${
                          isFailed ? 'line-through opacity-50' : 'text-white'
                        }`}
                      >
                        {team.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isFailed && (
                        <button
                          onClick={() => unlockTeamInRound(team.id)}
                          className="text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300"
                        >
                          Desbloquear
                        </button>
                      )}
                      {state.phase === 'OPEN' && !isFailed && (
                        <button
                          onClick={() => manualSelectTeam(team.id)}
                          className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[#4D8F9B]/25 text-[#8EE0ED]"
                        >
                          Turno
                        </button>
                      )}
                      <button
                        onClick={() => adjustScore(team.id, -1)}
                        className="w-7 h-7 rounded-lg bg-white/10 font-bold text-sm"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-black tabular-nums text-sm">
                        {team.score}
                      </span>
                      <button
                        onClick={() => adjustScore(team.id, 1)}
                        className="w-7 h-7 rounded-lg bg-white/10 font-bold text-sm"
                      >
                        <Plus className="w-3.5 h-3.5 mx-auto" />
                      </button>
                      <button
                        onClick={() => removeTeam(team.id)}
                        className="p-1.5 text-rose-400/80"
                        title="Eliminar equipo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <div className="flex gap-2">
          <button
            onClick={handleResetScores}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white/5 border border-white/10 py-3 text-xs font-bold text-[#D5D5DB]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar puntos
          </button>
          <button
            onClick={handleResetAll}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-400/30 py-3 text-xs font-bold text-rose-300"
          >
            Reiniciar todo
          </button>
        </div>
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 bg-[#07001E]/95 backdrop-blur border-t border-white/15 p-3">
        <div className="max-w-md mx-auto">
          {state.phase === 'INTRO' && (
            <button
              onClick={() => setPhase('LOBBY')}
              className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-base active:scale-[0.98]"
            >
              Mostrar QR y Recibir Equipos
            </button>
          )}

          {state.phase === 'LOBBY' && (
            <button
              onClick={() => selectRound(0)}
              disabled={state.teams.length === 0}
              className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-base disabled:opacity-40 active:scale-[0.98]"
            >
              Iniciar Ronda 1 ({state.teams.length} equipos)
            </button>
          )}

          {state.phase === 'READY' && (
            <button
              onClick={startRound}
              className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-lg active:scale-[0.98]"
            >
              LANZAR VERSÍCULO {state.roundIndex + 1}
            </button>
          )}

          {state.phase === 'OPEN' && (
            <button
              onClick={revealWithoutPoint}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-white/15 border border-white/20 py-4 font-extrabold text-base active:scale-[0.98]"
            >
              <Eye className="w-5 h-5" />
              Revelar Versículo (Sin punto)
            </button>
          )}

          {(state.phase === 'GRACE' || state.phase === 'ANSWERING') && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={markIncorrect}
                className="flex items-center justify-center gap-2 rounded-2xl bg-rose-600 py-4 font-black text-base text-white active:scale-95"
              >
                <XCircle className="w-6 h-6" />
                INCORRECTO
              </button>
              <button
                onClick={markCorrect}
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 font-black text-base text-white active:scale-95"
              >
                <CheckCircle2 className="w-6 h-6" />
                CORRECTO +1
              </button>
            </div>
          )}

          {state.phase === 'REVEAL' && (
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setPhase('PODIUM')}
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-white/10 py-4 font-bold text-sm"
              >
                <Trophy className="w-4 h-4 text-amber-300" />
                Podio
              </button>
              <button
                onClick={nextRound}
                className="col-span-2 ov-bg-gradient rounded-2xl py-4 font-black text-base active:scale-[0.98]"
              >
                {state.roundIndex + 1 >= state.totalRounds
                  ? 'Ver Podio Final'
                  : `Siguiente (Ronda ${state.roundIndex + 2})`}
              </button>
            </div>
          )}

          {state.phase === 'PODIUM' && (
            <button
              onClick={() => setPhase('INTRO')}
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
