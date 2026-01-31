import { useState } from 'react'
import { killAllSubagents } from '../lib/api'

interface QuickActionsPanelProps {
  onRefreshAll?: () => void
  sessionsCount?: number
  subagentsCount?: number
}

interface ActionButton {
  id: string
  label: string
  icon: string
  color: string
  hoverColor: string
  action: () => Promise<void> | void
  dangerous?: boolean
}

export function QuickActionsPanel({ 
  onRefreshAll, 
  sessionsCount = 0,
  subagentsCount = 0 
}: QuickActionsPanelProps) {
  const [executing, setExecuting] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<{ id: string; message: string; success: boolean } | null>(null)

  const executeAction = async (action: ActionButton) => {
    if (executing) return
    
    setExecuting(action.id)
    setLastResult(null)
    
    try {
      await action.action()
      setLastResult({ 
        id: action.id, 
        message: `${action.label} completed`, 
        success: true 
      })
    } catch (e) {
      setLastResult({ 
        id: action.id, 
        message: e instanceof Error ? e.message : 'Action failed', 
        success: false 
      })
    } finally {
      setExecuting(null)
      // Clear result after 3s
      setTimeout(() => setLastResult(null), 3000)
    }
  }

  const handleKillAllSubagents = async () => {
    if (subagentsCount === 0) {
      setLastResult({ id: 'kill-subagents', message: 'No subagents to kill', success: true })
      return
    }
    
    const { killed, failed } = await killAllSubagents()
    if (failed > 0) {
      throw new Error(`Killed ${killed}, failed ${failed}`)
    }
    setLastResult({ 
      id: 'kill-subagents', 
      message: `Killed ${killed} subagent${killed !== 1 ? 's' : ''}`, 
      success: true 
    })
    onRefreshAll?.()
  }

  const actions: ActionButton[] = [
    {
      id: 'refresh-all',
      label: 'Refresh All',
      icon: '🔄',
      color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      hoverColor: 'hover:bg-blue-500/30',
      action: () => onRefreshAll?.()
    },
    {
      id: 'kill-subagents',
      label: `Kill Subagents${subagentsCount > 0 ? ` (${subagentsCount})` : ''}`,
      icon: '💀',
      color: 'bg-red-500/20 text-red-400 border-red-500/30',
      hoverColor: 'hover:bg-red-500/30',
      action: handleKillAllSubagents,
      dangerous: true
    },
  ]

  return (
    <div className="space-y-4">
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => executeAction(action)}
            disabled={executing !== null}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg
              font-medium text-sm border
              transition-all duration-200
              ${action.color} ${action.hoverColor}
              ${executing === action.id ? 'opacity-75 cursor-wait' : ''}
              ${executing && executing !== action.id ? 'opacity-50 cursor-not-allowed' : ''}
              ${action.dangerous ? 'hover:shadow-lg hover:shadow-red-500/20' : ''}
            `}
          >
            <span className={executing === action.id ? 'animate-spin' : ''}>
              {executing === action.id ? '⏳' : action.icon}
            </span>
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      {/* Result Toast */}
      {lastResult && (
        <div
          className={`
            flex items-center gap-2 px-4 py-2 rounded-lg text-sm
            animate-fadeIn border
            ${lastResult.success 
              ? 'bg-green-500/10 text-green-400 border-green-500/30' 
              : 'bg-red-500/10 text-red-400 border-red-500/30'
            }
          `}
        >
          <span>{lastResult.success ? '✅' : '❌'}</span>
          <span>{lastResult.message}</span>
        </div>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span>💬 {sessionsCount} sessions</span>
        <span>🤖 {subagentsCount} subagents</span>
      </div>
    </div>
  )
}
