import { useState, useEffect, useCallback, useRef } from 'react'
import { getSessions } from '../lib/api'
import type { Session } from '../types/openclaw'

export interface ActivityEntry {
  timestamp: number
  session: string
  action: string
  status: 'success' | 'error' | 'pending' | 'info'
  details?: string
}

/**
 * Hook that generates activity entries by monitoring session changes.
 * Polls sessions and compares with previous state to detect changes.
 */
export function useActivityLog(maxItems = 20, refreshInterval = 10000) {
  const [entries, setEntries] = useState<ActivityEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const previousSessions = useRef<Map<string, Session>>(new Map())
  const isFirstRun = useRef(true)

  const refresh = useCallback(async () => {
    try {
      const sessions = await getSessions(50)
      const currentMap = new Map(sessions.map(s => [s.key, s]))
      const newEntries: ActivityEntry[] = []

      // Skip generating entries on first run (just store state)
      if (!isFirstRun.current) {
        // Check for new sessions
        for (const [key, session] of currentMap) {
          const prev = previousSessions.current.get(key)
          
          if (!prev) {
            // New session started
            newEntries.push({
              timestamp: session.updatedAt,
              session: session.displayName || session.label || session.channel,
              action: 'session_start',
              status: 'success',
              details: `Started on ${session.channel}`
            })
          } else if (session.updatedAt > prev.updatedAt) {
            // Session had activity
            const tokenDiff = (session.totalTokens ?? 0) - (prev.totalTokens ?? 0)
            newEntries.push({
              timestamp: session.updatedAt,
              session: session.displayName || session.label || session.channel,
              action: 'message',
              status: 'info',
              details: tokenDiff > 0 ? `+${tokenDiff.toLocaleString()} tokens` : 'Activity detected'
            })
          }
        }

        // Check for ended sessions
        for (const [key, prev] of previousSessions.current) {
          if (!currentMap.has(key)) {
            newEntries.push({
              timestamp: Date.now(),
              session: prev.displayName || prev.label || prev.channel,
              action: 'session_end',
              status: 'info',
              details: 'Session ended'
            })
          }
        }
      }

      isFirstRun.current = false
      previousSessions.current = currentMap

      // Add new entries and keep only maxItems
      if (newEntries.length > 0) {
        setEntries(prev => {
          const combined = [...newEntries, ...prev]
          return combined.slice(0, maxItems)
        })
      }

      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch activity')
    } finally {
      setLoading(false)
    }
  }, [maxItems])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { entries, loading, error, refresh }
}
