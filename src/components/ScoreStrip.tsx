import { Lock } from 'lucide-react'
import { TEAM_COLORS, type Team } from '../types/game'

interface ScoreStripProps {
  teams: Team[]
  failedTeamIds: string[]
  activeTeamId: string | null
}

export function ScoreStrip({
  teams,
  failedTeamIds,
  activeTeamId,
}: ScoreStripProps) {
  if (teams.length === 0) return null

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {teams.map((team) => {
        const palette = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
        const isFailed = failedTeamIds.includes(team.id)
        const isActive = activeTeamId === team.id

        return (
          <div
            key={team.id}
            className={`flex items-center gap-3 rounded-2xl px-4 py-2 border transition-all ${
              isActive
                ? 'scale-105 bg-white/15 border-white shadow-lg'
                : isFailed
                  ? 'opacity-40 bg-black/30 border-white/10 line-through'
                  : 'ov-card'
            }`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0"
              style={{ backgroundColor: palette.hex }}
            />
            <span className="font-bold text-lg text-white">{team.name}</span>
            {isFailed && <Lock className="w-4 h-4 text-[#FB7185]"/>}
            <span className="ml-1 rounded-lg bg-white/10 px-2.5 py-0.5 text-lg font-black tabular-nums text-white">
              {team.score}
            </span>
          </div>
        )
      })}
    </div>
  )
}