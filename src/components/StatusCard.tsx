interface StatusCardProps {
  title: string
  value: string | number
  subtitle?: string
  status?: 'success' | 'warning' | 'error' | 'neutral'
  icon?: string
}

export function StatusCard({ title, value, subtitle, status = 'neutral', icon }: StatusCardProps) {
  const statusStyles = {
    success: 'border-green-500/30 bg-green-500/5 shadow-[0_0_30px_rgba(34,197,94,0.1)]',
    warning: 'border-yellow-500/30 bg-yellow-500/5 shadow-[0_0_30px_rgba(245,158,11,0.1)]',
    error: 'border-red-500/30 bg-red-500/5 shadow-[0_0_30px_rgba(239,68,68,0.1)]',
    neutral: 'border-white/10 bg-white/[0.02]'
  }

  const dotStyles = {
    success: 'bg-green-400 shadow-[0_0_10px_rgba(34,197,94,0.8)]',
    warning: 'bg-yellow-400 shadow-[0_0_10px_rgba(245,158,11,0.8)]',
    error: 'bg-red-400 shadow-[0_0_10px_rgba(239,68,68,0.8)]',
    neutral: 'bg-gray-400'
  }

  return (
    <div className={`
      glass-card p-5 
      ${statusStyles[status]}
      hover:bg-white/[0.04] hover:border-white/20
      transition-all duration-300
    `}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${dotStyles[status]} animate-pulse`}></div>
          <span className="text-sm text-gray-400 font-medium">{title}</span>
        </div>
        {icon && <span className="text-2xl opacity-80">{icon}</span>}
      </div>
      <div className="text-3xl font-bold tracking-tight">{value}</div>
      {subtitle && (
        <div className="mt-2 text-xs text-gray-500 font-medium uppercase tracking-wider">
          {subtitle}
        </div>
      )}
    </div>
  )
}
