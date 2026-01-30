import type { Node } from '../types/openclaw'

interface NodesListProps {
  nodes: Node[]
  loading: boolean
}

export function NodesList({ nodes, loading }: NodesListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-16 bg-white/5 rounded-lg"></div>
          </div>
        ))}
      </div>
    )
  }

  if (nodes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <span className="text-3xl block mb-2">📱</span>
        <p>No nodes connected</p>
      </div>
    )
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'linux': return '🐧'
      case 'darwin':
      case 'macos': return '🍎'
      case 'windows': return '🪟'
      case 'android': return '🤖'
      case 'ios': return '📱'
      default: return '💻'
    }
  }

  const getStatusColor = (status: string) => {
    return status === 'online' 
      ? 'bg-green-500 shadow-lg shadow-green-500/50' 
      : 'bg-gray-500'
  }

  const formatLastSeen = (lastSeen?: string) => {
    if (!lastSeen) return 'Unknown'
    const date = new Date(lastSeen)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="space-y-3">
      {nodes.map((node, idx) => (
        <div
          key={node.id}
          className="group p-4 rounded-lg bg-white/5 border border-white/10 
                     hover:border-purple-500/50 hover:bg-white/10
                     transform hover:scale-[1.02] hover:-translate-y-0.5
                     transition-all duration-300 ease-out cursor-pointer"
          style={{ 
            animationDelay: `${idx * 50}ms`,
            animation: 'fadeSlideIn 0.4s ease-out forwards'
          }}
        >
          <div className="flex items-center gap-4">
            {/* Platform Icon */}
            <div className="text-3xl group-hover:scale-110 transition-transform duration-300">
              {getPlatformIcon(node.platform)}
            </div>
            
            {/* Node Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium truncate">{node.name}</span>
                <span 
                  className={`w-2 h-2 rounded-full ${getStatusColor(node.status)} 
                              transition-all duration-300 ${node.status === 'online' ? 'animate-pulse' : ''}`}
                />
              </div>
              <div className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                <span className="capitalize">{node.platform}</span>
                <span className="text-gray-600">•</span>
                <span>{formatLastSeen(node.lastSeen)}</span>
              </div>
            </div>

            {/* Status Badge */}
            <div className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-300
                            ${node.status === 'online' 
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                              : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'}`}>
              {node.status}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
