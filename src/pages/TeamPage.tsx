import { useEffect, useState } from 'react'
import { Check, Hand, Lock, LogOut, Trophy, Wifi, WifiOff } from 'lucide-react'
import { BrandHeader } from '../components/BrandHeader'
import { MAX_TEAMS } from '../data/versiculos'
import { useCountdown } from '../hooks/useCountdown'
import { useTeamClient } from '../hooks/useTeamClient'
import { TEAM_COLORS } from '../types/game'
import { attachWakeLock } from '../utils/wakeLock'

export function TeamPage() {
  const [nameInput, setNameInput] = useState('')
  const [colorIndex, setColorIndex] = useState(0)

  const { state, connected, myTeam, joinTeam, sendBuzz, leaveTeam } = useTeamClient()

  const timerRunning = Boolean(
    state &&
      !state.timerPaused &&
      !state.timerExpired &&
      (state.phase === 'GRACE' || state.phase === 'ANSWERING')
  )

  const displayMs = useCountdown(
    state?.timerRemainingMs ?? 0,
    timerRunning,
    state?.syncNonce ?? 0
  )
  const secondsLeft = Math.ceil(displayMs / 1000)

  useEffect(() => attachWakeLock(), [])

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameInput.trim()) return
    joinTeam(nameInput, colorIndex)
  }

  if (!myTeam) {
    const lobbyFull = (state?.teams.length ?? 0) >= MAX_TEAMS
    const lobbyClosed = Boolean(state?.lobbyLocked)

    return (
      <main className="h-dvh max-w-md mx-auto flex flex-col items-center justify-center p-6 overflow-hidden">
        <form
          onSubmit={handleJoinSubmit}
          className="ov-card rounded-3xl p-6 w-full flex flex-col gap-5"
        >
          <BrandHeader size="sm" />

          <div className="text-center">
            <h1 className="text-2xl font-black">Registro de Líder</h1>
            <p className="text-xs text-[#D5D5DB]/80 mt-1">
              Un solo dispositivo por equipo (máx. {MAX_TEAMS} equipos)
            </p>
          </div>

          {lobbyClosed || lobbyFull ? (
            <div className="rounded-2xl bg-rose-500/20 border border-rose-400/40 p-4 text-sm text-rose-200 font-semibold text-center">
              {lobbyFull
                ? 'Ya se completaron los 5 equipos permitidos.'
                : 'El registro de equipos está cerrado por el moderador.'}
            </div>
          ) : (
            <>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#D5D5DB]">
                  Nombre del equipo
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ej: Los Valientes"
                  maxLength={18}
                  required
                  className="mt-1.5 w-full rounded-2xl bg-black/40 border border-white/20 py-3.5 px-4 text-lg font-bold focus:outline-none focus:border-[#CD8BBA]"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#D5D5DB]">
                  Color del equipo
                </label>
                <div className="flex items-center justify-between gap-2 mt-2">
                  {TEAM_COLORS.map((c, idx) => (
                    <button
                      type="button"
                      key={c.name}
                      onClick={() => setColorIndex(idx)}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition ${
                        colorIndex === idx ? 'ring-3 ring-white scale-110' : 'opacity-70'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {colorIndex === idx && <Check className="w-6 h-6 text-[#07001E]" />}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!connected}
                className="w-full ov-bg-gradient rounded-2xl py-4 font-black text-lg disabled:opacity-40"
              >
                {connected ? 'Unirme al Juego' : 'Conectando...'}
              </button>
            </>
          )}
        </form>
      </main>
    )
  }

  const myColor = TEAM_COLORS[myTeam.colorIndex % TEAM_COLORS.length]
  const isMyTurn = state?.activeTeamId === myTeam.id
  const isFailedThisRound = Boolean(state?.failedTeamIds.includes(myTeam.id))
  const otherTeam =
    state?.activeTeamId && !isMyTurn
      ? state.teams.find((t) => t.id === state.activeTeamId) ?? null
      : null

  const fullBgClass =
    isMyTurn && state?.phase === 'GRACE'
      ? 'bg-gradient-to-b from-[#1E64A0] to-[#07001E]'
      : isMyTurn && state?.phase === 'ANSWERING'
        ? secondsLeft <= 5
          ? 'bg-gradient-to-b from-rose-600 to-[#07001E]'
          : 'bg-gradient-to-b from-[#993E92] to-[#07001E]'
        : ''

  return (
    <div
      className={`h-dvh w-full max-w-md mx-auto flex flex-col justify-between p-5 overflow-hidden select-none transition-colors duration-300 ${fullBgClass}`}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-4 h-4 rounded-full shrink-0"
            style={{ backgroundColor: myColor.hex }}
          />
          <span className="font-black text-lg truncate">{myTeam.name}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded-xl bg-white/10 px-3 py-1 text-sm font-black tabular-nums">
            {myTeam.score} pts
          </span>
          <span
            className={`p-1.5 rounded-lg ${
              connected ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {connected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
          </span>
          <button
            onClick={leaveTeam}
            className="p-1.5 rounded-lg bg-white/5 text-[#D5D5DB]"
            title="Salir"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center">
        {(!state || state.phase === 'INTRO' || state.phase === 'LOBBY') && (
          <div className="ov-card rounded-3xl p-8 w-full space-y-3">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#8EE0ED]">
              Equipo registrado
            </div>
            <h2 className="text-3xl font-black">¡Listos!</h2>
            <p className="text-sm text-[#D5D5DB]/80">
              Mantén esta pantalla encendida y atenta al proyector.
            </p>
          </div>
        )}

        {state?.phase === 'READY' && (
          <div className="ov-card rounded-3xl p-8 w-full space-y-3">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#CD8BBA]">
              Ronda {state.roundIndex + 1} · {state.difficulty}
            </div>
            <h2 className="text-3xl font-black">¡Prepárense!</h2>
            <p className="text-sm text-[#D5D5DB]/80">
              El botón se activará cuando aparezca el versículo.
            </p>
          </div>
        )}

        {state?.phase === 'OPEN' && !isFailedThisRound && (
          <div className="flex flex-col items-center gap-6">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#8EE0ED]">
              Ronda {state.roundIndex + 1} · Botón activo
            </div>
            <button
              onClick={sendBuzz}
              disabled={state.timerExpired || state.timerPaused}
              className="w-64 h-64 rounded-full ov-bg-gradient shadow-[0_0_70px_-10px_#CD8BBA] border-4 border-white/40 flex flex-col items-center justify-center gap-2 active:scale-90 transition-transform disabled:opacity-35"
            >
              <Hand className="w-16 h-16 text-white" />
              <span className="text-3xl font-black tracking-tight text-white">
                ¡RESUELTO!
              </span>
            </button>
            <p className="text-xs text-[#D5D5DB]/80 max-w-xs">
              Toca apenas tu equipo tenga el versículo listo para recitarlo.
            </p>
          </div>
        )}

        {state?.phase === 'OPEN' && isFailedThisRound && (
          <div className="ov-card rounded-3xl p-8 w-full border border-rose-500/40 space-y-3">
            <Lock className="w-14 h-14 text-rose-400 mx-auto" />
            <h2 className="text-2xl font-black text-rose-300">Bloqueado en esta ronda</h2>
            <p className="text-sm text-[#D5D5DB]/80">
              Ya tuvieron su intento en este versículo. Volverán a jugar en la siguiente ronda.
            </p>
          </div>
        )}

        {(state?.phase === 'GRACE' || state?.phase === 'ANSWERING') && isMyTurn && (
          <div className="space-y-4">
            <div className="inline-block rounded-full bg-white/20 px-5 py-1.5 text-sm font-black tracking-widest uppercase">
              {state.phase === 'GRACE' ? '¡DE PIE AHORA!' : '¡DI EL VERSÍCULO!'}
            </div>
            <div className="text-8xl font-black tabular-nums">
              {state.timerExpired ? '0s' : `${secondsLeft}s`}
            </div>
            <p className="text-base font-bold text-white/90">
              {state.phase === 'GRACE'
                ? 'Tienes 5 segundos para levantarte...'
                : state.timerExpired
                  ? '¡Tiempo agotado!'
                  : 'Recita el versículo completo en voz alta'}
            </p>
          </div>
        )}

        {(state?.phase === 'GRACE' || state?.phase === 'ANSWERING') && !isMyTurn && (
          <div className="ov-card rounded-3xl p-8 w-full space-y-3">
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#D5D5DB]/70">
              Turno en curso
            </div>
            <h2 className="text-2xl font-black">
              Respondiendo: {otherTeam?.name ?? 'Otro equipo'}
            </h2>
            <p className="text-sm text-[#D5D5DB]/80">
              Si fallan, tu botón volverá a habilitarse.
            </p>
          </div>
        )}

        {state?.phase === 'REVEAL' && (
          <div className="ov-card rounded-3xl p-7 w-full space-y-3">
            {state.winnerTeamId === myTeam.id ? (
              <>
                <Trophy className="w-14 h-14 text-emerald-400 mx-auto" />
                <h2 className="text-3xl font-black text-emerald-300">¡+1 PUNTO!</h2>
              </>
            ) : (
              <h2 className="text-2xl font-black">Versículo revelado</h2>
            )}
            <p className="text-sm font-bold ov-text-gradient">
              {state.revealedReference}
            </p>
          </div>
        )}

        {state?.phase === 'PODIUM' && (
          <div className="ov-card rounded-3xl p-8 w-full space-y-3">
            <Trophy className="w-14 h-14 text-amber-300 mx-auto" />
            <h2 className="text-3xl font-black">¡Fin de la Dinámica!</h2>
            <p className="text-lg font-bold text-[#8EE0ED]">
              Puntaje final: {myTeam.score} pts
            </p>
          </div>
        )}
      </main>

      <footer className="text-center text-[11px] uppercase tracking-[0.3em] text-[#D5D5DB]/50">
        OneVoice27 · Misión para todos
      </footer>
    </div>
  )
}
