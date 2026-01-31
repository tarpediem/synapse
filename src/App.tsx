import { useState, useEffect } from 'react'
import { 
  useSessions, 
  useCronJobs, 
  useGatewayStatus, 
  useNodes, 
  useAgents 
} from './hooks/useOpenClaw'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { KanbanBoard } from './components/KanbanBoard'
import { StatusCard } from './components/StatusCard'
import { SessionsList } from './components/SessionsList'
import { CronJobsList } from './components/CronJobsList'
import { NodesList } from './components/NodesList'
import { AgentsList } from './components/AgentsList'
import { ActivityChart } from './components/ActivityChart'
import { CronTimeline } from './components/CronTimeline'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [lastSync, setLastSync] = useState<Date>(new Date())
  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  
  const { data: sessions, loading: sessionsLoading, refresh: refreshSessions } = useSessions()
  const { data: jobs, loading: jobsLoading } = useCronJobs()
  const { status, loading: statusLoading } = useGatewayStatus()
  const { data: nodes, loading: nodesLoading } = useNodes()
  const { data: agents, loading: agentsLoading, error: agentsError } = useAgents()

  // Determine agent status
  const getAgentStatus = (): 'working' | 'idle' | 'offline' => {
    if (!status || status.status !== 'running') return 'offline'
    const activeSessions = sessions.filter(s => {
      const lastActivity = s.updatedAt
      return (Date.now() - lastActivity) < 5 * 60 * 1000
    })
    return activeSessions.length > 0 ? 'working' : 'idle'
  }

  // Update last sync on data refresh
  useEffect(() => {
    if (!sessionsLoading) {
      setLastSync(new Date())
    }
  }, [sessions, sessionsLoading])

  const activeJobs = jobs.filter((j) => j.enabled).length
  const onlineNodes = nodes.filter((n) => n.connected).length
  const agentStatus = getAgentStatus()

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Sidebar */}
      <Sidebar 
        status={agentStatus}
        sessionsCount={sessions.length}
        onReadyClick={() => refreshSessions()}
      />
      
      {/* Main Container */}
      <div className={`transition-all duration-300 ${sidebarExpanded ? 'ml-64' : 'ml-20'}`}>
        {/* Header */}
        <Header 
          activeTab={activeTab}
          onTabChange={setActiveTab}
          lastSync={lastSync}
          gatewayStatus={status?.status}
        />
        
        {/* Main Content */}
        <main className="p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatusCard
                  title="Active Sessions"
                  value={sessionsLoading ? '...' : sessions.length}
                  icon="💬"
                  status={sessions.length > 0 ? 'success' : 'neutral'}
                />
                <StatusCard
                  title="Cron Jobs"
                  value={jobsLoading ? '...' : `${activeJobs}/${jobs.length}`}
                  subtitle="active / total"
                  icon="⏰"
                  status={activeJobs > 0 ? 'success' : 'warning'}
                />
                <StatusCard
                  title="Nodes"
                  value={nodesLoading ? '...' : `${onlineNodes}/${nodes.length}`}
                  subtitle="online"
                  icon="📱"
                  status={onlineNodes > 0 ? 'success' : 'neutral'}
                />
                <StatusCard
                  title="Gateway"
                  value={statusLoading ? '...' : (status?.version || 'Unknown')}
                  subtitle={status?.status}
                  icon="🦞"
                  status={status?.status === 'running' ? 'success' : 'error'}
                />
              </div>
              
              {/* Kanban Board */}
              <section className="animate-fadeSlideIn" style={{ animationDelay: '100ms' }}>
                <KanbanBoard 
                  cronJobs={jobs}
                  sessions={sessions}
                  agents={agents}
                  loading={sessionsLoading || jobsLoading}
                />
              </section>
              
              {/* Two Column Layout */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Sessions Detail */}
                <section className="animate-fadeSlideIn" style={{ animationDelay: '200ms' }}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <span>💬</span> Sessions
                    </h2>
                    <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">
                      {sessions.length} active
                    </span>
                  </div>
                  <div className="glass-card p-4">
                    <SessionsList sessions={sessions} loading={sessionsLoading} />
                  </div>
                </section>
                
                {/* Cron Jobs Detail */}
                <section className="animate-fadeSlideIn" style={{ animationDelay: '250ms' }}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <span>⏰</span> Scheduled Jobs
                    </h2>
                    <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                      {activeJobs} enabled
                    </span>
                  </div>
                  <div className="glass-card p-4">
                    <CronJobsList jobs={jobs} loading={jobsLoading} />
                  </div>
                </section>
              </div>
              
              {/* Activity Chart */}
              <section className="animate-fadeSlideIn" style={{ animationDelay: '300ms' }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <span>📊</span> Activity (24h)
                  </h2>
                </div>
                <div className="glass-card p-4">
                  <ActivityChart sessions={sessions} loading={sessionsLoading} />
                </div>
              </section>
              
              {/* Cron Timeline */}
              <section className="animate-fadeSlideIn" style={{ animationDelay: '350ms' }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <span>📅</span> Cron Timeline
                  </h2>
                </div>
                <div className="glass-card p-4">
                  <CronTimeline jobs={jobs} loading={jobsLoading} />
                </div>
              </section>
              
              {/* Bottom Grid: Nodes & Agents */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Nodes */}
                <section className="animate-fadeSlideIn" style={{ animationDelay: '400ms' }}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <span>📱</span> Nodes
                    </h2>
                    <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-400">
                      {onlineNodes} online
                    </span>
                  </div>
                  <div className="glass-card p-4">
                    <NodesList nodes={nodes} loading={nodesLoading} />
                  </div>
                </section>
                
                {/* Agents */}
                <section className="animate-fadeSlideIn" style={{ animationDelay: '450ms' }}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <span>🤖</span> Agents
                    </h2>
                    <span className="text-xs px-2 py-1 rounded-full bg-pink-500/20 text-pink-400">
                      {agents.length} configured
                    </span>
                  </div>
                  <div className="glass-card p-4">
                    <AgentsList agents={agents} loading={agentsLoading} error={agentsError} />
                  </div>
                </section>
              </div>
            </div>
          )}
          
          {activeTab === 'docs' && (
            <div className="animate-fadeIn">
              <div className="glass-card p-8 text-center">
                <span className="text-6xl mb-4 block">📚</span>
                <h2 className="text-2xl font-bold gradient-text mb-2">Documentation</h2>
                <p className="text-gray-500">Coming soon...</p>
              </div>
            </div>
          )}
          
          {activeTab === 'log' && (
            <div className="animate-fadeIn">
              <div className="glass-card p-8 text-center">
                <span className="text-6xl mb-4 block">📝</span>
                <h2 className="text-2xl font-bold gradient-text mb-2">Activity Log</h2>
                <p className="text-gray-500">Coming soon...</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
