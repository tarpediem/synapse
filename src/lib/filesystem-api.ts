/**
 * Filesystem-based API for Skills and Memory
 * Uses a simple Express server to read local files
 * (workaround since these aren't exposed via /tools/invoke)
 */

// Skills and Memory will be served by a local file server
// Running on port 3335

const FS_API_URL = 'http://localhost:3335'

export interface Skill {
  name: string
  description?: string
  location: string
}

export interface MemoryFile {
  name: string
  path: string
  type: 'main' | 'daily' | 'other'
  modified?: string
}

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

export async function getMemoryFiles(): Promise<MemoryFile[]> {
  try {
    const res = await fetch(`${FS_API_URL}/memory`)
    if (!res.ok) return []
    const data = await res.json()
    return data.files || []
  } catch {
    return []
  }
}

export async function getMemoryContent(path: string): Promise<string | null> {
  try {
    const res = await fetch(`${FS_API_URL}/memory/content?path=${encodeURIComponent(path)}`)
    if (!res.ok) return null
    const data = await res.json()
    return data.content || null
  } catch {
    return null
  }
}
