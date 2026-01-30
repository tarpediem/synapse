// OpenClaw API Types

export interface Session {
  sessionKey: string
  kind: string
  agentId?: string
  channel?: string
  lastActivity?: string
  messageCount?: number
}

export interface Agent {
  id: string
  name?: string
  workspace?: string
  agentDir?: string
  model?: string
  identity?: AgentIdentity
  default?: boolean
  status?: 'active' | 'idle' | 'offline'
}

export interface AgentIdentity {
  name?: string
  theme?: string
  emoji?: string
  avatar?: string
}

export interface CronJob {
  id: string
  text: string
  schedule: string
  enabled: boolean
  lastRun?: string
  nextRun?: string
  lastResult?: 'success' | 'error'
}

export interface GatewayStatus {
  status: 'running' | 'stopped' | 'error'
  version: string
  uptime?: number
  pid?: number
  channels: string[]
  agents?: string[]
}

export interface Node {
  id: string
  name: string
  platform: string
  status: 'online' | 'offline'
  lastSeen?: string
  capabilities?: string[]
}

export interface MemoryFile {
  path: string
  name: string
  modified: string
  size: number
  type: 'daily' | 'persistent' | 'other'
}

export interface Skill {
  name: string
  description?: string
  location: 'bundled' | 'managed' | 'workspace'
  path?: string
  enabled?: boolean
  metadata?: SkillMetadata
}

export interface SkillMetadata {
  openclaw?: {
    emoji?: string
    homepage?: string
    requires?: {
      bins?: string[]
      env?: string[]
      config?: string[]
    }
    primaryEnv?: string
  }
}

// API Response types
export interface SessionsResponse {
  sessions: Session[]
}

export interface CronJobsResponse {
  jobs: CronJob[]
}

export interface NodesResponse {
  nodes: Node[]
}

export interface SkillsResponse {
  skills: Skill[]
}

export interface AgentsResponse {
  agents: Agent[]
}

export interface MemoryFilesResponse {
  files: MemoryFile[]
}

// Hook state type
export interface HookState<T> {
  data: T
  loading: boolean
  error: string | null
  retryCount: number
}
