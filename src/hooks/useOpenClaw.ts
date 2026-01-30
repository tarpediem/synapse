import { useState, useEffect, useCallback, useRef } from 'react'
import type {
  Session,
  CronJob,
  GatewayStatus,
  Node,
  Skill,
  Agent,
  MemoryFile
} from '../types/openclaw'
import { fetchWithRetry, type RetryOptions } from '../lib/fetchWithRetry'

const API_BASE = '/api'

// Default retry options
const defaultRetryOptions: RetryOptions = {
  maxRetries: 3,
  retryDelayMs: 1000,
  backoffMultiplier: 2,
  maxDelayMs: 10000
}

/**
 * Generic hook factory for data fetching with retry
 */
function useOpenClawData<T>(
  endpoint: string,
  extractor: (data: unknown) => T,
  defaultValue: T,
  refreshIntervalMs: number = 30000,
  retryOptions?: RetryOptions
) {
  const [data, setData] = useState<T>(defaultValue)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const mountedRef = useRef(true)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      const result = await fetchWithRetry<unknown>(
        `${API_BASE}${endpoint}`,
        undefined,
        { ...defaultRetryOptions, ...retryOptions }
      )
      
      if (mountedRef.current) {
        setData(extractor(result))
        setError(null)
        setRetryCount(0)
      }
    } catch (e) {
      if (mountedRef.current) {
        const errorMessage = e instanceof Error ? e.message : 'Unknown error'
        setError(errorMessage)
        setRetryCount(prev => prev + 1)
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [endpoint, extractor, retryOptions])

  useEffect(() => {
    mountedRef.current = true
    refresh()
    
    const interval = setInterval(refresh, refreshIntervalMs)
    
    return () => {
      mountedRef.current = false
      clearInterval(interval)
    }
  }, [refresh, refreshIntervalMs])

  return { data, loading, error, refresh, retryCount }
}

/**
 * Hook for active sessions
 */
export function useSessions(activeMinutes: number = 60, messageLimit: number = 1) {
  return useOpenClawData<Session[]>(
    `/sessions?activeMinutes=${activeMinutes}&messageLimit=${messageLimit}`,
    (data: unknown) => {
      const result = data as { sessions?: Session[] }
      return result.sessions || []
    },
    [],
    30000
  )
}

/**
 * Hook for cron jobs
 */
export function useCronJobs(includeDisabled: boolean = true) {
  return useOpenClawData<CronJob[]>(
    `/cron/list?includeDisabled=${includeDisabled}`,
    (data: unknown) => {
      const result = data as { jobs?: CronJob[] }
      return result.jobs || []
    },
    [],
    60000
  )
}

/**
 * Hook for gateway status
 */
export function useGatewayStatus() {
  const result = useOpenClawData<GatewayStatus | null>(
    '/status',
    (data: unknown) => data as GatewayStatus,
    null,
    10000
  )
  
  return {
    status: result.data,
    loading: result.loading,
    error: result.error,
    refresh: result.refresh,
    retryCount: result.retryCount
  }
}

/**
 * Hook for connected nodes
 */
export function useNodes() {
  return useOpenClawData<Node[]>(
    '/nodes/status',
    (data: unknown) => {
      const result = data as { nodes?: Node[] }
      return result.nodes || []
    },
    [],
    30000
  )
}

/**
 * Hook for skills list
 * Retrieves all eligible skills from the gateway
 */
export function useSkills() {
  return useOpenClawData<Skill[]>(
    '/skills',
    (data: unknown) => {
      const result = data as { skills?: Skill[] }
      return result.skills || []
    },
    [],
    120000 // Skills change less frequently
  )
}

/**
 * Hook for agents list
 * Retrieves configured agents from the gateway config
 */
export function useAgents() {
  return useOpenClawData<Agent[]>(
    '/agents',
    (data: unknown) => {
      const result = data as { agents?: Agent[] }
      return result.agents || []
    },
    [],
    60000
  )
}

/**
 * Hook for memory files (workspace memory/*.md files)
 * Lists daily notes and MEMORY.md
 */
export function useMemoryFiles(agentId: string = 'main') {
  return useOpenClawData<MemoryFile[]>(
    `/agents/${agentId}/memory`,
    (data: unknown) => {
      const result = data as { files?: MemoryFile[] }
      return (result.files || []).map(file => ({
        ...file,
        type: classifyMemoryFile(file.name)
      }))
    },
    [],
    60000
  )
}

/**
 * Classify memory file type based on filename
 */
function classifyMemoryFile(name: string): MemoryFile['type'] {
  if (name === 'MEMORY.md') return 'persistent'
  if (/^\d{4}-\d{2}-\d{2}\.md$/.test(name)) return 'daily'
  return 'other'
}

/**
 * Hook for reading a specific memory file content
 */
export function useMemoryFileContent(agentId: string, filePath: string) {
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const mountedRef = useRef(true)

  const refresh = useCallback(async () => {
    if (!filePath) {
      setContent(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const result = await fetchWithRetry<{ content: string }>(
        `${API_BASE}/agents/${agentId}/memory/${encodeURIComponent(filePath)}`,
        undefined,
        defaultRetryOptions
      )
      
      if (mountedRef.current) {
        setContent(result.content)
        setError(null)
      }
    } catch (e) {
      if (mountedRef.current) {
        setError(e instanceof Error ? e.message : 'Failed to fetch file')
        setContent(null)
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [agentId, filePath])

  useEffect(() => {
    mountedRef.current = true
    refresh()
    
    return () => {
      mountedRef.current = false
    }
  }, [refresh])

  return { content, loading, error, refresh }
}

// Legacy exports for backwards compatibility
export { useSessions as useActiveSessions }
