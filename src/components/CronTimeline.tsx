import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts'
import type { CronJob } from '../types/openclaw'

interface CronTimelineProps {
  jobs: CronJob[]
  loading?: boolean
}

interface TimelineEntry {
  hour: number
  hourLabel: string
  jobs: { id: string; name: string; status: 'ok' | 'error' | 'pending' }[]
  successCount: number
  errorCount: number
  pendingCount: number
}

export function CronTimeline({ jobs, loading }: CronTimelineProps) {
  const timelineData = useMemo(() => {
    const now = new Date()
    const currentHour = now.getHours()
    const data: TimelineEntry[] = []

    // Generate 24 hours timeline
    for (let i = 0; i < 24; i++) {
      const hour = (currentHour - 23 + i + 24) % 24
      const hourDate = new Date(now)
      hourDate.setHours(hour, 0, 0, 0)
      if (hour > currentHour) {
        hourDate.setDate(hourDate.getDate() - 1)
      }

      const hourEnd = new Date(hourDate.getTime() + 60 * 60 * 1000)

      // Find jobs that ran or will run in this hour
      const hourJobs = jobs
        .filter((job) => {
          if (job.state?.lastRunAtMs) {
            const lastRun = new Date(job.state.lastRunAtMs)
            return lastRun >= hourDate && lastRun < hourEnd
          }
          if (job.state?.nextRunAtMs) {
            const nextRun = new Date(job.state.nextRunAtMs)
            return nextRun >= hourDate && nextRun < hourEnd
          }
          return false
        })
        .map((job) => ({
          id: job.id,
          name: job.name.slice(0, 30),
          status: (job.state?.lastStatus || 'pending') as 'ok' | 'error' | 'pending',
        }))

      data.push({
        hour,
        hourLabel: `${hour.toString().padStart(2, '0')}:00`,
        jobs: hourJobs,
        successCount: hourJobs.filter((j) => j.status === 'ok').length,
        errorCount: hourJobs.filter((j) => j.status === 'error').length,
        pendingCount: hourJobs.filter((j) => j.status === 'pending').length,
      })
    }

    return data
  }, [jobs])

  const currentHourIndex = 23 // Current hour is always the last in our data

  // Stats
  const stats = useMemo(() => {
    const enabledJobs = jobs.filter((j) => j.enabled)
    const successJobs = jobs.filter((j) => j.state?.lastStatus === 'ok')
    const errorJobs = jobs.filter((j) => j.state?.lastStatus === 'error')

    return {
      total: jobs.length,
      enabled: enabledJobs.length,
      success: successJobs.length,
      errors: errorJobs.length,
    }
  }, [jobs])

  if (loading) {
    return (
      <div className="h-[200px] flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading timeline...</div>
      </div>
    )
  }

  // Custom bar that shows both success and errors
  const getBarColor = (entry: TimelineEntry) => {
    if (entry.errorCount > 0) return '#ef4444' // Red for errors
    if (entry.successCount > 0) return '#22c55e' // Green for success
    if (entry.pendingCount > 0) return '#a855f7' // Purple for pending
    return 'rgba(168, 85, 247, 0.2)' // Dim purple for empty
  }

  return (
    <div className="space-y-4">
      {/* Stats row */}
      <div className="flex gap-3 text-xs flex-wrap">
        <div className="bg-white/5 rounded-lg px-3 py-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <span className="text-gray-500">Success:</span>
          <span className="font-medium text-green-400">{stats.success}</span>
        </div>
        <div className="bg-white/5 rounded-lg px-3 py-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          <span className="text-gray-500">Errors:</span>
          <span className="font-medium text-red-400">{stats.errors}</span>
        </div>
        <div className="bg-white/5 rounded-lg px-3 py-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
          <span className="text-gray-500">Active:</span>
          <span className="font-medium text-purple-400">{stats.enabled}/{stats.total}</span>
        </div>
      </div>

      {/* Timeline chart */}
      <div className="h-[150px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="hourLabel"
              tick={{ fill: '#6b7280', fontSize: 9 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
              interval={3}
            />
            <YAxis
              tick={{ fill: '#6b7280', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#9ca3af' }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null
                const data = payload[0].payload as TimelineEntry
                return (
                  <div className="bg-[#1a1a1a] border border-purple-500/30 rounded-lg p-3 text-xs">
                    <div className="text-gray-400 mb-2">{label}</div>
                    {data.jobs.length > 0 ? (
                      <div className="space-y-1">
                        {data.jobs.map((job, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                job.status === 'ok'
                                  ? 'bg-green-500'
                                  : job.status === 'error'
                                  ? 'bg-red-500'
                                  : 'bg-purple-500'
                              }`}
                            ></span>
                            <span className="text-gray-300">{job.name}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-500">No executions</div>
                    )}
                  </div>
                )
              }}
            />
            <ReferenceLine
              x={timelineData[currentHourIndex]?.hourLabel}
              stroke="#a855f7"
              strokeDasharray="3 3"
              label={{ value: 'Now', fill: '#a855f7', fontSize: 10, position: 'top' }}
            />
            <Bar
              dataKey={(entry: TimelineEntry) => entry.successCount + entry.errorCount + entry.pendingCount || 0.1}
              radius={[4, 4, 0, 0]}
              animationDuration={800}
            >
              {timelineData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Upcoming jobs */}
      {jobs.filter((j) => j.enabled && j.state?.nextRunAtMs).length > 0 && (
        <div className="text-xs">
          <div className="text-gray-500 mb-2">Next scheduled:</div>
          <div className="flex flex-wrap gap-2">
            {jobs
              .filter((j) => j.enabled && j.state?.nextRunAtMs)
              .sort((a, b) => (a.state?.nextRunAtMs || 0) - (b.state?.nextRunAtMs || 0))
              .slice(0, 3)
              .map((job) => (
                <div
                  key={job.id}
                  className="bg-purple-500/10 border border-purple-500/20 rounded-lg px-2 py-1"
                >
                  <span className="text-purple-400">
                    {new Date(job.state!.nextRunAtMs!).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span className="text-gray-500 ml-1">{job.name.slice(0, 20)}...</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
