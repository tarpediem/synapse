#!/usr/bin/env node
/**
 * Filesystem API Server for Synapse Dashboard
 * Exposes skills and memory files that aren't available via /tools/invoke
 */

import { config } from 'dotenv'
config({ path: '.env.local' })

import express from 'express'
import cors from 'cors'
import { readFileSync, readdirSync, existsSync, statSync } from 'fs'
import { join, basename } from 'path'
import { homedir } from 'os'

const app = express()
const PORT = 3335

app.use(cors())
app.use(express.json())

const HOME = homedir()
const WORKSPACE = join(HOME, 'clawd')
const NPM_SKILLS = join(HOME, '.npm-global/lib/node_modules/clawdbot/skills')
const LOCAL_SKILLS = join(WORKSPACE, 'skills')
const MEMORY_DIR = join(WORKSPACE, 'memory')

// GET /skills - List all skills
app.get('/skills', (req, res) => {
  const skills = []
  
  // Read from npm global skills
  try {
    if (existsSync(NPM_SKILLS)) {
      for (const name of readdirSync(NPM_SKILLS)) {
        const skillPath = join(NPM_SKILLS, name)
        const skillMd = join(skillPath, 'SKILL.md')
        if (existsSync(skillMd)) {
          // Try to extract description from SKILL.md
          let description = ''
          try {
            const content = readFileSync(skillMd, 'utf-8')
            const descMatch = content.match(/^#[^\\n]*\\n+([^\\n#]+)/m)
            if (descMatch) description = descMatch[1].trim().slice(0, 100)
          } catch {}
          
          skills.push({
            name,
            description,
            location: 'npm-global',
            path: skillPath
          })
        }
      }
    }
  } catch (e) {
    console.error('Error reading npm skills:', e.message)
  }
  
  // Read from local workspace skills
  try {
    if (existsSync(LOCAL_SKILLS)) {
      for (const name of readdirSync(LOCAL_SKILLS)) {
        // Skip if already in npm skills
        if (skills.find(s => s.name === name)) continue
        
        const skillPath = join(LOCAL_SKILLS, name)
        const skillMd = join(skillPath, 'SKILL.md')
        if (existsSync(skillMd)) {
          let description = ''
          try {
            const content = readFileSync(skillMd, 'utf-8')
            const descMatch = content.match(/^#[^\\n]*\\n+([^\\n#]+)/m)
            if (descMatch) description = descMatch[1].trim().slice(0, 100)
          } catch {}
          
          skills.push({
            name,
            description,
            location: 'workspace',
            path: skillPath
          })
        }
      }
    }
  } catch (e) {
    console.error('Error reading local skills:', e.message)
  }
  
  res.json({ skills, count: skills.length })
})

// GET /memory - List memory files
app.get('/memory', (req, res) => {
  const files = []
  
  // MEMORY.md
  const memoryMd = join(WORKSPACE, 'MEMORY.md')
  if (existsSync(memoryMd)) {
    const stat = statSync(memoryMd)
    files.push({
      name: 'MEMORY.md',
      path: 'MEMORY.md',
      type: 'main',
      modified: stat.mtime.toISOString(),
      size: stat.size
    })
  }
  
  // Daily notes in memory/
  try {
    if (existsSync(MEMORY_DIR)) {
      for (const name of readdirSync(MEMORY_DIR)) {
        if (!name.endsWith('.md')) continue
        const filePath = join(MEMORY_DIR, name)
        const stat = statSync(filePath)
        files.push({
          name,
          path: `memory/${name}`,
          type: name.match(/^\\d{4}-\\d{2}-\\d{2}/) ? 'daily' : 'other',
          modified: stat.mtime.toISOString(),
          size: stat.size
        })
      }
    }
  } catch (e) {
    console.error('Error reading memory dir:', e.message)
  }
  
  // Sort by modified date (newest first)
  files.sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime())
  
  res.json({ files, count: files.length })
})

// GET /memory/content - Read a specific file
app.get('/memory/content', (req, res) => {
  const { path: filePath } = req.query
  if (!filePath || typeof filePath !== 'string') {
    return res.status(400).json({ error: 'Missing path parameter' })
  }
  
  // Security: only allow reading from workspace
  const fullPath = join(WORKSPACE, filePath)
  if (!fullPath.startsWith(WORKSPACE)) {
    return res.status(403).json({ error: 'Access denied' })
  }
  
  if (!existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found' })
  }
  
  try {
    const content = readFileSync(fullPath, 'utf-8')
    res.json({ content, path: filePath })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', port: PORT })
})

// ============ Kill Session ============
// POST /kill-session - Kill a session by removing from sessions.json and marking file as deleted
const SESSIONS_JSON = join(HOME, '.clawdbot/agents/main/sessions/sessions.json')
const SESSIONS_DIR = join(HOME, '.clawdbot/agents/main/sessions')

app.post('/kill-session', async (req, res) => {
  const { sessionKey } = req.body
  if (!sessionKey || typeof sessionKey !== 'string') {
    return res.status(400).json({ error: 'Missing sessionKey parameter' })
  }
  
  try {
    // Read sessions.json
    if (!existsSync(SESSIONS_JSON)) {
      return res.status(404).json({ error: 'Sessions file not found' })
    }
    
    const sessionsData = JSON.parse(readFileSync(SESSIONS_JSON, 'utf-8'))
    const session = sessionsData[sessionKey]
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' })
    }
    
    // Get the session file path
    const sessionId = session.sessionId
    const sessionFile = join(SESSIONS_DIR, `${sessionId}.jsonl`)
    
    // Remove from sessions.json
    delete sessionsData[sessionKey]
    const { writeFileSync, renameSync } = await import('fs')
    writeFileSync(SESSIONS_JSON, JSON.stringify(sessionsData, null, 2))
    
    // Rename the jsonl file to mark as deleted
    if (existsSync(sessionFile)) {
      const timestamp = new Date().toISOString()
      const deletedPath = `${sessionFile}.deleted.${timestamp}`
      renameSync(sessionFile, deletedPath)
    }
    
    res.json({ 
      success: true, 
      sessionKey, 
      sessionId,
      message: `Session ${sessionKey} killed and marked as deleted`
    })
  } catch (e) {
    console.error('Error killing session:', e)
    res.status(500).json({ error: e.message })
  }
})

// ============ Activity Log ============
// GET /activity - Read recent activity from session logs
app.get('/activity', (req, res) => {
  const limit = parseInt(req.query.limit) || 50
  const activities = []
  
  try {
    // Get recent .jsonl files (not deleted ones)
    const files = readdirSync(SESSIONS_DIR)
      .filter(f => f.endsWith('.jsonl') && !f.includes('.deleted.'))
      .map(f => ({
        name: f,
        path: join(SESSIONS_DIR, f),
        mtime: statSync(join(SESSIONS_DIR, f)).mtime.getTime()
      }))
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, 10) // Only look at 10 most recent session files
    
    // Load sessions.json to map sessionId -> sessionKey
    let sessionsMap = {}
    if (existsSync(SESSIONS_JSON)) {
      const sessionsData = JSON.parse(readFileSync(SESSIONS_JSON, 'utf-8'))
      for (const [key, value] of Object.entries(sessionsData)) {
        if (value.sessionId) {
          sessionsMap[value.sessionId] = key
        }
      }
    }
    
    for (const file of files) {
      try {
        const content = readFileSync(file.path, 'utf-8')
        const lines = content.trim().split('\n').slice(-20) // Last 20 lines per file
        
        const sessionId = file.name.replace('.jsonl', '')
        const sessionKey = sessionsMap[sessionId] || sessionId
        
        for (const line of lines) {
          try {
            const entry = JSON.parse(line)
            
            // Extract relevant activity info
            let activityType = entry.type
            let message = ''
            
            if (entry.type === 'message' && entry.message) {
              if (entry.message.role === 'user') {
                activityType = 'user_message'
                const content = entry.message.content
                if (Array.isArray(content)) {
                  const textPart = content.find(c => c.type === 'text')
                  message = textPart?.text?.slice(0, 100) || ''
                } else if (typeof content === 'string') {
                  message = content.slice(0, 100)
                }
              } else if (entry.message.role === 'assistant') {
                activityType = 'assistant_response'
                const content = entry.message.content
                if (Array.isArray(content)) {
                  const textPart = content.find(c => c.type === 'text')
                  message = textPart?.text?.slice(0, 100) || ''
                  // Check for tool calls
                  const toolCalls = content.filter(c => c.type === 'toolCall')
                  if (toolCalls.length > 0) {
                    activityType = 'tool_call'
                    message = toolCalls.map(t => t.name).join(', ')
                  }
                }
              } else if (entry.message.role === 'toolResult') {
                activityType = 'tool_result'
                message = entry.message.toolName || ''
              }
            } else if (entry.type === 'session') {
              activityType = 'session_start'
              message = `Session started`
            } else if (entry.type === 'model_change') {
              activityType = 'model_change'
              message = `Model: ${entry.modelId || ''}`
            }
            
            if (activityType && entry.timestamp) {
              activities.push({
                timestamp: entry.timestamp,
                type: activityType,
                message: message.replace(/\n/g, ' ').trim(),
                sessionKey,
                sessionId
              })
            }
          } catch {}
        }
      } catch (e) {
        console.error(`Error reading ${file.name}:`, e.message)
      }
    }
    
    // Sort by timestamp and limit
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    
    res.json({ 
      activities: activities.slice(0, limit),
      count: Math.min(activities.length, limit)
    })
  } catch (e) {
    console.error('Error reading activity:', e)
    res.status(500).json({ error: e.message })
  }
})

