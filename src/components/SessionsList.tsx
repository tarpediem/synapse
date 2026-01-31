import { useState } from 'react'
import type { Session } from '../types/openclaw'
import { killSession } from '../lib/api'

interface SessionsListProps {
  sessions: Session[]
  loading: boolean
  onSessionKilled?: () => void
}

export function SessionsList({ sessions, loading, onSessionKilled }: SessionsListProps) {
  const [killingKeys, setKillingKeys] = useState<Set<string>>(new Set())

  const handleKill = async (sessionKey: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (killingKeys.has(sessionKey)) return
    
    setKillingKeys(prev => new Set([...prev, sessionKey]))
    try {
      await killSession(sessionKey)
      onSessionKilled?.()
    } finally {
      setKillingKeys(prev => {
        const next = new Set(prev)
        next.delete(sessionKey)
        return next
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse flex items-center gap-3 p-3 rounded-xl bg-white/[0.02]">
            <div className="w-10 h-10 rounded-lg bg-white/10"></div>
            <div className="flex-1">
              <div className="h-4 w-24 bg-white/10 rounded"></div>
              <div className="h-3 w-32 bg-white/5 rounded mt-2"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (sessions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="text-3xl mb-2 opacity-50">💤</div>
        <div>No active sessions</div>
      </div>
    )
  }

  const getChannelConfig = (channel: string) => {
    const configs: Record<string, { emoji: string; color: string }> = {
      telegram: { emoji: '📱', color: 'from-blue-500/20 to-blue-600/10' },
      signal: { emoji: '💬', color: 'from-blue-400/20 to-blue-500/10' },
      discord: { emoji: '🎮', color: 'from-indigo-500/20 to-indigo-600/10' },
      slack: { emoji: '💼', color: 'from-purple-500/20 to-purple-600/10' },
      webchat: { emoji: '🌐', color: 'from-green-500/20 to-green-600/10' },
      cron: { emoji: '⏰', color: 'from-yellow-500/20 to-yellow-600/10' },
    }
    return configs[channel] || { emoji: '🤖', color: 'from-gray-500/20 to-gray-600/10' }
  }

  const formatTime = (timestampMs: number) => {
    const d = new Date(timestampMs)
    const now = new Date()
    const diffMs = now.getTime() - d.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    return d.toLocaleDateString()
  }

  return (
    <div className="space-y-2">
      {sessions.map((session) => {
        const config = getChannelConfig(session.channel)
        return (
          <div
            key={session.key}
            className={`
              flex items-center justify-between 
              rounded-xl px-4 py-3
              bg-gradient-to-r ${config.color}
              border border-white/5
              hover:border-white/10 hover:bg-white/[0.03]
              transition-all duration-200 cursor-pointer
            `}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-xl">
                {config.emoji}
              </div>
              <div>
                <div className="font-medium text-sm">
                  {session.displayName || session.label || session.channel}
                </div>
                <div className="text-xs text-gray-500 font-mono">
                  {session.key.length > 24 ? session.key.slice(0, 24) + '...' : session.key}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm text-gray-400">
                  {formatTime(session.updatedAt)}
                </div>
                {session.model && (
                  <div className="text-xs text-purple-400">
                    {session.model.split('/').pop()}
                  </div>
                )}
                {session.totalTokens !== undefined && (
                  <div className="text-xs text-gray-500">
                    {session.totalTokens.toLocaleString()} tokens
                  </div>
                )}
              </div>
              {/* Kill Button */}
              <button
                onClick={(e) => handleKill(session.key, e)}
                disabled={killingKeys.has(session.key)}
                className={`
                  px-2 py-1 rounded-lg text-xs font-medium
                  transition-all duration-200
                  ${killingKeys.has(session.key)
                    ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                    : 'bg-red-500/20 text-red-400 hover:bg-red-500/40 hover:text-red-300 border border-red-500/30'
                  }
                `}
                title="Kill session"
              >
                {killingKeys.has(session.key) ? '⏳' : '💀'}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
