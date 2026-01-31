import { useState } from 'react'
import louiseAvatar from '../assets/louise_avatar.png'

interface SidebarProps {
  status: 'idle' | 'working' | 'offline'
  sessionsCount: number
  onReadyClick?: () => void
}

export function Sidebar({ status, sessionsCount, onReadyClick }: SidebarProps) {
  const [expanded, setExpanded] = useState(true)
  
  const statusConfig = {
    working: { color: 'bg-green-500', glow: 'shadow-green-500/50', text: 'Working', textColor: 'text-green-400' },
    idle: { color: 'bg-yellow-500', glow: 'shadow-yellow-500/50', text: 'Idle', textColor: 'text-yellow-400' },
    offline: { color: 'bg-red-500', glow: 'shadow-red-500/50', text: 'Offline', textColor: 'text-red-400' }
  }
  
  const currentStatus = statusConfig[status]

  return (
    <aside className={`
      fixed left-0 top-0 h-screen z-40 transition-all duration-300 ease-in-out
      ${expanded ? 'w-64' : 'w-20'}
      bg-[#0d0d14]/80 backdrop-blur-xl border-r border-white/5
    `}>
      {/* Toggle button */}
      <button 
        onClick={() => setExpanded(!expanded)}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-purple-600/80 
                   flex items-center justify-center text-white text-xs
                   hover:bg-purple-500 transition-colors shadow-lg shadow-purple-500/30"
      >
        {expanded ? '‹' : '›'}
      </button>
      
      <div className="flex flex-col h-full p-4">
        {/* Avatar Section */}
        <div className={`flex flex-col items-center py-6 ${expanded ? '' : 'py-4'}`}>
          <div className="relative">
            <img 
              src={louiseAvatar} 
              alt="Louise" 
              className={`
                rounded-2xl object-cover transition-all duration-300
                ${expanded ? 'w-24 h-24' : 'w-12 h-12'}
                ring-2 ring-purple-500/30 shadow-2xl shadow-purple-500/20
              `}
            />
            {/* Status indicator */}
            <span className={`
              absolute bottom-1 right-1 rounded-full border-2 border-[#0d0d14]
              ${expanded ? 'w-5 h-5' : 'w-3 h-3'}
              ${currentStatus.color} ${currentStatus.glow} shadow-lg
              animate-pulse
            `} />
          </div>
          
          {expanded && (
            <div className="mt-4 text-center animate-fadeIn">
              <h2 className="text-lg font-semibold text-white">Louise</h2>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className={`w-2 h-2 rounded-full ${currentStatus.color} animate-pulse`} />
                <span className={`text-sm ${currentStatus.textColor}`}>{currentStatus.text}</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Stats Mini */}
        {expanded && (
          <div className="grid grid-cols-2 gap-2 px-2 mb-6 animate-fadeIn">
            <div className="glass-mini p-3 rounded-xl text-center">
              <div className="text-xl font-bold text-purple-400">{sessionsCount}</div>
              <div className="text-xs text-gray-500">Sessions</div>
            </div>
            <div className="glass-mini p-3 rounded-xl text-center">
              <div className="text-xl font-bold text-green-400">●</div>
              <div className="text-xs text-gray-500">Online</div>
            </div>
          </div>
        )}
        
        {/* Ready Button */}
        <button
          onClick={onReadyClick}
          className={`
            mx-2 py-3 rounded-xl font-medium transition-all duration-300
            ${expanded ? 'px-4' : 'px-2'}
            ${status === 'idle' 
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/30' 
              : 'bg-white/5 text-gray-400 cursor-not-allowed'
            }
          `}
          disabled={status !== 'idle'}
        >
          {expanded ? (
            <span className="flex items-center justify-center gap-2">
              <span>⚡</span> Ready for tasks
            </span>
          ) : '⚡'}
        </button>
        
        {/* Navigation */}
        <nav className="mt-8 flex-1">
          <ul className="space-y-2">
            {[
              { icon: '📊', label: 'Dashboard', active: true },
              { icon: '🤖', label: 'Agents', active: false },
              { icon: '📱', label: 'Nodes', active: false },
              { icon: '⏰', label: 'Cron', active: false },
              { icon: '🧠', label: 'Memory', active: false },
            ].map((item) => (
              <li key={item.label}>
                <button className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
                  ${item.active 
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' 
                    : 'hover:bg-white/5 text-gray-400 hover:text-white'
                  }
                  ${!expanded && 'justify-center'}
                `}>
                  <span className="text-lg">{item.icon}</span>
                  {expanded && <span className="text-sm font-medium">{item.label}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        
        {/* Bottom section */}
        {expanded && (
          <div className="pt-4 border-t border-white/5 animate-fadeIn">
            <div className="text-xs text-gray-600 text-center">
              Synapse v1.0
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