// ============ Tasks Status ============
// GET /tasks - Aggregate tasks from cron, sessions, subagents
const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:18789'
const GATEWAY_TOKEN = process.env.GATEWAY_TOKEN || ''

async function invokeGatewayTool(tool, args = {}) {
  try {
    const response = await fetch(`${GATEWAY_URL}/tools/invoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(GATEWAY_TOKEN && { 'Authorization': `Bearer ${GATEWAY_TOKEN}` })
      },
      body: JSON.stringify({ tool, args })
    })
    
    if (!response.ok) return null
    const data = await response.json()
    return data.ok ? data.result?.details : null
  } catch {
    return null
  }
}

app.get('/tasks', async (req, res) => {
  const tasks = []
  
  try {
    // 1. Get cron jobs
    const cronData = await invokeGatewayTool('cron', { action: 'list' })
    if (cronData?.jobs) {
      for (const job of cronData.jobs) {
        tasks.push({
          id: `cron:${job.id}`,
          type: 'cron',
          name: job.label || job.id,
          status: job.enabled ? 'scheduled' : 'disabled',
          category: 'todo', // Scheduled = todo
          schedule: job.schedule,
          nextRun: job.nextRun,
          lastRun: job.lastRun
        })
      }
    }
    
    // 2. Get active sessions
    const sessionsData = await invokeGatewayTool('sessions_list', { limit: 50 })
    if (sessionsData?.sessions) {
      for (const session of sessionsData.sessions) {
        const isSubagent = session.key.includes(':subagent:')
        const isCron = session.key.includes(':cron:')
        const isMain = session.key === 'agent:main:main'
        
        // Determine status based on age
        const ageMinutes = (session.ageMs || 0) / 60000
        let status = 'active'
        let category = 'in_progress'
        
        if (ageMinutes > 30) {
          status = 'idle'
          category = 'done'
        } else if (ageMinutes < 2) {
          status = 'running'
          category = 'in_progress'
        }
        
        // Skip main session from task list
        if (isMain) continue
        
        tasks.push({
          id: `session:${session.sessionId}`,
          type: isSubagent ? 'subagent' : isCron ? 'cron_run' : 'session',
          name: session.label || session.displayName || session.key,
          status,
          category,
          sessionKey: session.key,
          lastUpdate: session.updatedAt,
          tokens: session.totalTokens,
          model: session.model
        })
      }
    }
    
    // Categorize tasks
    const categorized = {
      todo: tasks.filter(t => t.category === 'todo'),
      in_progress: tasks.filter(t => t.category === 'in_progress'),
      done: tasks.filter(t => t.category === 'done')
    }
    
    res.json({
      tasks,
      categorized,
      counts: {
        total: tasks.length,
        todo: categorized.todo.length,
        in_progress: categorized.in_progress.length,
        done: categorized.done.length
      }
    })
  } catch (e) {
    console.error('Error getting tasks:', e)
    res.status(500).json({ error: e.message })
  }
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`📁 Synapse FS Server running on http://0.0.0.0:${PORT}`)
})
