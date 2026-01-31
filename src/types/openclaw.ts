// OpenClaw API Types - Exact API response structures

export interface Session {
  key: string              // ex: "agent:main:main"
  kind: string             // "other"
  channel: string          // "telegram", "signal", "webchat"
  displayName?: string
  label?: string           // pour subagents
  updatedAt: number        // timestamp ms
  model?: string           // "claude-opus-4-5"
  totalTokens?: number
}

export interface CronJob {
  id: string
  name: string
  description?: string
  enabled: boolean
  schedule: {
    kind: string
    expr: string
    tz: string
  }
  state?: {
    nextRunAtMs?: number
    lastRunAtMs?: number
    lastStatus?: string    // "ok" | "error"
  }
}

export interface Node {
  nodeId: string
  displayName: string      // ex: "crevette"
  platform: string         // "linux", "ios", "macos"
  remoteIp?: string
  paired: boolean
  connected: boolean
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

export interface GatewayStatus {
  status: 'running' | 'stopped' | 'error' | 'offline'
  version: string
  uptime?: number
  pid?: number
  channels?: string[]
  agents?: string[]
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
