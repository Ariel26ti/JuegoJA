import { Hand, Lock, Minus, Plus, Trash2, Unlock, Users } from 'lucide-react'
import { MAX_TEAMS } from '../../data/versiculos'
import { TEAM_COLORS, type PublicGameState } from '../../types/game'

interface AdminTeamsTabProps {
  state: PublicGameState
  onToggleLobbyLock: () => void
  onAdjustScore: (teamId: string, delta: number) => void
  onManualSelectTeam: (teamId: string) => void
  onUnlockTeam: (teamId: string) => void
  onRemoveTeam: (teamId: string) => void
}

export function AdminTeamsTab({
  state,
  onToggleLobbyLock,
  onAdjustScore,
  onManualSelectTeam,
  onUnlockTeam,
  onRemoveTeam,
}: AdminTeamsTabProps) {
  return (
    <section className="space-y-4">
      <div className="ov-card rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#8EE0ED]">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-sm">
              Equipos ({state.teams.length}/{MAX_TEAMS})
            </div>
            <div className="text-xs text-[#D5D5DB]/70">
              {state.lobbyLocked ? 'Registro bloqueado' : 'Pueden unirse con el QR'}
            </div>
          </div>
        </div>
        <button
          onClick={onToggleLobbyLock}
          className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl ${
            state.lobbyLocked
              ? 'bg-amber-500/20 text-amber-300'
              : 'bg-emerald-500/20 text-emerald-300'
          }`}
        >
          {state.lobbyLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
          {state.lobbyLocked ? 'Abrir' : 'Cerrar'}
        </button>
      </div>

      {state.teams.length === 0 ? (
        <div className="ov-card rounded-2xl p-8 text-center text-sm text-[#D5D5DB]/70">
          Todavía no hay equipos conectados. Muestra el QR desde la pestaña En Vivo.
        </div>
      ) : (
        <div className="space-y-3">
          {state.teams.map((team) => {
            const color = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
            const isFailed = state.failedTeamIds.includes(team.id)

            return (
              <div
                key={team.id}
                className="ov-card rounded-2xl p-4 space-y-3 border-l-4"
                style={{ borderLeftColor: color.hex }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span
                      className={`font-extrabold text-base truncate ${
                        isFailed ? 'line-through opacity-55' : 'text-white'
                      }`}
                    >
                      {team.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onAdjustScore(team.id, -1)}
                      className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center active:scale-95"
                      title="Restar 1 punto"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-9 text-center text-lg font-black tabular-nums">
                      {team.score}
                    </span>
                    <button
                      onClick={() => onAdjustScore(team.id, 1)}
                      className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center active:scale-95"
                      title="Sumar 1 punto"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    {isFailed && (
                      <button
                        onClick={() => onUnlockTeam(team.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold active:scale-95"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        Desbloquear ronda
                      </button>
                    )}
                    {state.phase === 'OPEN' && !isFailed && (
                      <button
                        onClick={() => onManualSelectTeam(team.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#4D8F9B]/25 text-[#8EE0ED] text-xs font-bold active:scale-95"
                      >
                        <Hand className="w-3.5 h-3.5" />
                        Dar turno manual
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      if (window.confirm(`¿Eliminar al equipo "${team.name}"?`)) {
                        onRemoveTeam(team.id)
                      }
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-rose-400/85 hover:bg-rose-500/15 text-xs font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Quitar
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
