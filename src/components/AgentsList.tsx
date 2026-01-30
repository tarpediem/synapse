import type { Agent } from '../types/openclaw'

interface AgentsListProps {
  agents: Agent[]
  loading: boolean
  error?: string | null
}

const agentIcons: Record<string, string> = {
  main: '🧠',
  studio: '🎨',
  remy: '🦊',
  lolo: '🐨',
  laurent: '🎸',
  potes: '👥',
  proxmox: '🖥️',
  sysadmin: '🔧',
  researcher: '🔍'
}

export function AgentsList({ agents, loading, error }: AgentsListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-red-400 text-sm py-4 text-center">
        ⚠️ {error}
      </div>
    )
  }

  if (agents.length === 0) {
    return (
      <div className="text-gray-500 text-sm py-4 text-center">
        No agents configured
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {agents.map((agent) => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  )
}

function AgentCard({ agent }: { agent: Agent }) {
  const icon = agent.identity?.emoji || agentIcons[agent.id] || '🤖'
  const name = agent.identity?.name || agent.name || agent.id
  const isDefault = agent.default === true
  const status = agent.status || 'idle'

  const statusColors = {
    active: 'bg-green-400',
    idle: 'bg-yellow-400',
    offline: 'bg-gray-500'
  }

  return (
    <div
      className={`
        bg-white/5 rounded-xl p-4 border transition-colors cursor-pointer
        ${isDefault ? 'border-purple-500/50' : 'border-white/10 hover:border-purple-500/30'}
      `}
    >
      <div className="flex items-start justify-between">
        <span className="text-2xl">{icon}</span>
        <span className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
      </div>
      
      <div className="mt-2">
        <div className="font-medium flex items-center gap-1.5">
          {name}
          {isDefault && (
            <span className="text-[10px] px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded">
              default
            </span>
          )}
        </div>
        
        <div className="text-xs text-gray-500 mt-0.5">
          {agent.id === 'main' ? 'Primary agent' : 'Sub-agent'}
        </div>
        
        {agent.model && (
          <div className="text-xs text-gray-600 mt-1 truncate" title={agent.model}>
            {formatModel(agent.model)}
          </div>
        )}
      </div>
    </div>
  )
}

function formatModel(model: string): string {
  // Simplify model names for display
  return model
    .replace('anthropic/', '')
    .replace('openai/', '')
    .replace('-20250', '')
}
