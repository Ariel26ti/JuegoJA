import { Monitor, QrCode, RefreshCw, RotateCcw, Trash2, Trophy } from 'lucide-react'
import { VERSICULOS } from '../../data/versiculos'
import type { Difficulty, GamePhase, PublicGameState } from '../../types/game'

interface AdminRoundsTabProps {
  state: PublicGameState
  onSelectRound: (index: number) => void
  onSetPhase: (phase: GamePhase) => void
  onForceSync: () => void
  onResetScores: () => void
  onResetAll: () => void
}

const DIFFICULTY_DOT: Record<Difficulty, string> = {
  FACIL: 'bg-emerald-400',
  INTERMEDIO: 'bg-amber-400',
  DIFICIL: 'bg-rose-400',
}

export function AdminRoundsTab({
  state,
  onSelectRound,
  onSetPhase,
  onForceSync,
  onResetScores,
  onResetAll,
}: AdminRoundsTabProps) {
  return (
    <div className="space-y-5">
      <section className="ov-card rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#D5D5DB]/75">
          Pantallas rápidas del proyector
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onSetPhase('INTRO')}
            className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-bold ${
              state.phase === 'INTRO'
                ? 'ov-bg-gradient border-transparent text-white'
                : 'bg-black/30 border-white/10 text-[#D5D5DB]'
            }`}
          >
            <Monitor className="w-4 h-4" />
            Portada
          </button>
          <button
            onClick={() => onSetPhase('LOBBY')}
            className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-bold ${
              state.phase === 'LOBBY'
                ? 'ov-bg-gradient border-transparent text-white'
                : 'bg-black/30 border-white/10 text-[#D5D5DB]'
            }`}
          >
            <QrCode className="w-4 h-4" />
            Código QR
          </button>
          <button
            onClick={() => onSetPhase('PODIUM')}
            className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-bold ${
              state.phase === 'PODIUM'
                ? 'ov-bg-gradient border-transparent text-white'
                : 'bg-black/30 border-white/10 text-[#D5D5DB]'
            }`}
          >
            <Trophy className="w-4 h-4" />
            Podio
          </button>
        </div>
      </section>

      <section className="ov-card rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#D5D5DB]/75">
          Saltar a un versículo ({VERSICULOS.length})
        </div>
        <div className="space-y-1.5">
          {VERSICULOS.map((verse, idx) => {
            const isCurrent = idx === state.roundIndex
            return (
              <button
                key={verse.id}
                onClick={() => onSelectRound(idx)}
                className={`w-full text-left rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-3 active:scale-[0.99] transition ${
                  isCurrent
                    ? 'bg-[#993E92]/25 border-[#CD8BBA] text-white'
                    : 'bg-black/30 border-white/10 text-[#D5D5DB]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-black tabular-nums w-5 text-white/60">
                    {verse.id}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-white truncate">
                      {verse.reference}
                    </div>
                    <div className="text-[11px] text-[#D5D5DB]/65 truncate">
                      {verse.text}
                    </div>
                  </div>
                </div>
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${DIFFICULTY_DOT[verse.difficulty]}`}
                  title={verse.difficulty}
                />
              </button>
            )
          })}
        </div>
      </section>

      <section className="ov-card rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#D5D5DB]/75">
          Mantenimiento de sala
        </div>
        <button
          onClick={onForceSync}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-xs font-bold text-white active:scale-95"
        >
          <RefreshCw className="w-4 h-4" />
          Resincronizar proyector ahora
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              if (window.confirm('¿Reiniciar todos los puntajes a 0 conservando los equipos?')) {
                onResetScores()
              }
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 border border-white/10 py-3 text-xs font-bold text-[#D5D5DB]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar puntos
          </button>
          <button
            onClick={() => {
              if (window.confirm('¿Borrar equipos y reiniciar toda la partida desde cero?')) {
                onResetAll()
              }
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-400/30 py-3 text-xs font-bold text-rose-300"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Reiniciar todo
          </button>
        </div>
      </section>
    </div>
  )
}
