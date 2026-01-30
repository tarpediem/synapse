import { useSessions, useCronJobs, useGatewayStatus, useNodes, useSkills, useAgents, useMemoryFiles } from './hooks/useOpenClaw'
import { StatusCard } from './components/StatusCard'
import { SessionsList } from './components/SessionsList'
import { CronJobsList } from './components/CronJobsList'
import { NodesList } from './components/NodesList'
import { SkillsList } from './components/SkillsList'
import { AgentsList } from './components/AgentsList'
import { MemoryFilesList } from './components/MemoryFilesList'
import { ActivityChart } from './components/ActivityChart'
import { CronTimeline } from './components/CronTimeline'
import louiseAvatar from './assets/louise_avatar.png'

function App() {
  const { data: sessions, loading: sessionsLoading } = useSessions()
  const { data: jobs, loading: jobsLoading } = useCronJobs()
  const { status, loading: statusLoading } = useGatewayStatus()
  const { data: nodes, loading: nodesLoading } = useNodes()
  const { data: skills, loading: skillsLoading } = useSkills()
  const { data: agents, loading: agentsLoading, error: agentsError } = useAgents()
  const { data: memoryFiles, loading: memoryLoading, error: memoryError } = useMemoryFiles('main')

  const activeJobs = jobs.filter((j) => j.enabled).length
  const onlineNodes = nodes.filter((n) => n.status === 'online').length

  return (
    <div className="min-h-screen text-white">
      {/* Header with Avatar */}
      <header className="border-b border-white/10 glass sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left: Avatar + Title */}
            <div className="flex items-center gap-4">
              {/* Louise Avatar */}
              <div className="relative">
                <img 
                  src={louiseAvatar} 
                  alt="Louise" 
                  className="w-12 h-12 rounded-full object-cover avatar-glow"
                />
                {/* Online indicator */}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0a0a0f] animate-pulse" />
              </div>
              
              <div className="animate-slideInLeft">
                <h1 className="text-xl font-bold gradient-text">Louise Dashboard</h1>
                <p className="text-xs text-gray-500">OpenClaw Agent Monitor</p>
              </div>
            </div>
            
            {/* Right: Gateway Status */}
            <div className="flex items-center gap-6 animate-slideInRight">
              {/* Quick Stats */}
              <div className="hidden md:flex items-center gap-4 text-sm text-gray-400">
                <span className="flex items-center gap-1.5">
                  <span className="text-purple-400">💬</span>
                  {sessions.length}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-purple-400">📱</span>
                  {onlineNodes}/{nodes.length}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-purple-400">🧩</span>
                  {skills.length}
                </span>
              </div>
              
              {/* Gateway Status */}
              {status && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass">
                  <span className={`w-2 h-2 rounded-full ${
                    status.status === 'running' 
                      ? 'bg-green-400 animate-pulse shadow-lg shadow-green-400/50' 
                      : 'bg-red-400 shadow-lg shadow-red-400/50'
                  }`} />
                  <span className="text-sm">
                    {status.status === 'running' ? (
                      <span className="text-green-400">Online</span>
                    ) : (
                      <span className="text-red-400">Offline</span>
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 section-animate">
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

        {/* Two Column Layout - Sessions & Cron */}
        <div className="grid md:grid-cols-2 gap-8 section-animate">
          {/* Sessions */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>💬</span> Active Sessions
            </h2>
            <div className="glass-card p-4 card-lift">
              <SessionsList sessions={sessions} loading={sessionsLoading} />
            </div>
          </section>

          {/* Cron Jobs */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>⏰</span> Cron Jobs
            </h2>
            <div className="glass-card p-4 card-lift">
              <CronJobsList jobs={jobs} loading={jobsLoading} />
            </div>
          </section>
        </div>

        {/* Nodes Section */}
        <section className="mt-8 section-animate">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>📱</span> Connected Nodes
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
              {onlineNodes} online
            </span>
          </h2>
          <div className="glass-card p-4 card-lift">
            <NodesList nodes={nodes} loading={nodesLoading} />
          </div>
        </section>

        {/* Skills Section */}
        <section className="mt-8 section-animate">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>🧩</span> Installed Skills
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
              {skills.length} installed
            </span>
          </h2>
          <div className="glass-card p-6 card-lift">
            <SkillsList skills={skills} loading={skillsLoading} />
          </div>
        </section>

        {/* Activity Chart Section */}
        <section className="mt-8 section-animate">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>📊</span> Activity (24h)
          </h2>
          <div className="glass-card p-4 card-lift">
            <ActivityChart sessions={sessions} loading={sessionsLoading} />
          </div>
        </section>

        {/* Cron Timeline Section */}
        <section className="mt-8 section-animate">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>📅</span> Cron Timeline
          </h2>
          <div className="glass-card p-4 card-lift">
            <CronTimeline jobs={jobs} loading={jobsLoading} />
          </div>
        </section>

        {/* Agents Section */}
        <section className="mt-8 section-animate">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>🤖</span> Agents
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
              {agents.length} configured
            </span>
          </h2>
          <div className="glass-card p-4 card-lift">
            <AgentsList agents={agents} loading={agentsLoading} error={agentsError} />
          </div>
        </section>

        {/* Memory Files Section */}
        <section className="mt-8 section-animate">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>🧠</span> Memory Files
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
              {memoryFiles.length} files
            </span>
          </h2>
          <div className="glass-card p-4 card-lift">
            <MemoryFilesList files={memoryFiles} loading={memoryLoading} error={memoryError} agentId="main" />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-16 glass">
        <div className="max-w-7xl mx-auto px-6 py-4 text-center">
          <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
            <img src={louiseAvatar} alt="" className="w-5 h-5 rounded-full opacity-60" />
            <span>Louise Dashboard</span>
            <span className="text-gray-700">•</span>
            <span>OpenClaw Agent Monitor</span>
            <span className="text-gray-700">•</span>
            <span className="gradient-text">v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
