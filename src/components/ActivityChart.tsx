import { useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import type { Session } from '../types/openclaw'

interface ActivityChartProps {
  sessions: Session[]
  loading?: boolean
}

interface HourlyData {
  hour: string
  count: number
  label: string
}

export function ActivityChart({ sessions, loading }: ActivityChartProps) {
  const hourlyData = useMemo(() => {
    const now = new Date()
    const data: HourlyData[] = []

    // Generate 24 hours of data
    for (let i = 23; i >= 0; i--) {
      const hour = new Date(now.getTime() - i * 60 * 60 * 1000)
      const hourStart = new Date(hour)
      hourStart.setMinutes(0, 0, 0)
      const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000)

      // Count sessions active during this hour (using updatedAt timestamp)
      const count = sessions.filter((session) => {
        if (!session.updatedAt) return false
        const lastActivity = new Date(session.updatedAt)
        return lastActivity >= hourStart && lastActivity < hourEnd
      }).length

      data.push({
        hour: hour.toLocaleTimeString('en-US', { hour: '2-digit', hour12: false }),
        count,
        label: hour.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
      })
    }

    return data
  }, [sessions])

  // Calculate some stats
  const totalActivity = hourlyData.reduce((sum, d) => sum + d.count, 0)
  const peakHour = hourlyData.reduce((max, d) => (d.count > max.count ? d : max), hourlyData[0])

  if (loading) {
    return (
      <div className="h-[200px] flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading chart...</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Mini stats */}
      <div className="flex gap-4 text-xs">
        <div className="bg-white/5 rounded-lg px-3 py-2">
          <span className="text-gray-500">24h Activity:</span>{' '}
          <span className="font-medium text-purple-400">{totalActivity}</span>
        </div>
        {peakHour && peakHour.count > 0 && (
          <div className="bg-white/5 rounded-lg px-3 py-2">
            <span className="text-gray-500">Peak:</span>{' '}
            <span className="font-medium text-purple-400">{peakHour.label}</span>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="hour"
              tick={{ fill: '#6b7280', fontSize: 10 }}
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
              itemStyle={{ color: '#a855f7' }}
              formatter={(value) => [`${value} sessions`, 'Activity']}
              labelFormatter={(label) => `Hour: ${label}`}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#a855f7"
              strokeWidth={2}
              fill="url(#activityGradient)"
              animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
