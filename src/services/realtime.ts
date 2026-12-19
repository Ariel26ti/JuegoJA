import { createClient, type RealtimeChannel } from '@supabase/supabase-js'

export const DEFAULT_ROOM_CODE = 'ONEVOICE27'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!, {
      realtime: {
        params: {
          eventsPerSecond: 20,
        },
      },
    })
  : null

export function createRoomChannel(roomCode = DEFAULT_ROOM_CODE): RealtimeChannel | null {
  if (!supabase) return null
  return supabase.channel(`onevoice27-${roomCode.toUpperCase()}`, {
    config: {
      broadcast: { self: false },
    },
  })
}
