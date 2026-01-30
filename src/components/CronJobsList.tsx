import type { CronJob } from '../types/openclaw'

interface CronJobsListProps {
  jobs: CronJob[]
  loading: boolean
}

export function CronJobsList({ jobs, loading }: CronJobsListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse p-3 rounded-xl bg-white/[0.02]">
            <div className="h-4 w-48 bg-white/10 rounded mb-2"></div>
            <div className="h-3 w-24 bg-white/5 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="text-3xl mb-2 opacity-50">⏰</div>
        <div>No cron jobs configured</div>
      </div>
    )
  }

  const formatSchedule = (schedule: string) => {
    const patterns: Record<string, string> = {
      '*/30 * * * *': 'Every 30 min',
      '*/15 * * * *': 'Every 15 min',
      '0 * * * *': 'Hourly',
      '0 */2 * * *': 'Every 2 hours',
      '0 0 * * *': 'Daily midnight',
      '0 9 * * *': 'Daily 9am',
      '0 4 * * *': 'Daily 4am',
    }
    return patterns[schedule] || schedule
  }

  const formatTime = (iso?: string) => {
    if (!iso) return '—'
    const d = new Date(iso)
    return d.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
  }

  return (
    <div className="space-y-2">
      {jobs.map((job) => (
        <div
          key={job.id}
          className={`
            rounded-xl p-4
            ${job.enabled 
              ? 'bg-gradient-to-r from-green-500/10 to-transparent border border-green-500/20' 
              : 'bg-white/[0.02] border border-white/5 opacity-60'
            }
            hover:border-white/15 transition-all duration-200
          `}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate" title={job.text}>
                {job.text.length > 50 ? job.text.slice(0, 50) + '...' : job.text}
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs">
                <span className="text-gray-500 font-mono">{job.id.slice(0, 8)}</span>
                <span className="text-purple-400">{formatSchedule(job.schedule)}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {job.lastRun && (
                <div className="text-right">
                  <div className="text-xs text-gray-500">Last run</div>
                  <div className="text-sm text-gray-400">{formatTime(job.lastRun)}</div>
                </div>
              )}
              
              <div className={`
                w-3 h-3 rounded-full
                ${job.enabled 
                  ? 'bg-green-400 shadow-[0_0_10px_rgba(34,197,94,0.6)] animate-pulse' 
                  : 'bg-gray-600'
                }
              `}></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
