import { useState } from 'react'
import type { CronJob } from '../types/openclaw'
import { runCronJob, toggleCronJob } from '../lib/api'

interface CronJobsListProps {
  jobs: CronJob[]
  loading: boolean
  onJobUpdated?: () => void
}

export function CronJobsList({ jobs, loading, onJobUpdated }: CronJobsListProps) {
  const [runningJobs, setRunningJobs] = useState<Set<string>>(new Set())
  const [togglingJobs, setTogglingJobs] = useState<Set<string>>(new Set())

  const handleRun = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (runningJobs.has(jobId)) return
    
    setRunningJobs(prev => new Set([...prev, jobId]))
    try {
      await runCronJob(jobId)
      onJobUpdated?.()
    } finally {
      setRunningJobs(prev => {
        const next = new Set(prev)
        next.delete(jobId)
        return next
      })
    }
  }

  const handleToggle = async (job: CronJob, e: React.MouseEvent) => {
    e.stopPropagation()
    if (togglingJobs.has(job.id)) return
    
    setTogglingJobs(prev => new Set([...prev, job.id]))
    try {
      await toggleCronJob(job.id, !job.enabled)
      onJobUpdated?.()
    } finally {
      setTogglingJobs(prev => {
        const next = new Set(prev)
        next.delete(job.id)
        return next
      })
    }
  }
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

  const formatSchedule = (expr: string) => {
    const patterns: Record<string, string> = {
      '*/30 * * * *': 'Every 30 min',
      '*/15 * * * *': 'Every 15 min',
      '0 * * * *': 'Hourly',
      '0 */2 * * *': 'Every 2 hours',
      '0 0 * * *': 'Daily midnight',
      '0 9 * * *': 'Daily 9am',
      '0 4 * * *': 'Daily 4am',
    }
    return patterns[expr] || expr
  }

  const formatTime = (timestampMs?: number) => {
    if (!timestampMs) return '—'
    const d = new Date(timestampMs)
    return d.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
  }

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'ok': return 'text-green-400'
      case 'error': return 'text-red-400'
      default: return 'text-gray-500'
    }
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
              <div className="font-medium text-sm truncate" title={job.name}>
                {job.name}
              </div>
              {job.description && (
                <div className="text-xs text-gray-500 truncate mt-0.5" title={job.description}>
                  {job.description}
                </div>
              )}
              <div className="flex items-center gap-3 mt-2 text-xs">
                <span className="text-gray-500 font-mono">{job.id.slice(0, 8)}</span>
                <span className="text-purple-400">{formatSchedule(job.schedule.expr)}</span>
                {job.schedule.tz && job.schedule.tz !== 'UTC' && (
                  <span className="text-gray-600">{job.schedule.tz}</span>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {job.state?.lastRunAtMs && (
                <div className="text-right hidden sm:block">
                  <div className="text-xs text-gray-500">Last</div>
                  <div className={`text-sm ${getStatusColor(job.state.lastStatus)}`}>
                    {formatTime(job.state.lastRunAtMs)}
                  </div>
                </div>
              )}
              
              {job.state?.nextRunAtMs && (
                <div className="text-right hidden sm:block">
                  <div className="text-xs text-gray-500">Next</div>
                  <div className="text-sm text-gray-400">
                    {formatTime(job.state.nextRunAtMs)}
                  </div>
                </div>
              )}

              {/* Run Now Button */}
              <button
                onClick={(e) => handleRun(job.id, e)}
                disabled={runningJobs.has(job.id) || !job.enabled}
                className={`
                  px-2 py-1 rounded-lg text-xs font-medium
                  transition-all duration-200
                  ${runningJobs.has(job.id)
                    ? 'bg-gray-600/50 text-gray-400 cursor-wait'
                    : job.enabled
                      ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/40 border border-blue-500/30'
                      : 'bg-gray-600/30 text-gray-500 cursor-not-allowed border border-gray-500/20'
                  }
                `}
                title="Run now"
              >
                {runningJobs.has(job.id) ? '⏳' : '▶️'}
              </button>

              {/* Toggle Button */}
              <button
                onClick={(e) => handleToggle(job, e)}
                disabled={togglingJobs.has(job.id)}
                className={`
                  px-2 py-1 rounded-lg text-xs font-medium
                  transition-all duration-200
                  ${togglingJobs.has(job.id)
                    ? 'bg-gray-600/50 text-gray-400 cursor-wait'
                    : job.enabled
                      ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/40 border border-orange-500/30'
                      : 'bg-green-500/20 text-green-400 hover:bg-green-500/40 border border-green-500/30'
                  }
                `}
                title={job.enabled ? 'Disable' : 'Enable'}
              >
                {togglingJobs.has(job.id) ? '⏳' : job.enabled ? '⏸️' : '▶️'}
              </button>
              
              <div className={`
                w-3 h-3 rounded-full flex-shrink-0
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
