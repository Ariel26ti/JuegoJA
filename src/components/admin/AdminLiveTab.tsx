import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Pause,
  Play,
  QrCode,
  Trash2,
  Trophy,
  Unlock,
} from 'lucide-react'
import { MAX_TEAMS } from '../../data/versiculos'
import {
  TEAM_COLORS,
  type Difficulty,
  type PublicGameState,
  type VerseItem,
} from '../../types/game'

interface AdminLiveTabProps {
  state: PublicGameState
  currentVerse: VerseItem
  secondsLeft: number
  onSelectRound: (index: number) => void
  onTogglePause: () => void
  onAddExtraTime: (seconds: number) => void
  onUnlockTeam: (teamId: string) => void
  onToggleLobbyLock: () => void
  onRemoveTeam: (teamId: string) => void
}

const DIFFICULTY_BADGE: Record<Difficulty, string> = {
  FACIL: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  INTERMEDIO: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  DIFICIL: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
}

export function AdminLiveTab({
  state,
  currentVerse,
  secondsLeft,
  onSelectRound,
  onTogglePause,
  onAddExtraTime,
  onUnlockTeam,
  onToggleLobbyLock,
  onRemoveTeam,
}: AdminLiveTabProps) {
  const activeTeam = state.teams.find((t) => t.id === state.activeTeamId) ?? null
  const activeColor = activeTeam
    ? TEAM_COLORS[activeTeam.colorIndex % TEAM_COLORS.length]
    : TEAM_COLORS[0]
  const winnerTeam = state.teams.find((t) => t.id === state.winnerTeamId) ?? null
  const isTurnActive = state.phase === 'GRACE' || state.phase === 'ANSWERING'

  if (state.phase === 'INTRO') {
    return (
      <section className="ov-card rounded-3xl p-6 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl ov-bg-gradient mx-auto">
          <QrCode className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-black text-white">Portada en el proyector</h2>
          <p className="text-sm text-[#D5D5DB]/80 mt-1.5 leading-relaxed">
            Presenta la dinámica y las reglas. Cuando estés listo para recibir a los líderes, toca el botón de abajo para mostrar el QR.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="rounded-2xl bg-black/35 border border-white/10 p-3">
            <div className="text-xs text-[#D5D5DB]/70">Versículos</div>
            <div className="text-2xl font-black text-white">{state.totalRounds}</div>
          </div>
          <div className="rounded-2xl bg-black/35 border border-white/10 p-3">
            <div className="text-xs text-[#D5D5DB]/70">Equipos listos</div>
            <div className="text-2xl font-black text-[#8EE0ED]">
              {state.teams.length}/{MAX_TEAMS}
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (state.phase === 'LOBBY') {
    return (
      <section className="space-y-4">
        <div className="ov-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-white">
                Recibiendo líderes ({state.teams.length}/{MAX_TEAMS})
              </h2>
              <p className="text-xs text-[#D5D5DB]/75">
                El código QR ya está visible en el proyector
              </p>
            </div>
            <button
              onClick={onToggleLobbyLock}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl shrink-0 ${
                state.lobbyLocked
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {state.lobbyLocked ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
              {state.lobbyLocked ? 'Cerrado' : 'Abierto'}
            </button>
          </div>

          {state.teams.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 py-8 px-4 text-center text-sm text-[#D5D5DB]/65">
              Esperando a que los líderes escaneen el QR y escriban el nombre de su equipo...
            </div>
          ) : (
            <div className="space-y-2">
              {state.teams.map((team, idx) => {
                const color = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
                return (
                  <div
                    key={team.id}
                    className="rounded-2xl bg-black/35 border border-white/10 px-4 py-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-black text-[#D5D5DB]/50">#{idx + 1}</span>
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="font-bold text-base truncate">{team.name}</span>
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm(`¿Eliminar al equipo "${team.name}"?`)) {
                          onRemoveTeam(team.id)
                        }
                      }}
                      className="p-2 rounded-xl text-rose-400/80 hover:bg-rose-500/15"
                      title="Expulsar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    )
  }

  if (state.phase === 'PODIUM') {
    const sorted = [...state.teams].sort((a, b) => b.score - a.score)
    return (
      <section className="ov-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-300">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black">Podio en el proyector</h2>
            <p className="text-xs text-[#D5D5DB]/75">Posiciones finales de la dinámica</p>
          </div>
        </div>

        <div className="space-y-2">
          {sorted.map((team, idx) => {
            const color = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
            return (
              <div
                key={team.id}
                className="rounded-2xl bg-black/35 border border-white/10 px-4 py-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-lg font-black tabular-nums text-[#D5D5DB] w-7">
                    #{idx + 1}
                  </span>
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="font-bold text-base truncate">{team.name}</span>
                </div>
                <span className="text-xl font-black tabular-nums text-[#8EE0ED]">
                  {team.score} pts
                </span>
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  return (
    <div className="space-y-4">
      {isTurnActive && activeTeam && (
        <section
          className="rounded-3xl p-5 border-2 space-y-3"
          style={{
            backgroundColor: 'rgba(153, 62, 146, 0.22)',
            borderColor: activeColor.hex,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-black uppercase tracking-widest text-[#CD8BBA]">
                {state.phase === 'GRACE'
                  ? '5s de gracia · ¡De pie!'
                  : state.timerExpired
                    ? '¡Tiempo agotado!'
                    : '15s · Respondiendo'}
              </div>
              <div className="text-2xl font-black text-white mt-0.5">{activeTeam.name}</div>
            </div>
            <div
              className={`text-4xl font-black tabular-nums ${
                state.phase === 'ANSWERING' && secondsLeft <= 5
                  ? 'text-rose-400 animate-pulse'
                  : 'text-white'
              }`}
            >
              {state.timerExpired ? '0s' : `${secondsLeft}s`}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={onTogglePause}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-xs font-bold active:scale-95"
            >
              {state.timerPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              {state.timerPaused ? 'Reanudar reloj' : 'Pausar reloj'}
            </button>
            <button
              onClick={() => onAddExtraTime(5)}
              className="px-4 py-2.5 rounded-xl bg-black/35 border border-white/15 text-xs font-extrabold active:scale-95"
            >
              +5s
            </button>
          </div>
        </section>
      )}

      {state.phase === 'REVEAL' && (
        <section
          className={`rounded-2xl px-4 py-3 border text-center font-extrabold text-sm ${
            winnerTeam
              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
              : 'bg-white/10 border-white/15 text-[#D5D5DB]'
          }`}
        >
          {winnerTeam
            ? `+1 punto para ${winnerTeam.name}`
            : 'Versículo revelado sin punto'}
        </section>
      )}

      <section className="ov-card rounded-3xl p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => onSelectRound(state.roundIndex - 1)}
            disabled={state.roundIndex === 0 || isTurnActive}
            className="p-2.5 rounded-xl bg-white/10 disabled:opacity-25 active:scale-95"
            title="Ronda anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm font-black text-white">
                Ronda {state.roundIndex + 1} / {state.totalRounds}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider ${
                  DIFFICULTY_BADGE[currentVerse.difficulty]
                }`}
              >
                {currentVerse.difficulty}
              </span>
            </div>
            <div className="text-base font-black ov-text-gradient mt-0.5">
              {currentVerse.reference}
            </div>
          </div>

          <button
            onClick={() => onSelectRound(state.roundIndex + 1)}
            disabled={state.roundIndex >= state.totalRounds - 1 || isTurnActive}
            className="p-2.5 rounded-xl bg-white/10 disabled:opacity-25 active:scale-95"
            title="Siguiente ronda"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-black/45 border border-white/10 p-4">
          <div className="text-[10px] uppercase tracking-widest text-[#8EE0ED] font-bold mb-1.5">
            Respuesta correcta (solo visible para ti)
          </div>
          <p className="text-base leading-relaxed text-white font-semibold">
            “{currentVerse.text}”
          </p>
        </div>

        {state.phase === 'OPEN' && (
          <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#D5D5DB]/80 font-bold">
                {state.timerExpired
                  ? 'Tiempo agotado'
                  : state.timerPaused
                    ? 'Reloj en pausa'
                    : 'Esperando pulsador'}
              </div>
              <div
                className={`text-3xl font-black tabular-nums ${
                  state.timerExpired || secondsLeft <= 5 ? 'text-rose-400' : 'text-[#8EE0ED]'
                }`}
              >
                {state.timerExpired ? '0s' : `${secondsLeft}s`}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onTogglePause}
                className="p-3 rounded-xl bg-white/10 text-white active:scale-95"
                title="Pausar o reanudar"
              >
                {state.timerPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
              <button
                onClick={() => onAddExtraTime(15)}
                className="px-3.5 py-3 rounded-xl bg-white/10 text-xs font-extrabold active:scale-95"
              >
                +15s
              </button>
            </div>
          </div>
        )}
      </section>

      {state.teams.length > 0 && (
        <section className="ov-card rounded-2xl p-3.5 space-y-2">
          <div className="text-[11px] uppercase tracking-wider font-bold text-[#D5D5DB]/75">
            Estado en esta ronda
          </div>
          <div className="flex flex-wrap gap-2">
            {state.teams.map((team) => {
              const color = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
              const isFailed = state.failedTeamIds.includes(team.id)
              const isCurrent = state.activeTeamId === team.id

              return (
                <button
                  key={team.id}
                  type="button"
                  disabled={!isFailed}
                  onClick={() => {
                    if (isFailed) onUnlockTeam(team.id)
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                    isCurrent
                      ? 'bg-white/20 border-white text-white'
                      : isFailed
                        ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                        : 'bg-black/30 border-white/10 text-white'
                  }`}
                  title={isFailed ? 'Toca para desbloquear en esta ronda' : undefined}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className={isFailed ? 'line-through' : ''}>{team.name}</span>
                  <span className="text-[#8EE0ED] tabular-nums">{team.score}</span>
                  {isFailed && <Lock className="w-3 h-3 text-rose-300" />}
                </button>
              )
            })}
          </div>
          {state.failedTeamIds.length > 0 && (
            <p className="text-[11px] text-[#D5D5DB]/60">
              Toca un equipo bloqueado si necesitas rehabilitarlo en esta ronda.
            </p>
          )}
        </section>
      )}
    </div>
  )
}
