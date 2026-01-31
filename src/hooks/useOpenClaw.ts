import { useState, useEffect, useCallback } from 'react'
import { 
  getSessions, 
  getCronJobs, 
  getNodes, 
  getGatewayStatus,
  getSkills,
  getAgents,
  getMemoryFiles,
  getMemoryFileContent
} from '../lib/api'
import type { Session, CronJob, Node, Skill, Agent, MemoryFile } from '../lib/api'

export type { Session, CronJob, Node, Skill, Agent, MemoryFile }

// ============ Sessions ============
export function useSessions(refreshInterval = 30000) {
  const [data, setData] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const sessions = await getSessions(20)
      setData(sessions)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch sessions')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { data, loading, error, refresh }
}

// Legacy alias
export const useActiveSessions = useSessions

// ============ Cron Jobs ============
export function useCronJobs(refreshInterval = 60000) {
  const [data, setData] = useState<CronJob[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const jobs = await getCronJobs()
      setData(jobs)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch cron jobs')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { data, loading, error, refresh }
}

// ============ Nodes ============
export function useNodes(refreshInterval = 30000) {
  const [data, setData] = useState<Node[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const nodes = await getNodes()
      setData(nodes)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch nodes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { data, loading, error, refresh }
}

// ============ Skills ============
export function useSkills(refreshInterval = 120000) {
  const [data, setData] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const skills = await getSkills()
      setData(skills)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch skills')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { data, loading, error, refresh }
}

// ============ Agents ============
export function useAgents(refreshInterval = 60000) {
  const [data, setData] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const agents = await getAgents()
      setData(agents)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch agents')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { data, loading, error, refresh }
}

// ============ Memory Files ============
export function useMemoryFiles(agentId: string = 'main', refreshInterval = 60000) {
  const [data, setData] = useState<MemoryFile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const files = await getMemoryFiles(agentId)
      setData(files)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch memory files')
    } finally {
      setLoading(false)
    }
  }, [agentId])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { data, loading, error, refresh }
}

// ============ Memory File Content ============
export function useMemoryFileContent(agentId: string, filePath: string) {
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!filePath) {
      setContent(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const data = await getMemoryFileContent(agentId, filePath)
      setContent(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch file content')
    } finally {
      setLoading(false)
    }
  }, [agentId, filePath])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { content, loading, error, refresh }
}

// ============ Gateway Status ============
export function useGatewayStatus(refreshInterval = 15000) {
  const [status, setStatus] = useState<{ status: 'running' | 'offline'; version: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getGatewayStatus()
      setStatus(data)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch gateway status')
      setStatus({ status: 'offline', version: 'Unknown' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, refreshInterval)
    return () => clearInterval(interval)
  }, [refresh, refreshInterval])

  return { status, loading, error, refresh }
}
