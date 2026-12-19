import { useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Maximize2, Trophy, Volume2, VolumeX, Wifi, WifiOff } from 'lucide-react'
import { BrandHeader } from '../components/BrandHeader'
import { ScoreStrip } from '../components/ScoreStrip'
import { WordCloud } from '../components/WordCloud'
import { MAX_TEAMS } from '../data/versiculos'
import { useCountdown } from '../hooks/useCountdown'
import { useScreenClient } from '../hooks/useScreenClient'
import { TEAM_COLORS, type Difficulty } from '../types/game'
import { soundEngine } from '../utils/sound'
import { attachWakeLock } from '../utils/wakeLock'

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  FACIL: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  INTERMEDIO: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  DIFICIL: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
}

export function ScreenPage() {
  const [audioOn, setAudioOn] = useState(true)
  const { state, connected } = useScreenClient()

  const timerRunning =
    !state.timerPaused &&
    !state.timerExpired &&
    (state.phase === 'OPEN' || state.phase === 'GRACE' || state.phase === 'ANSWERING')

  const displayMs = useCountdown(state.timerRemainingMs, timerRunning, state.syncNonce)

  useEffect(() => attachWakeLock(), [])

  const joinUrl = useMemo(() => `${window.location.origin}/equipo`, [])

  const toggleAudio = () => {
    soundEngine.unlock()
    const next = !audioOn
    soundEngine.setEnabled(next)
    setAudioOn(next)
  }

  const toggleFullscreen = () => {
    soundEngine.unlock()
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen()
    } else {
      void document.exitFullscreen()
    }
  }

  const activeTeam = state.teams.find((t) => t.id === state.activeTeamId) ?? null
  const activeColor = activeTeam
    ? TEAM_COLORS[activeTeam.colorIndex % TEAM_COLORS.length]
    : TEAM_COLORS[0]
  const winnerTeam = state.teams.find((t) => t.id === state.winnerTeamId) ?? null
  const secondsLeft = Math.ceil(displayMs / 1000)
  const progressPct = state.timerDurationMs
    ? Math.min(100, Math.max(0, (displayMs / state.timerDurationMs) * 100))
    : 0
  const sortedTeams = [...state.teams].sort((a, b) => b.score - a.score)

  return (
    <div
      onClick={() => soundEngine.unlock()}
      className="min-h-screen w-full flex flex-col justify-between p-6 xl:p-10 overflow-hidden select-none"
    >
      <header className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="font-black italic text-2xl xl:text-3xl ov-text-gradient">
            ONEVOICE27
          </div>
          <span className="text-xs font-light tracking-[0.3em] uppercase text-[#D5D5DB]/75">
            Misión para todos
          </span>
        </div>

        {state.phase !== 'INTRO' && state.phase !== 'LOBBY' && state.phase !== 'PODIUM' && (
          <div className="flex items-center gap-3">
            <span className="text-lg xl:text-xl font-extrabold text-white">
              Ronda {state.roundIndex + 1} / {state.totalRounds}
            </span>
            <span
              className={`rounded-full border px-4 py-1 text-sm font-extrabold tracking-wider ${
                DIFFICULTY_STYLES[state.difficulty]
              }`}
            >
              {state.difficulty}
            </span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <span
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
              connected ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
            }`}
          >
            {connected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            {connected ? 'EN VIVO' : 'OFFLINE'}
          </span>
          <button
            onClick={toggleAudio}
            className="ov-card p-2.5 rounded-xl hover:bg-white/10 cursor-pointer"
            title="Audio"
          >
            {audioOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-rose-300" />}
          </button>
          <button
            onClick={toggleFullscreen}
            className="ov-card p-2.5 rounded-xl hover:bg-white/10 cursor-pointer"
            title="Pantalla completa"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center my-6 relative">
        {state.phase === 'INTRO' && (
          <div className="flex flex-col items-center gap-10 max-w-5xl w-full">
            <BrandHeader size="lg" />
            <div className="text-center">
              <div className="inline-block rounded-full border border-[#CD8BBA]/40 bg-[#CD8BBA]/15 px-6 py-2 text-lg font-bold tracking-widest uppercase text-[#CD8BBA] mb-4">
                Dinámica · Sociedad de Jóvenes
              </div>
              <h1 className="text-5xl xl:text-6xl font-black tracking-tight">
                VERSÍCULO REVUELTO
              </h1>
              <p className="text-xl text-[#D5D5DB]/85 mt-3">
                {state.bibleVersion} · 20 Versículos · Dificultad Progresiva
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 w-full">
              <div className="ov-card rounded-3xl p-6 text-center">
                <div className="text-3xl font-black text-[#CD8BBA]">1 LÍDER</div>
                <p className="text-[#D5D5DB] mt-2 text-lg">
                  Un solo dispositivo por equipo (máx. {MAX_TEAMS} equipos)
                </p>
              </div>
              <div className="ov-card rounded-3xl p-6 text-center">
                <div className="text-3xl font-black text-[#8EE0ED]">5s + 15s</div>
                <p className="text-[#D5D5DB] mt-2 text-lg">
                  5 s para ponerse de pie y 15 s para decir el versículo ordenado
                </p>
              </div>
              <div className="ov-card rounded-3xl p-6 text-center">
                <div className="text-3xl font-black text-amber-300">1 INTENTO</div>
                <p className="text-[#D5D5DB] mt-2 text-lg">
                  Si fallan, se reabre el botón para los demás equipos
                </p>
              </div>
            </div>
          </div>
        )}

        {state.phase === 'LOBBY' && (
          <div className="grid grid-cols-12 gap-10 items-center max-w-6xl w-full">
            <div className="col-span-5 ov-card rounded-3xl p-8 flex flex-col items-center gap-5">
              <span className="text-sm font-bold tracking-[0.25em] uppercase text-[#CD8BBA]">
                Solo líderes de equipo
              </span>
              <div className="bg-white p-5 rounded-3xl shadow-2xl">
                <QRCodeSVG value={joinUrl} size={290} level="M" />
              </div>
              <p className="text-center text-sm text-[#D5D5DB]/80">
                Escanea con la cámara para registrar tu equipo
              </p>
            </div>

            <div className="col-span-7 flex flex-col gap-5">
              <div className="flex items-end justify-between">
                <h2 className="text-4xl font-black">Equipos Conectados</h2>
                <span className="text-2xl font-extrabold text-[#8EE0ED] tabular-nums">
                  {state.teams.length} / {MAX_TEAMS}
                </span>
              </div>

              <div className="grid gap-4">
                {Array.from({ length: MAX_TEAMS }).map((_, idx) => {
                  const team = state.teams[idx]
                  if (!team) {
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-dashed border-white/15 bg-white/2 px-6 py-5 text-white/30 text-xl font-semibold"
                      >
                        Cupo {idx + 1} · Esperando líder...
                      </div>
                    )
                  }
                  const color = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
                  return (
                    <div
                      key={team.id}
                      className="ov-card rounded-2xl px-6 py-5 flex items-center justify-between border-l-8"
                      style={{ borderLeftColor: color.hex }}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className="w-5 h-5 rounded-full"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="text-3xl font-extrabold">{team.name}</span>
                      </div>
                      <span className="rounded-full bg-emerald-500/20 text-emerald-300 px-4 py-1 text-sm font-bold">
                        LISTO
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {state.phase === 'READY' && (
          <div className="text-center space-y-6">
            <span
              className={`inline-block rounded-full border px-6 py-2 text-xl font-extrabold tracking-widest ${
                DIFFICULTY_STYLES[state.difficulty]
              }`}
            >
              NIVEL {state.difficulty}
            </span>
            <h2 className="text-7xl xl:text-8xl font-black italic ov-text-gradient">
              RONDA {state.roundIndex + 1}
            </h2>
            <p className="text-2xl text-[#D5D5DB]">
              Líderes, manos listas en sus teléfonos...
            </p>
          </div>
        )}

        {(state.phase === 'OPEN' || state.phase === 'GRACE' || state.phase === 'ANSWERING') && (
          <div className="w-full flex flex-col items-center gap-8">
            <WordCloud
              words={state.scrambledWords}
              dimmed={state.phase === 'GRACE' || state.phase === 'ANSWERING'}
            />

            {state.phase === 'OPEN' && (
              <div className="w-full max-w-3xl space-y-3 mt-4">
                <div className="flex items-center justify-between text-xl font-bold">
                  <span className="text-[#D5D5DB]">
                    {state.timerExpired
                      ? '¡TIEMPO AGOTADO!'
                      : state.timerPaused
                        ? 'RELOJ EN PAUSA'
                        : 'BOTONES ACTIVOS — ¡ORDENEN EL VERSÍCULO!'}
                  </span>
                  <span
                    className={`text-4xl font-black tabular-nums ${
                      secondsLeft <= 5 ? 'text-rose-400 animate-pulse' : 'text-[#8EE0ED]'
                    }`}
                  >
                    {secondsLeft}s
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-100 ${
                      secondsLeft <= 5 ? 'bg-rose-500' : 'ov-bg-gradient'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {(state.phase === 'GRACE' || state.phase === 'ANSWERING') && activeTeam && (
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div
                  className="ov-card rounded-4xl p-12 max-w-3xl w-full text-center shadow-2xl border-2"
                  style={{
                    borderColor: activeColor.hex,
                    boxShadow: `0 0 80px -15px ${activeColor.hex}`,
                  }}
                >
                  <div className="text-xl font-bold uppercase tracking-[0.3em] text-[#D5D5DB]">
                    {state.phase === 'GRACE'
                      ? '¡DE PIE! PREPARÁNDOSE PARA RESPONDER'
                      : state.timerExpired
                        ? '¡TIEMPO AGOTADO!'
                        : '¡RECITEN EL VERSÍCULO AHORA!'}
                  </div>
                  <div
                    className="text-6xl xl:text-7xl font-black mt-4"
                    style={{ color: activeColor.hex }}
                  >
                    {activeTeam.name}
                  </div>
                  <div
                    className={`text-8xl xl:text-9xl font-black tabular-nums mt-6 ${
                      state.phase === 'ANSWERING' && secondsLeft <= 5
                        ? 'text-rose-400 animate-pulse'
                        : 'text-white'
                    }`}
                  >
                    {secondsLeft}s
                  </div>
                  <div className="h-4 w-full rounded-full bg-white/10 overflow-hidden mt-6">
                    <div
                      className="h-full transition-all duration-100"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor:
                          state.phase === 'GRACE'
                            ? '#4D8F9B'
                            : secondsLeft <= 5
                              ? '#FB7185'
                              : '#CD8BBA',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {state.phase === 'REVEAL' && (
          <div className="max-w-5xl w-full flex flex-col items-center gap-8 text-center">
            {winnerTeam ? (
              <div className="inline-flex items-center gap-3 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-8 py-3 text-2xl font-black text-emerald-300">
                <Trophy className="w-7 h-7" />
                +1 PUNTO PARA {winnerTeam.name.toUpperCase()}
              </div>
            ) : (
              <div className="inline-block rounded-full bg-white/10 border border-white/20 px-8 py-2 text-xl font-bold text-[#D5D5DB]">
                VERSÍCULO REVELADO · SIN PUNTO
              </div>
            )}

            <div className="ov-card rounded-4xl p-12 border border-[#CD8BBA]/40 shadow-2xl w-full">
              <p className="text-4xl xl:text-5xl font-extrabold leading-snug text-white">
                “{state.revealedText}”
              </p>
              <div className="mt-8 text-3xl font-black italic ov-text-gradient">
                {state.revealedReference}
              </div>
              <div className="mt-1 text-sm uppercase tracking-[0.3em] text-[#D5D5DB]/70">
                {state.bibleVersion}
              </div>
            </div>
          </div>
        )}

        {state.phase === 'PODIUM' && (
          <div className="max-w-4xl w-full flex flex-col items-center gap-8">
            <BrandHeader size="sm" />
            <h2 className="text-6xl font-black italic ov-text-gradient">
              TABLA FINAL
            </h2>
            <div className="w-full grid gap-4">
              {sortedTeams.map((team, idx) => {
                const color = TEAM_COLORS[team.colorIndex % TEAM_COLORS.length]
                return (
                  <div
                    key={team.id}
                    className={`ov-card rounded-3xl px-8 py-5 flex items-center justify-between border-2 ${
                      idx === 0 ? 'scale-[1.03] bg-white/10' : ''
                    }`}
                    style={{ borderColor: idx === 0 ? color.hex : 'rgba(255,255,255,0.12)' }}
                  >
                    <div className="flex items-center gap-5">
                      <span className="text-4xl font-black tabular-nums text-[#D5D5DB] w-12">
                        #{idx + 1}
                      </span>
                      <span
                        className="w-5 h-5 rounded-full"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="text-4xl font-black">{team.name}</span>
                    </div>
                    <span className="text-5xl font-black tabular-nums ov-text-gradient">
                      {team.score} pts
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>

      <footer className="min-h-14 flex items-center justify-center">
        {state.phase !== 'INTRO' &&
          state.phase !== 'LOBBY' &&
          state.phase !== 'PODIUM' && (
            <ScoreStrip
              teams={state.teams}
              failedTeamIds={state.failedTeamIds}
              activeTeamId={state.activeTeamId}
            />
          )}
      </footer>
    </div>
  )
}
