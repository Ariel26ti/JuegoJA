export type Difficulty = 'FACIL' | 'INTERMEDIO' | 'DIFICIL'

export type GamePhase =
  | 'INTRO'
  | 'LOBBY'
  | 'READY'
  | 'OPEN'
  | 'GRACE'
  | 'ANSWERING'
  | 'REVEAL'
  | 'PODIUM'

export interface VerseItem {
  id: number
  difficulty: Difficulty
  reference: string
  text: string
  searchSeconds: number
}

export interface Team {
  id: string
  name: string
  colorIndex: number
  score: number
}

export interface TeamColor {
  name: string
  hex: string
  badgeClass: string
  ringClass: string
}

export const TEAM_COLORS: TeamColor[] = [
  { name: 'Rosa', hex: '#CD8BBA', badgeClass: 'bg-[#CD8BBA]/20 text-[#CD8BBA] border-[#CD8BBA]/50', ringClass: 'ring-[#CD8BBA]' },
  { name: 'Violeta', hex: '#9B6BFF', badgeClass: 'bg-[#9B6BFF]/20 text-[#C4A6FF] border-[#9B6BFF]/50', ringClass: 'ring-[#9B6BFF]' },
  { name: 'Azul', hex: '#3B82F6', badgeClass: 'bg-[#3B82F6]/20 text-[#93C5FD] border-[#3B82F6]/50', ringClass: 'ring-[#3B82F6]' },
  { name: 'Teal', hex: '#4D8F9B', badgeClass: 'bg-[#4D8F9B]/25 text-[#8EE0ED] border-[#4D8F9B]/50', ringClass: 'ring-[#4D8F9B]' },
  { name: 'Ámbar', hex: '#FBBF24', badgeClass: 'bg-[#FBBF24]/20 text-[#FDE68A] border-[#FBBF24]/50', ringClass: 'ring-[#FBBF24]' },
]

export interface PublicGameState {
  roomCode: string
  phase: GamePhase
  lobbyLocked: boolean
  teams: Team[]
  roundIndex: number
  totalRounds: number
  difficulty: Difficulty
  scrambledWords: string[]
  failedTeamIds: string[]
  activeTeamId: string | null
  winnerTeamId: string | null
  timerRemainingMs: number
  timerDurationMs: number
  timerPaused: boolean
  timerExpired: boolean
  revealedText: string | null
  revealedReference: string | null
  bibleVersion: string
  syncNonce: number
  lastEvent: 'NONE' | 'BUZZ' | 'ANSWER_START' | 'CORRECT' | 'WRONG' | 'TIME_UP'
}

export interface JoinTeamPayload {
  teamId: string
  name: string
  colorIndex: number
}

export interface BuzzPayload {
  teamId: string
  roundIndex: number
}