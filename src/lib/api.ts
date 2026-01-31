/**
 * OpenClaw Gateway API Client
 * Uses /tools/invoke endpoint with Bearer auth
 */

import type { Session, CronJob, Node, Skill, Agent, MemoryFile } from '../types/openclaw'

const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:18789'
const GATEWAY_TOKEN = import.meta.env.VITE_GATEWAY_TOKEN || ''

interface InvokeResponse<T = unknown> {
  ok: boolean
  result?: {
    content?: Array<{ type: string; text: string }>
    details?: T
  }
  error?: {
    type: string
    message: string
  }
}

export async function invokeTool<T = unknown>(
  tool: string,
  args: Record<string, unknown> = {}
): Promise<T | null> {
  try {
    const response = await fetch(`${GATEWAY_URL}/tools/invoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(GATEWAY_TOKEN && { 'Authorization': `Bearer ${GATEWAY_TOKEN}` })
      },
      body: JSON.stringify({ tool, args })
    })

    if (!response.ok) {
      console.error(`API error: ${response.status}`)
      return null
    }

    const data: InvokeResponse<T> = await response.json()
    
    if (!data.ok) {
      console.error(`Tool error: ${data.error?.message}`)
      return null
    }

    // Return the details object which contains parsed data
    return data.result?.details as T ?? null
  } catch (error) {
    console.error(`Fetch error:`, error)
    return null
  }
}

// Re-export types
export type { Session, CronJob, Node, Skill, Agent, MemoryFile }

// ============ Sessions ============
export async function getSessions(limit = 20): Promise<Session[]> {
  const data = await invokeTool<{ sessions: Session[] }>('sessions_list', { limit })
  return data?.sessions ?? []
}

// ============ Cron Jobs ============
export async function getCronJobs(): Promise<CronJob[]> {
  const data = await invokeTool<{ jobs: CronJob[] }>('cron', { action: 'list' })
  return data?.jobs ?? []
}

// ============ Nodes ============
export async function getNodes(): Promise<Node[]> {
  const data = await invokeTool<{ nodes: Node[] }>('nodes', { action: 'status' })
  return data?.nodes ?? []
}

// ============ Gateway Status ============
export async function getGatewayStatus() {
  const data = await invokeTool<{ version?: string }>('session_status', {})
  return {
    status: 'running' as const,
    version: data?.version || 'OpenClaw'
  }
}

// ============ Skills (via FS Server) ============
const FS_API_URL = 'http://localhost:3335'

export async function getSkills(): Promise<Skill[]> {
  try {
    const res = await fetch(`${FS_API_URL}/skills`)
    if (!res.ok) return []
    const data = await res.json()
    return data.skills || []
  } catch {
    return []
  }
}

// ============ Agents (via Gateway) ============
export async function getAgents(): Promise<Agent[]> {
  const data = await invokeTool<{ agents: string[] }>('agents_list', {})
  if (!data?.agents) return []
  // agents_list returns array of agent IDs, convert to Agent objects
  return data.agents.map(id => ({
    id,
    name: id,
    status: 'active' as const
  }))
}

// ============ Memory Files (via FS Server) ============
export async function getMemoryFiles(agentId: string = 'main'): Promise<MemoryFile[]> {
  void agentId // For now, only main agent memory
  try {
    const res = await fetch(`${FS_API_URL}/memory`)
    if (!res.ok) return []
    const data = await res.json()
    return data.files || []
  } catch {
    return []
  }
}

export async function getMemoryFileContent(agentId: string, filePath: string): Promise<string | null> {
  void agentId
  try {
    const res = await fetch(`${FS_API_URL}/memory/content?path=${encodeURIComponent(filePath)}`)
    if (!res.ok) return null
    const data = await res.json()
    return data.content || null
  } catch {
    return null
  }
}
