import { useActivityLog, type ActivityEntry } from '../hooks/useActivityLog'

interface ActivityFeedProps {
  maxItems?: number
  refreshInterval?: number
}

export function ActivityFeed({ maxItems = 20, refreshInterval = 10000 }: ActivityFeedProps) {
  const { entries, loading, error } = useActivityLog(maxItems, refreshInterval)

  const getStatusConfig = (status: ActivityEntry['status']) => {
    switch (status) {
      case 'success':
        return { emoji: '✅', color: 'text-green-400', bg: 'bg-green-500/10' }
      case 'error':
        return { emoji: '❌', color: 'text-red-400', bg: 'bg-red-500/10' }
      case 'pending':
        return { emoji: '⏳', color: 'text-yellow-400', bg: 'bg-yellow-500/10' }
      default:
        return { emoji: '📝', color: 'text-gray-400', bg: 'bg-gray-500/10' }
    }
  }

  const getActionIcon = (action: string) => {
    const icons: Record<string, string> = {
      'session_start': '🚀',
      'session_end': '🛑',
      'message': '💬',
      'tool_call': '🔧',
      'cron_trigger': '⏰',
      'node_connect': '📱',
      'node_disconnect': '📴',
      'error': '⚠️',
    }
    return icons[action] || '📍'
  }

  const formatTime = (timestamp: number) => {
    const d = new Date(timestamp)
    return d.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false 
    })
  }

  if (loading && entries.length === 0) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="animate-pulse flex items-center gap-3 p-3 rounded-lg bg-white/[0.02]">
            <div className="w-8 h-8 rounded-full bg-white/10"></div>
            <div className="flex-1">
              <div className="h-3 w-32 bg-white/10 rounded mb-2"></div>
              <div className="h-2 w-48 bg-white/5 rounded"></div>
            </div>
            <div className="w-16 h-3 bg-white/5 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="text-2xl mb-2 opacity-50">⚠️</div>
        <div className="text-sm">{error}</div>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="text-3xl mb-2 opacity-50">📭</div>
        <div>No recent activity</div>
      </div>
    )
  }

  return (
    <div className="space-y-1.5 max-h-96 overflow-y-auto scrollbar-thin">
      {entries.map((entry, idx) => {
        const statusConfig = getStatusConfig(entry.status)
        return (
          <div
            key={`${entry.timestamp}-${idx}`}
            className={`
              flex items-center gap-3 px-3 py-2 rounded-lg
              ${statusConfig.bg} border border-white/5
              hover:border-white/10 transition-all duration-200
              animate-fadeIn
            `}
            style={{ animationDelay: `${idx * 30}ms` }}
          >
            {/* Action Icon */}
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm flex-shrink-0">
              {getActionIcon(entry.action)}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-white/90 truncate">
                  {entry.action.replace(/_/g, ' ')}
                </span>
                <span className={`text-xs ${statusConfig.color}`}>
                  {statusConfig.emoji}
                </span>
              </div>
              <div className="text-xs text-gray-500 truncate">
                {entry.session && (
                  <span className="text-purple-400">{entry.session}</span>
                )}
                {entry.session && entry.details && ' • '}
                {entry.details}
              </div>
            </div>

            {/* Timestamp */}
            <div className="text-xs text-gray-500 font-mono flex-shrink-0">
              {formatTime(entry.timestamp)}
            </div>
          </div>
        )
      })}
    </div>
  )
}
