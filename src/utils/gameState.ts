import { BIBLE_VERSION_LABEL, VERSICULOS } from '../data/versiculos'
import { DEFAULT_ROOM_CODE } from '../services/realtime'
import type { PublicGameState } from '../types/game'
import { scrambleVerseWords } from './scramble'

export function buildInitialState(): PublicGameState {
  const verse = VERSICULOS[0]
  return {
    roomCode: DEFAULT_ROOM_CODE,
    phase: 'INTRO',
    lobbyLocked: false,
    teams: [],
    roundIndex: 0,
    totalRounds: VERSICULOS.length,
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
    bibleVersion: BIBLE_VERSION_LABEL,
    syncNonce: 1,
    lastEvent: 'NONE',
  }
}
