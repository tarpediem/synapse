interface HeaderProps {
  activeTab: string
  onTabChange: (tab: string) => void
  lastSync?: Date
  gatewayStatus?: string
}

export function Header({ activeTab, onTabChange, lastSync, gatewayStatus }: HeaderProps) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'docs', label: 'Docs', icon: '📚' },
    { id: 'log', label: 'Log', icon: '📝' },
  ]
  
  const formatLastSync = (date?: Date) => {
    if (!date) return 'Never'
    const now = new Date()
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    return `${Math.floor(diff / 3600)}h ago`
  }

  return (
    <header className="sticky top-0 z-30 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left: Title */}
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">
            <span className="gradient-text">Louise</span>
          </h1>
          <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
            Synapse
          </span>
        </div>
        
        {/* Center: Tabs */}
        <nav className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${activeTab === tab.id 
                  ? 'bg-purple-500/30 text-white shadow-lg shadow-purple-500/20' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }
              `}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
        
        {/* Right: Status & Actions */}
        <div className="flex items-center gap-4">
          {/* Last Sync */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Last sync: {formatLastSync(lastSync)}</span>
          </div>
          
          {/* Gateway indicator */}
          <div className={`
            flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium
            ${gatewayStatus === 'running' 
              ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
              : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }
          `}>
            <span className={`w-1.5 h-1.5 rounded-full ${gatewayStatus === 'running' ? 'bg-green-400' : 'bg-red-400'}`} />
            Gateway
          </div>
          
          {/* Logout */}
          <button className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
